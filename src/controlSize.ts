import type { Size } from "./jss";

export type ControlSize = "xsmall" | "small" | "medium" | "large";

export const controlSizes: Record<
  ControlSize,
  { height: number; icon: number; padding: number; text: Size }
> = {
  xsmall: { height: 22, icon: 12, padding: 6, text: "small" },
  small: { height: 26, icon: 14, padding: 8, text: "small" },
  medium: { height: 30, icon: 16, padding: 10, text: "medium" },
  large: { height: 38, icon: 16, padding: 16, text: "medium" },
};
