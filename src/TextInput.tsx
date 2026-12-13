import { controlSizes } from "./controlSize";
import React, { ReactNode } from "react";
import { BaseInput, BaseInputProps } from "./BaseInput";
import { Column } from "./Column";
import { Icon } from "./Icon";
import type { IconType } from "./IconType";
import { InputFrame } from "./InputFrame";
import { glass } from "./glass";
import { Gap, JSS, Padding, Size, cssVar, getPadding, getSpacing } from "./jss";
import { getTypography } from "./typography";

export interface TextInputProps extends Omit<BaseInputProps, "size"> {
  onValueChange?: (value: string) => void;
  jssRoot?: JSS;
  material?: "glass";
  icon?: IconType;
  addOn?: ReactNode;
  addOnPosition?: "start" | "end";
  gap?: Gap;
  onChange?: undefined;
  padding?: Padding;
  size?: Size;
}

export const TextInput = React.forwardRef(function TextInput(
  {
    value,
    onValueChange,
    jssRoot,
    material,
    jss,
    icon,
    addOn,
    gap,
    addOnPosition = "start",
    padding,
    size = "medium",
    label,
    labelPosition = "end",
    ...inputProps
  }: TextInputProps,
  ref?: React.Ref<HTMLInputElement>,
) {
  const metrics = controlSizes[size];
  const resolvedAddOn =
    addOn ??
    (icon ? (
      <Icon
        icon={icon}
        size="medium"
        color="secondary"
        jss={{
          width: metrics?.icon ?? 16,
          height: metrics?.icon ?? 16,
        }}
      />
    ) : undefined);
  const inputPadding =
    padding != null
      ? getPadding(padding)
      : { padding: `0 ${metrics?.padding ?? 8}px` };
  const labelPadding =
    padding != null
      ? getSpacing(Array.isArray(padding) ? padding[1] : padding)
      : (metrics?.padding ?? 8);
  return (
    <InputFrame
      gap={gap ?? (size === "xsmall" || size === "small" ? "small" : "medium")}
      jss={[
        {
          " > label:first-child": { paddingLeft: labelPadding },
          " > label:last-child": { paddingRight: labelPadding },
        },
        material === "glass" && glass(),
        jssRoot,
      ]}
    >
      {addOnPosition === "start" && resolvedAddOn && (
        <Column
          justify="center"
          align="center"
          jss={[
            padding != null
              ? getPadding(padding)
              : { paddingLeft: metrics?.padding ?? 8 },
            { paddingRight: 0, flexShrink: 0 },
          ]}
        >
          {resolvedAddOn}
        </Column>
      )}
      <BaseInput
        {...inputProps}
        ref={ref}
        label={label}
        labelPosition={labelPosition}
        value={value}
        onChange={
          onValueChange ? (e) => onValueChange(e.target.value) : undefined
        }
        jss={[
          {
            minWidth: 0,
            minHeight: metrics ? metrics.height - 2 : undefined,
            flexGrow: 1,
            backgroundColor: "transparent",
            color: cssVar("--primary-text"),
            outline: "none",
            border: "none",
            ...getTypography(metrics?.text ?? size),
            "::placeholder": {
              color: cssVar("--subtle-text"),
            },
            ":disabled": {
              color: cssVar("--subtle-text"),
              cursor: "not-allowed",
            },
            "[aria-invalid=true]": {
              color: cssVar("--negative-text"),
            },
          },
          inputPadding,
          (resolvedAddOn && addOnPosition === "start") ||
          (label && labelPosition === "start")
            ? { paddingLeft: 0 }
            : null,
          (resolvedAddOn && addOnPosition === "end") ||
          (label && labelPosition === "end")
            ? { paddingRight: 0 }
            : null,
          jss,
        ]}
      />
      {addOnPosition === "end" && resolvedAddOn && (
        <Column
          justify="center"
          align="center"
          jss={[
            padding != null
              ? getPadding(padding)
              : { paddingRight: metrics?.padding ?? 8 },
            { paddingLeft: 0, flexShrink: 0 },
          ]}
        >
          {resolvedAddOn}
        </Column>
      )}
    </InputFrame>
  );
});
