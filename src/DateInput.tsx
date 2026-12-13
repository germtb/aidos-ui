import React, { useId, useMemo, useRef, useState } from "react";

import { Calendar, isWithinDateRange, localDate } from "./Calendar";
import { Column } from "./Column";
import { controlSizes } from "./controlSize";
import { formatDateInputValue } from "./dateInputValue";
import { IconButton } from "./IconButton";
import { InputFrame } from "./InputFrame";
import { NumericInputSegment } from "./NumericInputSegment";
import { PopoverTrigger } from "./Popover";
import { Row } from "./Row";
import { Label, Span } from "./Text";
import { JSS } from "./jss";

type DatePart = "day" | "month" | "year";
type DateSegments = Record<DatePart, string>;

export interface DateInputProps {
  date: Date | null;
  onDateChange: (date: Date | null) => void;
  label?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
  id?: string;
  name?: string;
  locale?: string;
  min?: Date;
  max?: Date;
  disabled?: boolean;
  required?: boolean;
  readOnly?: boolean;
  autoFocus?: boolean;
  jss?: JSS;
}

const partLength: Record<DatePart, number> = {
  day: 2,
  month: 2,
  year: 4,
};

const partPlaceholder: Record<DatePart, string> = {
  day: "DD",
  month: "MM",
  year: "YYYY",
};

const emptySegments = (): DateSegments => ({ day: "", month: "", year: "" });

function getSegments(date: Date | null): DateSegments {
  if (date == null) return emptySegments();

  return {
    day: String(date.getDate()).padStart(2, "0"),
    month: String(date.getMonth() + 1).padStart(2, "0"),
    year: String(date.getFullYear()).padStart(4, "0"),
  };
}

function parseSegments(
  segments: DateSegments,
  min?: Date,
  max?: Date,
): Date | null {
  if (
    Object.entries(segments).some(
      ([part, value]) => value.length !== partLength[part as DatePart],
    )
  ) {
    return null;
  }

  const year = Number(segments.year);
  const month = Number(segments.month);
  const day = Number(segments.day);
  const date = localDate(year, month, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day ||
    !isWithinDateRange(date, min, max)
  ) {
    return null;
  }

  return date;
}

