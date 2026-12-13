import { cssVar, type JSS, type Padding } from "./jss";
import { focusVisible } from "./focusVisible";

export const segmentedPadding: Padding = ["none", "large"];

export const segmentedGroupJSS: JSS = {
  position: "relative",
  overflow: "hidden",
  height: 30,
  alignItems: "stretch",
  backgroundColor: cssVar("--hovered-background"),
  borderRadius: cssVar("--border-radius-m"),
  padding: cssVar("--spacing-xs"),
  width: "fit-content",
  maxWidth: "100%",
  userSelect: "none",
};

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
  borderRadius: 6,
  backgroundColor: cssVar("--overlay-background"),
  boxShadow: cssVar("--shadow-sm"),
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
  const backgroundColor = selected
    ? cssVar("--overlay-background")
    : "transparent";
  return {
    position: "relative",
    zIndex: 1,
    height: "100%",
    borderRadius: 6,
    backgroundColor,
    boxShadow: selected ? cssVar("--shadow-sm") : "none",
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
