import { focusVisible } from "./focusVisible";
import React, { type ReactNode } from "react";
import { BaseInput, BaseInputProps } from "./BaseInput";
import { Text } from "./Text";
import { Size, type Styles, toClassnames } from "./jss";
import { StaticCheckbox } from "./StaticCheckbox";

export interface CheckboxProps extends Omit<
  BaseInputProps,
  "checked" | "onClick" | "value" | "onChange" | "size" | "label"
> {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  size?: Size;
  label?: ReactNode;
  value?: undefined;
  onChange?: undefined;
}

export function Checkbox({
  checked,
  onCheckedChange,
  size = "medium",
  label,
  ...inputProps
}: CheckboxProps) {
  return (
    <label
      className={toClassnames({
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        gap: label != null ? 8 : 0,
        minHeight: 24,
        flexShrink: 0,
        cursor: inputProps.disabled ? "default" : "pointer",
        userSelect: "none",
        [`:has(input${focusVisible}) [data-aidos-checkbox]`]: {
          outline: "2px solid var(--outline)",
          outlineOffset: 1,
        },
        ":not(:has(input:disabled)):active": {
          "--aidos-checkbox-scale": "scale(0.9)",
        } as Styles,
        ":has(input:disabled)": { opacity: 0.5 },
      })}
    >
      <StaticCheckbox checked={checked} size={size} />
      <BaseInput
        {...inputProps}
        type="checkbox"
        role="checkbox"
        aria-checked={checked}
        tabIndex={0}
        checked={checked}
        onChange={(event) => onCheckedChange(event.target.checked)}
        jss={{
          position: "absolute",
          margin: 0,
          outline: "none",
          opacity: 0,
          cursor: inputProps.disabled ? "default" : "pointer",
          inset: 0,
          width: "100%",
          height: "100%",
        }}
      />
      {label != null && (
        <Text size={size === "xsmall" || size === "small" ? "small" : "medium"}>
          {label}
        </Text>
      )}
    </label>
  );
}
