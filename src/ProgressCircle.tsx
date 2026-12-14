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

// Continuous 1.55-turn Archimedean ("cargol") spiral in a 24x24 viewBox.
const CARGOL_SPIRAL = (() => {
  const parts: string[] = [];
  for (let i = 0; i <= 48; i++) {
    const t = (i / 48) * Math.PI * 3.1 - Math.PI / 2;
    const r = 1.8 + (i / 48) * 8.2;
    const x = (12 + r * Math.cos(t)).toFixed(2);
    const y = (12 + r * Math.sin(t)).toFixed(2);
    parts.push(`${i === 0 ? "M" : "L"}${x} ${y}`);
  }
  return parts.join(" ");
})();

const styles: { [key: string]: JSS } = {
  root: {
    display: "block",
    flexShrink: 0,
  },
  spinning: {
    animation: "aidosSpin 2.2s linear infinite",
    "@media (prefers-reduced-motion: reduce)": {
      animationDuration: "4.5s",
    },
  },
  spiralFlow: {
    fill: "none",
    strokeDasharray: "42 58",
    animation:
      "aidosSpiralFlow 1.25s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite",
    "@media (prefers-reduced-motion: reduce)": {
      animation: "none",
      strokeDasharray: "none",
    },
  },
  track: {
    fill: "none",
    stroke: "color-mix(in srgb, var(--primary-text) 12%, transparent)",
  },
  fill: {
    fill: "none",
    transition: "stroke-dashoffset 240ms cubic-bezier(0.22, 1, 0.36, 1)",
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
    ? 0
    : Number.isFinite(progress)
      ? Math.min(1, Math.max(0, progress))
      : 0;
  const { diameter, stroke } = sizes[size];
  const spiralStroke = stroke * (24 / diameter);
  const strokeColor = getColorValue(color);
  const strokeJSS = indeterminate ? styles.spiralFlow : styles.fill;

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
      viewBox="0 0 24 24"
    >
      <path
        className={toClassnames(styles.track)}
        d={CARGOL_SPIRAL}
        strokeWidth={spiralStroke * 0.85}
        strokeLinecap="round"
      />
      <path
        className={toClassnames(strokeJSS)}
        d={CARGOL_SPIRAL}
        pathLength={100}
        stroke={strokeColor}
        strokeWidth={spiralStroke}
        strokeLinecap={!indeterminate && value === 0 ? "butt" : "round"}
        strokeDasharray={indeterminate ? undefined : 100}
        strokeDashoffset={indeterminate ? undefined : 100 * (1 - value)}
      />
    </svg>
  );
}
