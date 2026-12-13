import React from "react";
import { BaseButton, type BaseButtonProps } from "./BaseButton";
import { BaseView } from "./BaseView";
import type { Styles } from "./jss";

export interface SwitchProps extends Omit<
  BaseButtonProps,
  "color" | "children" | "onClick" | "value" | "aria-label" | "material"
> {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}

export const Switch = React.forwardRef(function Switch(
  { label, checked, onCheckedChange, disabled, jss, ...props }: SwitchProps,
  ref?: React.Ref<HTMLButtonElement>,
) {
  return (
    <BaseButton
      {...props}
      ref={ref}
      bare
      color="secondary"
      role="switch"
      aria-label={label}
      aria-checked={checked}
      disabled={disabled}
      animateInteraction={false}
      onClick={() => onCheckedChange(!checked)}
      jss={[
        {
          width: 36,
          height: 24,
          padding: 2,
          flexShrink: 0,
          borderRadius: 12,
          opacity: disabled ? 0.5 : 1,
          ":not([aria-disabled=true]):active": {
            "--aidos-switch-w": "17px",
            "--aidos-switch-x": checked ? "9px" : "0px",
          } as Styles,
        },
        jss,
      ]}
    >
      <BaseView
        aria-hidden
        jss={{
          width: 32,
          height: 20,
          padding: 2,
          borderRadius: 10,
          backgroundColor: checked
            ? "var(--background-button-primary)"
            : "color-mix(in srgb, var(--primary-text) 16%, var(--secondary-background))",
          border: checked
            ? "1px solid transparent"
            : "1px solid color-mix(in srgb, var(--primary-text) 14%, transparent)",
          boxShadow: checked ? undefined : "inset 0 1px 2px rgb(0 0 0 / 12%)",
          display: "flex",
          alignItems: "center",
          transition: "background-color 220ms ease, border-color 220ms ease",
          "@media (prefers-reduced-motion: reduce)": {
            transition: "none",
          },
          "@media (forced-colors: active)": {
            backgroundColor: checked ? "Highlight" : "Canvas",
            borderColor: "ButtonText",
          },
        }}
      >
        <BaseView
          data-aidos-switch-thumb=""
          jss={{
            width: "var(--aidos-switch-w, 14px)",
            height: 14,
            borderRadius: 7,
            background: "var(--light-text)",
            transform: `translateX(var(--aidos-switch-x, ${checked ? "12px" : "0px"}))`,
            boxShadow: "var(--shadow-sm)",
            transition:
              "transform 300ms cubic-bezier(0.34, 1.45, 0.64, 1), width 160ms cubic-bezier(0.22, 1, 0.36, 1)",
            "@media (prefers-reduced-motion: reduce)": {
              transition: "none",
              width: 14,
              transform: checked ? "translateX(12px)" : "translateX(0px)",
            },
            "@media (forced-colors: active)": {
              background: checked ? "HighlightText" : "ButtonText",
            },
          }}
        />
      </BaseView>
    </BaseButton>
  );
});
