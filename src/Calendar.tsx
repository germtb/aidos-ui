import React, {
  cloneElement,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { BaseButton } from "./BaseButton";
import { BaseView } from "./BaseView";
import { formatDateInputValue } from "./dateInputValue";
import { IconButton } from "./IconButton";
import { Row } from "./Row";
import { Text } from "./Text";
import { cssVar, JSS } from "./jss";

export function localDate(year: number, month: number, day: number): Date {
  const date = new Date(0, month - 1, day, 12);
  date.setFullYear(year);
  return date;
}

export function startOfDay(date: Date): number {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  ).getTime();
}

export function isWithinDateRange(date: Date, min?: Date, max?: Date): boolean {
  const value = startOfDay(date);
  return (
    (min == null || value >= startOfDay(min)) &&
    (max == null || value <= startOfDay(max))
  );
}

function sameDay(a: Date, b: Date) {
  return (
    a.getDate() === b.getDate() &&
    a.getMonth() === b.getMonth() &&
    a.getFullYear() === b.getFullYear()
  );
}

function addDays(date: Date, days: number): Date {
  return localDate(
    date.getFullYear(),
    date.getMonth() + 1,
    date.getDate() + days,
  );
}

function addMonths(date: Date, months: number): Date {
  return localDate(date.getFullYear(), date.getMonth() + 1 + months, 1);
}

function shiftMonths(date: Date, months: number): Date {
  const month = addMonths(date, months);
  const lastDay = new Date(
    month.getFullYear(),
    month.getMonth() + 1,
    0,
  ).getDate();
  return localDate(
    month.getFullYear(),
    month.getMonth() + 1,
    Math.min(date.getDate(), lastDay),
  );
}

function firstDayOfWeek(locale?: string): number {
  try {
    const info = new Intl.Locale(locale ?? "en-GB");
    const weekInfo =
      (
        info as Intl.Locale & { getWeekInfo?: () => { firstDay: number } }
      ).getWeekInfo?.() ??
      (info as Intl.Locale & { weekInfo?: { firstDay: number } }).weekInfo;
    return (weekInfo?.firstDay ?? 1) % 7;
  } catch {
    return 1;
  }
}

const defaultHeader = ({ weekday }: { weekday: string }) => (
  <BaseView jss={{ display: "grid", placeItems: "center", height: 28 }}>
    <Text size="small" color="secondary" bold>
      {weekday}
    </Text>
  </BaseView>
);

export interface CalendarProps {
  date?: Date;
  selected?: Date | null;
  onSelect?: (date: Date) => void;
  locale?: string;
  min?: Date;
  max?: Date;
  showMonthHeader?: boolean;
  header?: (props: { weekday: string }) => React.JSX.Element;
  jss?: JSS;
  cell?: (props: {
    today?: boolean;
    date: Date;
    outOfMonth: boolean;
    top: boolean;
    left: boolean;
    right: boolean;
    bottom: boolean;
  }) => React.JSX.Element;
}

