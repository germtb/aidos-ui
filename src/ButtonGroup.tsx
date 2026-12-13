import { useCallback } from "react";
import { BaseButton } from "./BaseButton";
import { Icon } from "./Icon";
import { IconType } from "./IconType";
import { JSS, cssVar, toClassnames } from "./jss";
import { Row } from "./Row";
import {
  segmentedGroupJSS,
  segmentedItemJSS,
  segmentedPadding,
  slidingSegmentedIndicatorJSS,
} from "./segmentedStyles";
import { Text } from "./Text";
import { useNavigation } from "./useNavigation";
import { useSlidingIndicator } from "./useSlidingIndicator";

export type ButtonGroupValue = string | number;

export type ButtonGroupOption<Value extends ButtonGroupValue> = {
  value: Value;
  label: string;
  icon?: IconType;
};

export interface ButtonGroupProps<Value extends ButtonGroupValue> {
  label: string;
  options: ReadonlyArray<ButtonGroupOption<Value>>;
  value: Value;
  onValueChange: (value: NoInfer<Value>) => void;
  disabled?: boolean;
  jss?: JSS;
}

export function ButtonGroup<Value extends ButtonGroupValue>({
  label,
  options,
  value,
  onValueChange,
  disabled = false,
  jss,
}: ButtonGroupProps<Value>) {
  const selectedIndex = options.findIndex((option) => option.value === value);
  const navigationRef = useNavigation({ initialIndex: selectedIndex });
  const { ref: slideRef, indicatorRef } = useSlidingIndicator({
    enabled: !disabled && selectedIndex >= 0,
    itemSelector: ':scope > [role="radio"]',
    selectedIndex,
    count: options.length,
    onSelectIndex: (index) => {
      const target = options[index];
      if (target && target.value !== value) onValueChange(target.value);
    },
  });
  const rootRef = useCallback(
    (element: HTMLElement | null) => {
      navigationRef(element);
      slideRef(element);
    },
    [navigationRef, slideRef],
  );

  return (
    <Row
      ref={rootRef}
      role="radiogroup"
      aria-label={label}
      aria-disabled={disabled || undefined}
      gap="xsmall"
      jss={[
        segmentedGroupJSS,
        {
          "[data-aidos-scrubbing]": { cursor: "grabbing" },
          "[data-aidos-sliding] > [role=radio]": {
            backgroundColor: "transparent",
            boxShadow: "none",
          },
        },
        jss,
      ]}
    >
      <span
        ref={indicatorRef}
        aria-hidden="true"
        data-aidos-tab-indicator=""
        className={toClassnames(slidingSegmentedIndicatorJSS)}
      />
      {options.map((option) => {
        const selected = option.value === value;
        const color = disabled ? "subtle" : selected ? "primary" : "secondary";
        return (
          <BaseButton
            key={option.value}
            role="radio"
            aria-checked={selected}
            color="secondary"
            bare
            disabled={disabled}
            animateInteraction={false}
            padding={segmentedPadding}
            jss={[
              {
                minWidth: 0,
                flexGrow: 1,
                gap: cssVar("--spacing-s"),
                touchAction: disabled ? undefined : "pan-y",
              },
              segmentedItemJSS(selected),
            ]}
            onFocus={() => {
              if (!disabled && !selected) onValueChange(option.value);
            }}
            onClick={() => {
              if (!selected) onValueChange(option.value);
            }}
          >
            {option.icon && (
              <Icon
                icon={option.icon}
                size="medium"
                color={color}
                jss={{ flexShrink: 0 }}
              />
            )}
            <Text size="medium" color={color} jss={{ minWidth: 0 }}>
              {option.label}
            </Text>
          </BaseButton>
        );
      })}
    </Row>
  );
}
