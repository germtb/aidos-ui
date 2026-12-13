import React from "react";
import { BaseView } from "./BaseView";
import { Icon } from "./Icon";
import { Size, cssVar } from "./jss";
import { IconType } from "./IconType";

type StaticCheckboxProps = {
  checked: boolean;
  size: Size;
  icon?: IconType;
};

export const sizes: Record<Size, number> = {
  xsmall: 12,
  small: 14,
  medium: 16,
  large: 20,
  xlarge: 24,
  xxlarge: 28,
  xxxlarge: 32,
};

export function StaticCheckbox({
  checked,
  size,
  icon = "check",
}: StaticCheckboxProps) {
  const control = sizes[size];
  return (
    <BaseView
      aria-hidden
      data-aidos-checkbox
      jss={{
        display: "grid",
        placeItems: "center",
        flexShrink: 0,
        height: control,
        width: control,
        borderRadius: Math.max(4, Math.round(control / 4)),
        border: "1px solid transparent",
        borderColor: checked
          ? cssVar("--background-button-primary")
          : "color-mix(in srgb, var(--primary-text) 40%, transparent)",
        backgroundColor: checked
          ? cssVar("--background-button-primary")
          : "transparent",
        color: cssVar("--light-text"),
        "@media (forced-colors: active)": {
          backgroundColor: checked ? "Highlight" : "Canvas",
          borderColor: checked ? "Highlight" : "ButtonText",
          color: "HighlightText",
        },
      }}
    >
      {checked &&
        (icon === "check" ? (
          <svg
            width={control - 2}
            height={control - 2}
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            focusable="false"
          >
            <path
              d="m3.5 8 3 3 6-6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : (
          <Icon
            size="small"
            color="inherit"
            icon={icon}
            jss={{ width: control - 4, height: control - 4 }}
          />
        ))}
    </BaseView>
  );
}
