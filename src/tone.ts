import type { IconType } from "./IconType";
import { cssVar, type TextColor } from "./jss";

export type Tone = "neutral" | "info" | "positive" | "warning" | "negative";

export const toneAccent: Record<Tone, string | undefined> = {
  neutral: undefined,
  info: cssVar("--highlight"),
  positive: cssVar("--positive-text"),
  warning: cssVar("--warning"),
  negative: cssVar("--negative-text"),
};

export const toneIcon: Record<Tone, IconType | undefined> = {
  neutral: undefined,
  info: "info",
  positive: "circle-check",
  warning: "triangle-alert",
  negative: "circle-alert",
};

export const toneTextColor: Record<Tone, TextColor> = {
  neutral: "secondary",
  info: "highlight",
  positive: "positive",
  warning: "warning",
  negative: "negative",
};
