import React from "react";
import { glass } from "./glass";
import {
  JSS,
  Padding,
  Size,
  cssVar,
  getPadding,
  getSpacing,
  toClassnames,
} from "./jss";
import { getTypography } from "./typography";
import { useGlassRef } from "./useGlassRef";

export interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  jss?: JSS;
  material?: "glass";
  onValueChange?: (value: string) => void;
  value?: string;
  className?: undefined;
  size?: Size;
  padding?: Padding;
  autoGrow?: boolean;
  onChange?: undefined;
}

export const TextArea = React.forwardRef(function TextArea(
  {
    jss,
    material,
    onValueChange,
    value,
    padding,
    size = "medium",
    autoGrow = false,
    rows = autoGrow ? 1 : 3,
    ...otherProps
  }: TextAreaProps,
  ref?: React.Ref<HTMLTextAreaElement>,
) {
  const verticalPadding =
    padding != null
      ? getSpacing(Array.isArray(padding) ? padding[0] : padding)
      : "8px";
  const surfaceJSS: JSS = [material === "glass" && glass(), jss];
  const surfaceRef = useGlassRef(surfaceJSS, ref);
  return (
    <textarea
      {...otherProps}
      ref={surfaceRef}
      rows={rows}
      className={toClassnames([
        {
          display: "block",
          width: "100%",
          minWidth: 0,
          flexGrow: 1,
          resize: autoGrow ? "none" : "vertical",
          color: cssVar("--primary-text"),
          ...getTypography(size),
          backgroundColor: cssVar("--overlay-background"),
          border: `1px solid ${cssVar("--divider")}`,
          borderRadius: cssVar("--border-radius-m"),
          transition: `border-color ${cssVar("--transition-fast")}, background-color ${cssVar("--transition-fast")}`,
          "::placeholder": { color: cssVar("--subtle-text") },
          ":hover:not(:disabled)": {
            borderColor: cssVar("--strong-divider"),
          },
          ":focus-visible": {
            borderColor: cssVar("--highlight"),
            outline: `2px solid ${cssVar("--outline")}`,
            outlineOffset: 1,
          },
          "[aria-invalid=true]": { borderColor: cssVar("--negative-text") },
          "[aria-invalid=true]:focus-visible": {
            borderColor: cssVar("--negative-text"),
            outlineColor:
              "color-mix(in srgb, var(--negative-text) 45%, transparent)",
          },
          ":disabled": {
            color: cssVar("--subtle-text"),
            backgroundColor: cssVar("--secondary-background"),
            cursor: "not-allowed",
          },
        },
        autoGrow && {
          fieldSizing: "content",
          minHeight: `calc(${rows}lh + 2 * ${verticalPadding} + 2px)`,
          maxHeight: 180,
          overflowY: "auto",
        },
        padding != null ? getPadding(padding) : { padding: "8px 10px" },
        surfaceJSS,
      ])}
      value={value}
      onChange={
        onValueChange ? (event) => onValueChange(event.target.value) : undefined
      }
    />
  );
});
