import React from "react";

import { BaseView } from "./BaseView";
import { Color, JSS, getBackground } from "./jss";

export type ProgressBarSize = "small" | "medium";

export interface ProgressBarProps {
  progress?: number;
  color?: Color;
  size?: ProgressBarSize;
  jss?: JSS;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

const styles: { [key: string]: JSS } = {
  root: {
    width: "100%",
    position: "relative",
    backgroundColor: "color-mix(in srgb, var(--primary-text) 9%, transparent)",
    boxShadow:
      "inset 0 0 0 0.5px color-mix(in srgb, var(--primary-text) 8%, transparent)",
    borderRadius: 999,
    overflow: "hidden",
  },
  fill: {
    borderRadius: 999,
    position: "absolute",
    insetBlock: 0,
    insetInlineStart: 0,
    transition: "width 220ms cubic-bezier(0.2, 0, 0, 1)",
    "@media (prefers-reduced-motion: reduce)": {
      transition: "none",
    },
  },
  indeterminate: {
    width: "40%",
    animation: "aidosProgressSlide 1.2s cubic-bezier(0.4, 0, 0.2, 1) infinite",
    "@media (prefers-reduced-motion: reduce)": {
      animation: "none",
      width: "100%",
      opacity: 0.45,
    },
  },
};

const sizes: { [size in ProgressBarSize]: number } = {
  small: 4,
  medium: 6,
};

export function ProgressBar({
  color = "highlight",
  progress,
  size = "medium",
  jss,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
}: ProgressBarProps) {
  const indeterminate = progress === undefined;
  const value = indeterminate
    ? 0
    : Number.isFinite(progress)
      ? Math.min(1, Math.max(0, progress))
      : 0;

  return (
    <BaseView
      role={indeterminate ? "status" : "progressbar"}
      aria-label={
        ariaLabelledby
          ? undefined
          : (ariaLabel ?? (indeterminate ? "Loading" : "Progress"))
      }
      aria-labelledby={ariaLabelledby}
      aria-valuemin={indeterminate ? undefined : 0}
      aria-valuemax={indeterminate ? undefined : 100}
      aria-valuenow={indeterminate ? undefined : Math.round(value * 100)}
      jss={[styles.root, { height: sizes[size] }, jss]}
    >
      <BaseView
        jss={[
          styles.fill,
          indeterminate && styles.indeterminate,
          getBackground(color),
        ]}
        style={indeterminate ? undefined : { width: `${value * 100}%` }}
      />
    </BaseView>
  );
}
