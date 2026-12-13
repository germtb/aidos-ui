import { useCallback, type Ref } from "react";
import { useRefEffect } from "./useRefEffect";

function setRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") return ref(value);
  if (ref) ref.current = value;
}

export function updateScrollFade(
  element: HTMLElement,
  {
    axis,
    start = true,
    end = true,
    size = 18,
  }: {
    axis: "horizontal" | "vertical";
    start?: boolean;
    end?: boolean;
    size?: number;
  },
) {
  const horizontal = axis === "horizontal";
  const max = horizontal
    ? element.scrollWidth - element.clientWidth
    : element.scrollHeight - element.clientHeight;
  if (max <= 1) {
    element.style.removeProperty("mask-image");
    element.style.removeProperty("-webkit-mask-image");
    return;
  }
  const offset = Math.abs(horizontal ? element.scrollLeft : element.scrollTop);
  const hasStart = start && offset > 1;
  const hasEnd = end && offset < max - 1;
  const rtl = horizontal && getComputedStyle(element).direction === "rtl";
  const leading = rtl ? hasEnd : hasStart;
  const trailing = rtl ? hasStart : hasEnd;
  if (!leading && !trailing) {
    element.style.removeProperty("mask-image");
    element.style.removeProperty("-webkit-mask-image");
    return;
  }
  const dir = horizontal ? "to right" : "to bottom";
  const mask = `linear-gradient(${dir}, ${leading ? `transparent, #000 ${size}px` : "#000, #000"}, ${trailing ? `#000 calc(100% - ${size}px), transparent` : "#000, #000"})`;
  element.style.maskImage = mask;
  element.style.webkitMaskImage = mask;
}

export function useScrollFade<T extends HTMLElement>({
  axis,
  enabled = true,
  start = true,
  end = true,
  size = 18,
  ref,
}: {
  axis: "horizontal" | "vertical";
  enabled?: boolean;
  start?: boolean;
  end?: boolean;
  size?: number;
  ref?: Ref<T>;
}) {
  return useRefEffect(
    useCallback(
      (element: T) => {
        const cleanupRef = setRef(ref, element);
        if (!enabled || (!start && !end)) {
          return () => {
            if (typeof cleanupRef === "function") cleanupRef();
            else setRef(ref, null);
          };
        }
        const update = () =>
          updateScrollFade(element, { axis, start, end, size });
        const resize = new ResizeObserver(update);
        resize.observe(element);
        if (element.firstElementChild)
          resize.observe(element.firstElementChild);
        const mutations = new MutationObserver(update);
        mutations.observe(element, { childList: true, subtree: true });
        element.addEventListener("scroll", update, { passive: true });
        update();
        return () => {
          resize.disconnect();
          mutations.disconnect();
          element.removeEventListener("scroll", update);
          element.style.removeProperty("mask-image");
          element.style.removeProperty("-webkit-mask-image");
          if (typeof cleanupRef === "function") cleanupRef();
          else setRef(ref, null);
        };
      },
      [axis, enabled, start, end, size, ref],
    ),
  );
}
