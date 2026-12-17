import { useCallback, useLayoutEffect, useRef, type RefObject } from "react";
import { useRefEffect } from "./useRefEffect";

function canScrollHorizontally(
  target: EventTarget | null,
  root: HTMLElement,
  dx: number,
) {
  let node = target instanceof Element ? target : null;
  while (node && node !== root) {
    if (
      node instanceof HTMLElement &&
      node.scrollWidth > node.clientWidth + 1
    ) {
      const overflow = getComputedStyle(node).overflowX;
      if (overflow === "auto" || overflow === "scroll") {
        if (
          dx > 0
            ? node.scrollLeft > 0
            : node.scrollLeft + node.clientWidth < node.scrollWidth - 1
        )
          return true;
      }
    }
    node = node.parentElement;
  }
  return false;
}

export function useSwipeDrawer({
  enabled,
  live = true,
  side,
  open,
  onOpenChange,
  panel,
  onSwipeCommit,
}: {
  enabled: boolean;
  live?: boolean;
  side: "start" | "end";
  open: boolean;
  onOpenChange: (open: boolean) => void;
  panel: RefObject<HTMLElement | null>;
  onSwipeCommit?: (from: string) => void;
}) {
  // Changing a handler must not detach the shared layout ref or interrupt a swipe.
  const handlers = useRef({ onOpenChange, onSwipeCommit });
  useLayoutEffect(() => {
    handlers.current = { onOpenChange, onSwipeCommit };
  }, [onOpenChange, onSwipeCommit]);
  return useRefEffect(
    useCallback(
      (root: HTMLElement) => {
        if (!enabled) return;
        let startX = 0;
        let startY = 0;
        let lastX = 0;
        let lastTime = 0;
        let velocity = 0;
        let width = 0;
        let sign = 1;
        let active: "horizontal" | "vertical" | null = null;
        let tracking = false;

        const clearStyles = (el: HTMLElement) => {
          el.style.removeProperty("transform");
          el.style.removeProperty("opacity");
          el.style.removeProperty("visibility");
          el.style.removeProperty("transition");
        };

        const touchstart = (event: TouchEvent) => {
          if (event.touches.length !== 1) {
            tracking = false;
            return;
          }
          const target = event.target instanceof Element ? event.target : null;
          if (
            target?.closest(
              'input[type="range"], [role="tablist"], [role="radiogroup"], [data-aidos-sliding], [data-aidos-reorder-root]',
            )
          )
            return;
          const touch = event.touches[0];
          startX = lastX = touch.clientX;
          startY = touch.clientY;
          lastTime = event.timeStamp;
          velocity = 0;
          active = null;
          tracking = true;
        };

        const touchmove = (event: TouchEvent) => {
          if (!tracking || event.touches.length !== 1) return;
          const el = panel.current;
          if (!el) return;
          const touch = event.touches[0];
          const dx = touch.clientX - startX;
          const dy = touch.clientY - startY;

          if (active === null) {
            if (Math.hypot(dx, dy) < 10) return;
            if (Math.abs(dy) >= Math.abs(dx)) {
              active = "vertical";
              return;
            }
            const rtl = getComputedStyle(root).direction === "rtl";
            sign = (side === "start" ? 1 : -1) * (rtl ? -1 : 1);
            const matches = open ? dx * sign < 0 : dx * sign > 0;
            if (!matches || canScrollHorizontally(event.target, root, dx)) {
              active = "vertical";
              return;
            }
            active = "horizontal";
            width = el.offsetWidth || root.clientWidth;
            if (live) {
              el.style.transition = "none";
              el.style.visibility = "visible";
              el.style.opacity = "1";
            }
          }

          if (active !== "horizontal") return;
          event.preventDefault();
          event.stopPropagation();

          const dt = event.timeStamp - lastTime;
          if (dt > 0) velocity = (touch.clientX - lastX) / dt;
          lastX = touch.clientX;
          lastTime = event.timeStamp;

          if (!live) return;
          const travel = Math.max(
            0,
            Math.min(width, dx * (open ? -sign : sign)),
          );
          const offset = open ? -sign * travel : -sign * (width - travel);
          el.style.transform = `translateX(${offset}px)`;
        };

        const finish = (cancelled: boolean) => {
          if (!tracking) return;
          tracking = false;
          if (active !== "horizontal") return;
          active = null;
          const el = panel.current;
          if (!el) return;

          const { onOpenChange, onSwipeCommit } = handlers.current;
          const dx = lastX - startX;
          const dir = open ? -sign : sign;
          const travel = Math.max(0, Math.min(width, dx * dir));
          const commit =
            !cancelled &&
            (travel > (live ? width * 0.3 : 48) || velocity * dir > 0.35);
          if (!live) {
            if (commit) onOpenChange(!open);
            return;
          }
          const from = el.style.transform || "translateX(0px)";
          const to = (open ? !commit : commit)
            ? "translateX(0px)"
            : `translateX(${-sign * width}px)`;
          const reduced = matchMedia(
            "(prefers-reduced-motion: reduce)",
          ).matches;

          if (commit && onSwipeCommit) {
            onSwipeCommit(from);
            clearStyles(el);
            onOpenChange(!open);
            return;
          }
          clearStyles(el);
          if (commit) onOpenChange(!open);
          if (!reduced && from !== to) {
            el.animate(
              [
                { transform: from, opacity: 1, visibility: "visible" },
                { transform: to, opacity: 1, visibility: "visible" },
              ],
              { duration: 180, easing: "cubic-bezier(0.2, 0, 0, 1)" },
            );
          }
        };

        const touchend = () => finish(false);
        const touchcancel = () => finish(true);

        root.addEventListener("touchstart", touchstart, { passive: true });
        root.addEventListener("touchmove", touchmove, { passive: false });
        root.addEventListener("touchend", touchend, { passive: true });
        root.addEventListener("touchcancel", touchcancel, { passive: true });
        return () => {
          root.removeEventListener("touchstart", touchstart);
          root.removeEventListener("touchmove", touchmove);
          root.removeEventListener("touchend", touchend);
          root.removeEventListener("touchcancel", touchcancel);
        };
      },
      [enabled, live, side, open, panel],
    ),
  );
}
