import type { Ref } from "react";

export function setRef<T>(
  ref: Ref<T> | undefined,
  value: T | null,
): void | (() => void) {
  if (typeof ref === "function") return ref(value) as void | (() => void);
  if (ref) ref.current = value;
}

export const isRTL = (element: Element) =>
  getComputedStyle(element).direction === "rtl";

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  matchMedia("(prefers-reduced-motion: reduce)").matches;

export const portalTarget = (anchor: Element) =>
  anchor.closest("dialog[open], [popover]") ?? document.body;