export const Calendar = React.forwardRef(function Calendar(
  {
    date,
    selected,
    onSelect,
    locale = "en-GB",
    min,
    max,
    showMonthHeader = false,
    cell,
    header = defaultHeader,
    jss,
  }: CalendarProps,
  ref?: React.Ref<HTMLElement>,
) {
  const todayDate = useMemo(() => new Date(), []);
  const anchor = date ?? selected ?? todayDate;
  const [internalMonth, setInternalMonth] = useState(() =>
    localDate(anchor.getFullYear(), anchor.getMonth() + 1, 1),
  );
  const visibleMonth = showMonthHeader
    ? internalMonth
    : localDate(anchor.getFullYear(), anchor.getMonth() + 1, 1);
  const gridRef = useRef<HTMLElement | null>(null);
  const pendingFocus = useRef<string | null>(null);
  const headingId = useId();
  const weekStart = firstDayOfWeek(locale);

  const weekdayFormatter = useMemo(
    () => new Intl.DateTimeFormat(locale, { weekday: "short" }),
    [locale],
  );
  const fullWeekdayFormatter = useMemo(
    () => new Intl.DateTimeFormat(locale, { weekday: "long" }),
    [locale],
  );
  const fullDateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
    [locale],
  );
  const monthFormatter = useMemo(
    () => new Intl.DateTimeFormat(locale, { year: "numeric", month: "long" }),
    [locale],
  );

  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const firstOfMonth = localDate(year, month + 1, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const offset = (firstOfMonth.getDay() - weekStart + 7) % 7;

  useEffect(() => {
    if (pendingFocus.current == null) return;
    const key = pendingFocus.current;
    pendingFocus.current = null;
    requestAnimationFrame(() => {
      gridRef.current
        ?.querySelector<HTMLElement>(`[data-calendar-date="${key}"]`)
        ?.focus();
    });
  }, [visibleMonth]);

  const weekdays = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const refDay = addDays(new Date(2024, 0, 7, 12), weekStart + i);
        return {
          short: weekdayFormatter.format(refDay),
          full: fullWeekdayFormatter.format(refDay),
        };
      }),
    [weekStart, weekdayFormatter, fullWeekdayFormatter],
  );

  const focusDate = (nextDate: Date) => {
    if (!isWithinDateRange(nextDate, min, max)) return;
    const key = formatDateInputValue(nextDate);
    const inMonth =
      nextDate.getFullYear() === year && nextDate.getMonth() === month;
    if (inMonth || !showMonthHeader) {
      const target = gridRef.current?.querySelector<HTMLElement>(
        `[data-calendar-date="${key}"]`,
      );
      if (target) {
        target.focus();
        return;
      }
    }
    if (showMonthHeader) {
      pendingFocus.current = key;
      setInternalMonth(
        localDate(nextDate.getFullYear(), nextDate.getMonth() + 1, 1),
      );
    }
  };

  const changeMonth = (amount: number) => {
    const nextMonth = addMonths(visibleMonth, amount);
    const preferred = selected?.getDate() ?? todayDate.getDate();
    const lastDay = new Date(
      nextMonth.getFullYear(),
      nextMonth.getMonth() + 1,
      0,
    ).getDate();
    pendingFocus.current = formatDateInputValue(
      localDate(
        nextMonth.getFullYear(),
        nextMonth.getMonth() + 1,
        Math.min(preferred, lastDay),
      ),
    );
    setInternalMonth(nextMonth);
  };

  const onGridKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    const key = (event.target as HTMLElement).dataset.calendarDate;
    if (!key) return;
    const [y, m, d] = key.split("-").map(Number);
    const current = localDate(y, m, d);
    let next: Date | null = null;
    switch (event.key) {
      case "ArrowLeft":
        next = addDays(current, -1);
        break;
      case "ArrowRight":
        next = addDays(current, 1);
        break;
      case "ArrowUp":
        next = addDays(current, -7);
        break;
      case "ArrowDown":
        next = addDays(current, 7);
        break;
      case "Home":
        next = addDays(current, -((current.getDay() - weekStart + 7) % 7));
        break;
      case "End":
        next = addDays(current, 6 - ((current.getDay() - weekStart + 7) % 7));
        break;
      case "PageUp":
        next = shiftMonths(current, event.shiftKey ? -12 : -1);
        break;
      case "PageDown":
        next = shiftMonths(current, event.shiftKey ? 12 : 1);
        break;
    }
    if (next != null) {
      event.preventDefault();
      event.stopPropagation();
      focusDate(next);
    }
  };

  const totalCells = showMonthHeader ? 42 : offset + daysInMonth;
  const firstGridDate = addDays(firstOfMonth, -offset);
  const days = Array.from({ length: totalCells }, (_, i) =>
    addDays(firstGridDate, i),
  );
  const weeks = Array.from({ length: Math.ceil(days.length / 7) }, (_, w) =>
    days.slice(w * 7, w * 7 + 7),
  );

  // Custom cell renderers keep the flat 7-column grid layout for full compatibility.
  if (cell) {
    return (
      <BaseView
        ref={ref}
        jss={[
          {
            display: "grid",
            gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
            gap: 2,
          },
          jss,
        ]}
      >
        {weekdays.map((w, i) =>
          cloneElement(header({ weekday: w.short }), { key: `h-${i}` }),
        )}
        {days.map((day, index) => {
          const outOfMonth = day.getMonth() !== month;
          const dayIdx = index - offset;
          return cloneElement(
            cell({
              date: day,
              today: !outOfMonth && sameDay(day, todayDate),
              outOfMonth,
              top: index < 7,
              left: index % 7 === 0,
              right: index % 7 === 6 || index === days.length - 1,
              bottom: !outOfMonth && dayIdx > daysInMonth - 7 - 1,
            }),
            { key: formatDateInputValue(day) },
          );
        })}
      </BaseView>
    );
  }

  const grid = (
    <BaseView
      ref={(el) => {
        gridRef.current = el;
        if (!showMonthHeader) {
          if (typeof ref === "function") ref(el);
          else if (ref) ref.current = el;
        }
      }}
      role={onSelect ? "grid" : undefined}
      aria-labelledby={showMonthHeader ? headingId : undefined}
      onKeyDown={onSelect ? onGridKeyDown : undefined}
      jss={[
        { display: "flex", flexDirection: "column", gap: 2 },
        !showMonthHeader && jss,
      ]}
    >
      <BaseView
        role={onSelect ? "row" : undefined}
        jss={{
          display: "grid",
          gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
          gap: 2,
        }}
      >
        {weekdays.map((w, i) => (
          <BaseView
            key={`h-${i}`}
            role={onSelect ? "columnheader" : undefined}
            aria-label={onSelect ? w.full : undefined}
          >
            {header({ weekday: w.short })}
          </BaseView>
        ))}
      </BaseView>
      {weeks.map((week, wIdx) => (
        <BaseView
          key={wIdx}
          role={onSelect ? "row" : undefined}
          jss={{
            display: "grid",
            gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
            gap: 2,
          }}
        >
          {week.map((day) => {
            const key = formatDateInputValue(day);
            const outOfMonth = day.getMonth() !== month;
            const isToday = sameDay(day, todayDate);
            const isSelected = selected != null && sameDay(day, selected);
            const disabled = !isWithinDateRange(day, min, max);
            const pillJSS: JSS = {
              display: "grid",
              placeItems: "center",
              width: 28,
              height: 28,
              marginInline: "auto",
              borderRadius: "50%",
              fontVariantNumeric: "tabular-nums",
              opacity: outOfMonth ? 0.35 : disabled ? 0.35 : 1,
              backgroundColor: isSelected
                ? cssVar("--highlight")
                : isToday
                  ? cssVar("--light-highlight")
                  : "transparent",
              color: isSelected
                ? cssVar("--light-text")
                : isToday
                  ? cssVar("--highlight-text")
                  : cssVar("--primary-text"),
              fontWeight: isSelected || isToday ? 600 : 400,
            };
            if (onSelect) {
              return (
                <BaseView
                  key={key}
                  jss={{ display: "grid", placeItems: "center", padding: 2 }}
                >
                  <BaseButton
                    bare
                    role="gridcell"
                    color="secondary"
                    disabled={disabled}
                    animateInteraction={false}
                    data-calendar-date={key}
                    aria-label={fullDateFormatter.format(day)}
                    aria-selected={isSelected}
                    aria-current={isToday ? "date" : undefined}
                    onClick={() => onSelect(day)}
                    jss={[
                      pillJSS,
                      !isSelected &&
                        !disabled && {
                          ":hover": {
                            backgroundColor: cssVar("--hovered-background"),
                          },
                        },
                    ]}
                  >
                    <Text
                      size="small"
                      color="inherit"
                      jss={{ fontWeight: "inherit" }}
                    >
                      {day.getDate()}
                    </Text>
                  </BaseButton>
                </BaseView>
              );
            }
            return (
              <BaseView
                key={key}
                aria-current={isToday ? "date" : undefined}
                jss={{ display: "grid", placeItems: "center", padding: 2 }}
              >
                <BaseView jss={pillJSS}>
                  <Text
                    size="small"
                    color="inherit"
                    jss={{ fontWeight: "inherit" }}
                  >
                    {day.getDate()}
                  </Text>
                </BaseView>
              </BaseView>
            );
          })}
        </BaseView>
      ))}
    </BaseView>
  );

  if (!showMonthHeader) return grid;

  return (
    <BaseView
      ref={ref}
      jss={[
        {
          display: "flex",
          flexDirection: "column",
          gap: cssVar("--spacing-s"),
          width: 256,
        },
        jss,
      ]}
    >
      <Row align="center" justify="space-between">
        <IconButton
          bare
          size="small"
          color="secondary"
          icon="chevron-left"
          aria-label="Previous month"
          onClick={() => changeMonth(-1)}
        />
        <BaseView id={headingId} aria-live="polite">
          <Text size="medium" bold>
            {monthFormatter.format(visibleMonth)}
          </Text>
        </BaseView>
        <IconButton
          bare
          size="small"
          color="secondary"
          icon="chevron-right"
          aria-label="Next month"
          onClick={() => changeMonth(1)}
        />
      </Row>
      {grid}
    </BaseView>
  );
});
