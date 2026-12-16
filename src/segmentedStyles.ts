import { cssVar, type JSS, type Padding } from "./jss";
import { focusVisible } from "./focusVisible";

export const segmentedPadding: Padding = ["none", "large"];

// Subtle translucent surface + hairline edge stays legible over both default and tonal cards
// without punching dark holes in dark mode.
export const segmentedGroupJSS: JSS = {
  position: "relative",
  overflow: "hidden",
  height: 30,
  alignItems: "stretch",
  backgroundColor: "color-mix(in srgb, var(--primary-text) 6%, transparent)",
  boxShadow:
    "inset 0 0 0 0.5px color-mix(in srgb, var(--primary-text) 9%, transparent)",
  borderRadius: cssVar("--border-radius-m"),
  padding: cssVar("--spacing-xs"),
  width: "fit-content",
  maxWidth: "100%",
  userSelect: "none",
};

const segmentedThumbSurface =
  "light-dark(var(--overlay-background), color-mix(in srgb, var(--primary-text) 14%, var(--overlay-background)))";

const segmentedThumbShadow = `${cssVar("--shadow-sm")}, inset 0 0 0 0.5px light-dark(transparent, rgb(255 255 255 / 8%))`;

export const slidingIndicatorBaseJSS: JSS = {
  position: "absolute",
  top: 0,
  left: 0,
  opacity: 0,
  pointerEvents: "none",
  zIndex: 0,
  willChange: "transform, width",
};

export const slidingSegmentedIndicatorJSS: JSS = {
  ...slidingIndicatorBaseJSS,
  borderRadius: 8,
  backgroundColor: segmentedThumbSurface,
  boxShadow: segmentedThumbShadow,
  "@media (forced-colors: active)": {
    border: "1px solid Highlight",
    boxShadow: "none",
  },
};

export const slidingDocumentIndicatorJSS: JSS = {
  ...slidingIndicatorBaseJSS,
  borderRadius: 7,
  backgroundColor: cssVar("--light-highlight"),
  "@media (forced-colors: active)": {
    border: "1px solid Highlight",
  },
};

export function segmentedItemJSS(selected: boolean): JSS {
  const backgroundColor = selected ? segmentedThumbSurface : "transparent";
  return {
    position: "relative",
    zIndex: 1,
    height: "100%",
    borderRadius: 8,
    backgroundColor,
    boxShadow: selected ? segmentedThumbShadow : "none",
    [focusVisible]: { outlineOffset: -2 },
    "[aria-disabled=true]": { backgroundColor },
    "[aria-disabled=true]:hover": { backgroundColor },
    "@media (prefers-reduced-motion: reduce)": { transition: "none" },
    "@media (forced-colors: active)": {
      border: `1px solid ${selected ? "Highlight" : "transparent"}`,
      boxShadow: "none",
    },
  };
}
