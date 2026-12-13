import React from "react";

import { Color, JSS, getColorValue, toClassnames } from "./jss";

export type ProgressCircleSize = "xsmall" | "small" | "medium" | "large";

export interface ProgressCircleProps {
  progress?: number;
  color?: Color;
  size?: ProgressCircleSize;
  jss?: JSS;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

const styles: { [key: string]: JSS } = {
  root: {
    display: "block",
    flexShrink: 0,
  },
  spinning: {
    animation: "aidosSpin 700ms linear infinite",
    "@media (prefers-reduced-motion: reduce)": {
      animationDuration: "1800ms",
    },
  },
  track: {
    fill: "none",
    stroke: "color-mix(in srgb, var(--primary-text) 10%, transparent)",
  },
  fill: {
    fill: "none",
    transform: "rotate(-90deg)",
    transformOrigin: "50% 50%",
    transition: "stroke-dashoffset 220ms cubic-bezier(0.2, 0, 0, 1)",
    "@media (prefers-reduced-motion: reduce)": {
      transition: "none",
    },
  },
};

const sizes: {
  [size in ProgressCircleSize]: { diameter: number; stroke: number };
} = {
  xsmall: { diameter: 14, stroke: 1.75 },
  small: { diameter: 16, stroke: 2 },
  medium: { diameter: 24, stroke: 2.5 },
  large: { diameter: 32, stroke: 3 },
};

export function ProgressCircle({
  progress,
  color = "highlight",
  size = "medium",
  jss,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
}: ProgressCircleProps) {
  const indeterminate = progress === undefined;
  const value = indeterminate
    ? 0.28
    : Number.isFinite(progress)
      ? Math.min(1, Math.max(0, progress))
      : 0;
  const { diameter, stroke } = sizes[size];
  const radius = (diameter - stroke) / 2;
  const center = diameter / 2;
  const circumference = radius * 2 * Math.PI;

  return (
    <svg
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
      className={toClassnames([
        styles.root,
        indeterminate && styles.spinning,
        jss,
      ])}
      width={diameter}
      height={diameter}
      viewBox={`0 0 ${diameter} ${diameter}`}
    >
      <circle
        className={toClassnames(styles.track)}
        strokeWidth={stroke}
        r={radius}
        cx={center}
        cy={center}
      />
      <circle
        className={toClassnames(styles.fill)}
        stroke={getColorValue(color)}
        strokeWidth={stroke}
        strokeLinecap={value === 0 ? "butt" : "round"}
        strokeDasharray={circumference}
        strokeDashoffset={circumference * (1 - value)}
        r={radius}
        cx={center}
        cy={center}
      />
    </svg>
  );
}