export const DateInput = React.forwardRef(function DateInput(
  {
    date,
    onDateChange,
    label,
    "aria-label": ariaLabel,
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid,
    id: providedId,
    name,
    locale = "en-GB",
    min,
    max,
    disabled = false,
    required = false,
    readOnly = false,
    autoFocus = false,
    jss,
  }: DateInputProps,
  ref?: React.Ref<HTMLInputElement>,
) {
  const generatedId = useId();
  const id = providedId ?? generatedId;
  const labelId = `${id}-label`;
  const dateTimestamp = date?.getTime() ?? null;
  const [segments, setSegments] = useState(() => getSegments(date));
  const [draftInvalid, setDraftInvalid] = useState(false);
  const [syncedDateTimestamp, setSyncedDateTimestamp] = useState(dateTimestamp);
  const inputRefs = useRef<Partial<Record<DatePart, HTMLInputElement>>>({});
  const parts = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }).formatToParts(new Date(2024, 10, 29, 12)),
    [locale],
  );
  const orderedParts = useMemo(
    () =>
      parts.filter(
        (part): part is Intl.DateTimeFormatPart & { type: DatePart } =>
          part.type === "day" || part.type === "month" || part.type === "year",
      ),
    [parts],
  );

  if (dateTimestamp !== syncedDateTimestamp) {
    setSyncedDateTimestamp(dateTimestamp);
    setSegments(getSegments(date));
    setDraftInvalid(false);
  }

  const updateSegment = (part: DatePart, value: string) => {
    const nextSegments = { ...segments, [part]: value };
    setSegments(nextSegments);

    const empty = Object.values(nextSegments).every((entry) => entry === "");
    if (empty) {
      setDraftInvalid(false);
      onDateChange(null);
      return;
    }

    const complete = Object.entries(nextSegments).every(
      ([segment, entry]) => entry.length === partLength[segment as DatePart],
    );
    const parsed = parseSegments(nextSegments, min, max);
    setDraftInvalid(complete && parsed == null);
    if (parsed != null) onDateChange(parsed);
  };

  const field = (
    <PopoverTrigger
      aria-label="Choose date"
      grow
      jss={[{ width: "100%" }, jss]}
      jssDialog={{ left: "auto", right: 0 }}
      content={({ close }) => (
        <Calendar
          showMonthHeader
          selected={date}
          locale={locale}
          min={min}
          max={max}
          onSelect={(nextDate) => {
            setSegments(getSegments(nextDate));
            setDraftInvalid(false);
            onDateChange(nextDate);
            close();
          }}
        />
      )}
    >
      {({ toggle, expanded }) => (
        <InputFrame
          align="center"
          role="group"
          aria-labelledby={label ? labelId : undefined}
          aria-label={label ? undefined : (ariaLabel ?? "Date")}
          aria-describedby={ariaDescribedBy}
          jss={{ width: "100%", height: controlSizes.medium.height }}
        >
          <Row
            align="center"
            padding={["none", "medium"]}
            grow
            jss={{ height: "100%" }}
          >
            {parts.map((part, index) => {
              if (part.type === "literal") {
                return (
                  <Span key={`${part.type}-${index}`} color="secondary">
                    {part.value.trim() || "/"}
                  </Span>
                );
              }

              if (
                part.type !== "day" &&
                part.type !== "month" &&
                part.type !== "year"
              ) {
                return null;
              }

              const datePart = part.type;
              const firstPart = orderedParts[0]?.type === datePart;
              const partIndex = orderedParts.findIndex(
                (item) => item.type === datePart,
              );
              return (
                <NumericInputSegment
                  key={datePart}
                  id={firstPart ? id : `${id}-${datePart}`}
                  ref={(element) => {
                    inputRefs.current[datePart] = element;
                    if (firstPart) {
                      if (typeof ref === "function") ref(element);
                      else if (ref) ref.current = element;
                    }
                  }}
                  value={segments[datePart]}
                  label={datePart}
                  placeholder={partPlaceholder[datePart]}
                  length={partLength[datePart]}
                  width={datePart === "year" ? "6ch" : "4ch"}
                  disabled={disabled}
                  readOnly={readOnly}
                  required={required}
                  autoFocus={autoFocus && firstPart}
                  invalid={ariaInvalid || draftInvalid}
                  onValueChange={(value) => updateSegment(datePart, value)}
                  onComplete={() =>
                    inputRefs.current[
                      orderedParts[partIndex + 1]?.type
                    ]?.focus()
                  }
                  onPrevious={() =>
                    inputRefs.current[
                      orderedParts[partIndex - 1]?.type
                    ]?.focus()
                  }
                  onNext={() =>
                    inputRefs.current[
                      orderedParts[partIndex + 1]?.type
                    ]?.focus()
                  }
                />
              );
            })}
          </Row>
          <IconButton
            bare
            size="small"
            color="secondary"
            icon="calendar-days"
            disabled={disabled || readOnly}
            aria-label={
              date == null
                ? "Choose date"
                : `Change date, ${date.toLocaleDateString(locale)}`
            }
            aria-haspopup="dialog"
            aria-expanded={expanded}
            onClick={() => toggle()}
          />
          {name && (
            <input
              type="hidden"
              name={name}
              value={date == null ? "" : formatDateInputValue(date)}
            />
          )}
        </InputFrame>
      )}
    </PopoverTrigger>
  );

  if (label == null) return field;

  return (
    <Column gap="small">
      <Label id={labelId} htmlFor={id}>
        {label}
      </Label>
      {field}
    </Column>
  );
});
