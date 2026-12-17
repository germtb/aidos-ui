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
import { setRef } from "./dom";
import { IconButton } from "./IconButton";
import { Row } from "./Row";
import { Text } from "./Text";
import { cssVar, JSS } from "./jss";

export function localDate(year: number, month: number, day: number): Date {
  const date = new Date(0, month - 1, day, 12);
  date.setFullYear(year);
  return date;
}

export const startOfDay = (date: Date): number =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

export const isWithinDateRange = (date: Date, min?: Date, max?: Date) => {
  const value = startOfDay(date);
  return (
    (min == null || value >= startOfDay(min)) &&
    (max == null || value <= startOfDay(max))
  );
};

const sameDay = (a: Date, b: Date) =>
  a.getDate() === b.getDate() &&
  a.getMonth() === b.getMonth() &&
  a.getFullYear() === b.getFullYear();

const addDays = (date: Date, days: number) =>
  localDate(date.getFullYear(), date.getMonth() + 1, date.getDate() + days);

const shiftMonths = (date: Date, months: number) => {
  const m = localDate(date.getFullYear(), date.getMonth() + 1 + months, 1);
  const lastDay = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
  return localDate(
    m.getFullYear(),
    m.getMonth() + 1,
    Math.min(date.getDate(), lastDay),
  );
};

function firstDayOfWeek(locale?: string): number {
  try {
    const info = new Intl.Locale(locale ?? "en-GB") as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    return ((info.getWeekInfo?.() ?? info.weekInfo)?.firstDay ?? 1) % 7;
  } catch {
    return 1;
  }
}

const weekRowJSS: JSS = {
  display: "grid",
  gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
  gap: 2,
};

const cellWrapJSS: JSS = { display: "grid", placeItems: "center", padding: 2 };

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

const dayStep: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7,
  ArrowDown: 7,
};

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

  const fmt = useMemo(
    () => ({
      shortDay: new Intl.DateTimeFormat(locale, { weekday: "short" }),
      longDay: new Intl.DateTimeFormat(locale, { weekday: "long" }),
      fullDate: new Intl.DateTimeFormat(locale, {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      monthTitle: new Intl.DateTimeFormat(locale, {
        year: "numeric",
        month: "long",
      }),
    }),
    [locale],
  );

  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const firstOfMonth = localDate(year, month + 1, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const offset = (firstOfMonth.getDay() - weekStart + 7) % 7;

  useEffect(() => {
    const key = pendingFocus.current;
    if (key == null) return;
    pendingFocus.current = null;
    requestAnimationFrame(() =>
      gridRef.current
        ?.querySelector<HTMLElement>(`[data-calendar-date="${key}"]`)
        ?.focus(),
    );
  }, [visibleMonth]);

  const weekdays = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const refDay = addDays(new Date(2024, 0, 7, 12), weekStart + i);
        return {
          short: fmt.shortDay.format(refDay),
          full: fmt.longDay.format(refDay),
        };
      }),
    [weekStart, fmt],
  );

  const focusDate = (nextDate: Date) => {
    if (!isWithinDateRange(nextDate, min, max)) return;
    const key = formatDateInputValue(nextDate);
    if (
      !showMonthHeader ||
      (nextDate.getFullYear() === year && nextDate.getMonth() === month)
    ) {
      const target = gridRef.current?.querySelector<HTMLElement>(
        `[data-calendar-date="${key}"]`,
      );
      if (target) return target.focus();
    }
    if (showMonthHeader) {
      pendingFocus.current = key;
      setInternalMonth(
        localDate(nextDate.getFullYear(), nextDate.getMonth() + 1, 1),
      );
    }
  };

  const changeMonth = (amount: number) => {
    const target = shiftMonths(
      localDate(year, month + 1, selected?.getDate() ?? todayDate.getDate()),
      amount,
    );
    pendingFocus.current = formatDateInputValue(target);
    setInternalMonth(localDate(target.getFullYear(), target.getMonth() + 1, 1));
  };

  const onGridKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    const key = (event.target as HTMLElement).dataset.calendarDate;
    if (!key) return;
    const [y, m, d] = key.split("-").map(Number);
    const cur = localDate(y, m, d);
    const step = dayStep[event.key];
    const next =
      step != null
        ? addDays(cur, step)
        : event.key === "Home"
          ? addDays(cur, -((cur.getDay() - weekStart + 7) % 7))
          : event.key === "End"
            ? addDays(cur, 6 - ((cur.getDay() - weekStart + 7) % 7))
            : event.key === "PageUp" || event.key === "PageDown"
              ? shiftMonths(
                  cur,
                  (event.key === "PageDown" ? 1 : -1) *
                    (event.shiftKey ? 12 : 1),
                )
              : null;
    if (next == null) return;
    event.preventDefault();
    event.stopPropagation();
    focusDate(next);
  };

  const firstGridDate = addDays(firstOfMonth, -offset);
  const days = Array.from(
    { length: showMonthHeader ? 42 : offset + daysInMonth },
    (_, i) => addDays(firstGridDate, i),
  );

  if (cell) {
    return (
      <BaseView ref={ref} jss={[weekRowJSS, jss]}>
        {weekdays.map((w, i) =>
          cloneElement(header({ weekday: w.short }), { key: `h-${i}` }),
        )}
        {days.map((day, index) => {
          const outOfMonth = day.getMonth() !== month;
          return cloneElement(
            cell({
              date: day,
              today: !outOfMonth && sameDay(day, todayDate),
              outOfMonth,
              top: index < 7,
              left: index % 7 === 0,
              right: index % 7 === 6 || index === days.length - 1,
              bottom: !outOfMonth && index - offset > daysInMonth - 8,
            }),
            { key: formatDateInputValue(day) },
          );
        })}
      </BaseView>
    );
  }

  const weeks = Array.from({ length: Math.ceil(days.length / 7) }, (_, w) =>
    days.slice(w * 7, w * 7 + 7),
  );

  const grid = (
    <BaseView
      ref={(el) => {
        gridRef.current = el;
        if (!showMonthHeader) setRef(ref, el);
      }}
      role={onSelect ? "grid" : undefined}
      aria-labelledby={showMonthHeader ? headingId : undefined}
      onKeyDown={onSelect ? onGridKeyDown : undefined}
      jss={[
        { display: "flex", flexDirection: "column", gap: 2 },
        !showMonthHeader && jss,
      ]}
    >
      <BaseView role={onSelect ? "row" : undefined} jss={weekRowJSS}>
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
          jss={weekRowJSS}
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
              opacity: outOfMonth || disabled ? 0.35 : 1,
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
            const label = (
              <Text
                size="small"
                color="inherit"
                tabular
                jss={{ fontWeight: "inherit" }}
              >
                {day.getDate()}
              </Text>
            );
            return (
              <BaseView
                key={key}
                aria-current={!onSelect && isToday ? "date" : undefined}
                jss={cellWrapJSS}
              >
                {onSelect ? (
                  <BaseButton
                    bare
                    role="gridcell"
                    color="secondary"
                    disabled={disabled}
                    animateInteraction={false}
                    data-calendar-date={key}
                    aria-label={fmt.fullDate.format(day)}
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
                    {label}
                  </BaseButton>
                ) : (
                  <BaseView jss={pillJSS}>{label}</BaseView>
                )}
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
            {fmt.monthTitle.format(visibleMonth)}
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
