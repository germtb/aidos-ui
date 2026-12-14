import React from "react";

import { BaseView } from "./BaseView";
import { Color, JSS, getColorValue } from "./jss";

export type ProgressBarSize = "small" | "medium";

export interface ProgressBarProps {
  progress?: number;
  color?: Color;
  size?: ProgressBarSize;
  jss?: JSS;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

// 9 interior 1.5px grooves dividing the bar into 10 equal segments; sizing the mask
// +1.5px pushes the trailing groove past 100% so both rounded pill caps stay intact.
const GROOVE_MASK =
  "repeating-linear-gradient(to right, #000 0, #000 calc(10% - 1.5px), transparent calc(10% - 1.5px), transparent 10%)";

const styles: { [key: string]: JSS } = {
  root: {
    width: "100%",
    position: "relative",
    backgroundColor: "color-mix(in srgb, var(--primary-text) 10%, transparent)",
    borderRadius: 999,
    overflow: "hidden",
    maskImage: GROOVE_MASK,
    WebkitMaskImage: GROOVE_MASK,
    maskSize: "calc(100% + 1.5px) 100%",
    WebkitMaskSize: "calc(100% + 1.5px) 100%",
    maskRepeat: "no-repeat",
    WebkitMaskRepeat: "no-repeat",
    "@media (forced-colors: active)": {
      maskImage: "none",
      WebkitMaskImage: "none",
      border: "1px solid ButtonText",
    },
  },
  fill: {
    borderRadius: 999,
    position: "absolute",
    insetBlock: 0,
    insetInlineStart: 0,
    transition: "width 240ms cubic-bezier(0.22, 1, 0.36, 1)",
    "@media (prefers-reduced-motion: reduce)": {
      transition: "none",
    },
  },
  wavePrimary: {
    position: "absolute",
    insetBlock: 0,
    borderRadius: 999,
    animation:
      "aidosWavePrimary 1.7s cubic-bezier(0.65, 0.05, 0.36, 1) infinite",
    "@media (prefers-reduced-motion: reduce)": {
      animation: "none",
      insetInlineStart: 0,
      width: "100%",
      opacity: 0.45,
    },
  },
  waveSecondary: {
    position: "absolute",
    insetBlock: 0,
    borderRadius: 999,
    animation:
      "aidosWaveSecondary 1.7s cubic-bezier(0.25, 0.46, 0.45, 0.94) infinite",
    "@media (prefers-reduced-motion: reduce)": {
      display: "none",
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
  const accent = getColorValue(color);
  const waveGradient = `linear-gradient(90deg, transparent, ${accent} 18%, ${accent} 85%, transparent)`;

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
      {indeterminate ? (
        <>
          <BaseView
            jss={styles.wavePrimary}
            style={{ background: waveGradient }}
          />
          <BaseView
            jss={styles.waveSecondary}
            style={{ background: waveGradient }}
          />
        </>
      ) : (
        <BaseView
          jss={styles.fill}
          style={{ width: `${value * 100}%`, backgroundColor: accent }}
        />
      )}
    </BaseView>
  );
}
