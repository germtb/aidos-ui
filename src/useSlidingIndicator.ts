import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { prefersReducedMotion } from "./dom";

// Single shared curve for position and size so left and right edges move as one unit.
const SPRING_CURVE = "260ms cubic-bezier(0.32, 1.18, 0.64, 1)";
const SPRING = `transform ${SPRING_CURVE}, width ${SPRING_CURVE}, height ${SPRING_CURVE}`;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function useSlidingIndicator({
  enabled,
  itemSelector,
  selectedIndex,
  count,
  orientation = "horizontal",
  onSelectIndex,
}: {
  enabled: boolean;
  itemSelector: string;
  selectedIndex: number;
  count: number;
  orientation?: "horizontal" | "vertical";
  onSelectIndex?: (index: number) => void;
}) {
  const containerRef = useRef<HTMLElement | null>(null);
  const indicatorRef = useRef<HTMLSpanElement | null>(null);
  const positioned = useRef(false);
  const draggingRef = useRef(false);
  const selectedRef = useRef(selectedIndex);
  const selectRef = useRef(onSelectIndex);
  useLayoutEffect(() => {
    selectedRef.current = selectedIndex;
    selectRef.current = onSelectIndex;
  });

  const sync = useCallback(
    (animate: boolean) => {
      const root = containerRef.current;
      const indicator = indicatorRef.current;
      if (!root || !indicator) return;
      if (!enabled) {
        root.removeAttribute("data-aidos-sliding");
        indicator.style.opacity = "0";
        positioned.current = false;
        return;
      }
      if (draggingRef.current) return;
      const items = Array.from(
        root.querySelectorAll<HTMLElement>(itemSelector),
      );
      const target = items[selectedIndex];
      if (!target || !target.offsetWidth || !target.offsetHeight) {
        root.removeAttribute("data-aidos-sliding");
        indicator.style.opacity = "0";
        return;
      }
      const reduced = prefersReducedMotion();
      indicator.style.transition =
        animate && positioned.current && !reduced ? SPRING : "none";
      indicator.style.transform = `translate3d(${target.offsetLeft}px, ${target.offsetTop}px, 0)`;
      indicator.style.width = `${target.offsetWidth}px`;
      indicator.style.height = `${target.offsetHeight}px`;
      indicator.style.opacity = "1";
      root.setAttribute("data-aidos-sliding", "");
      positioned.current = true;
    },
    [enabled, itemSelector, selectedIndex],
  );

  const syncRef = useRef(sync);
  useLayoutEffect(() => {
    syncRef.current = sync;
  });

  useLayoutEffect(() => {
    sync(true);
  }, [sync, count]);

  // Attach listeners via useEffect rather than a callback-ref cleanup so sibling
  // ref-mergers changing on selection re-renders never cancel an in-flight drag.
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    if (!enabled) {
      root.removeAttribute("data-aidos-sliding");
      return;
    }
    syncRef.current(false);
    const resize = new ResizeObserver(() => syncRef.current(false));
    resize.observe(root);

    const horizontal = orientation === "horizontal";
    let pointerId: number | null = null;
    let startCoord = 0;
    let lastCoord = 0;
    let lastTime = 0;
    let velocity = 0;
    let grabOffset = 0;
    let dragThreshold = 4;
    let lastIndex = -1;
    let swallowClick = false;

    const getItems = () =>
      Array.from(root.querySelectorAll<HTMLElement>(itemSelector)).filter(
        (item) => item.offsetWidth > 0 && item.offsetHeight > 0,
      );

    const pointerInRoot = (event: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      return horizontal
        ? event.clientX - rect.left + root.scrollLeft
        : event.clientY - rect.top + root.scrollTop;
    };

    const itemCenter = (item: HTMLElement) =>
      horizontal
        ? item.offsetLeft + item.offsetWidth / 2
        : item.offsetTop + item.offsetHeight / 2;

    // Continuously interpolates pill position and size strictly inside the track bounds.
    const followPointer = (event: PointerEvent) => {
      const indicator = indicatorRef.current;
      const items = getItems();
      if (!indicator || !items.length) return -1;

      const ordered = items
        .map((item, index) => ({ item, index, center: itemCenter(item) }))
        .sort((a, b) => a.center - b.center);
      const first = ordered[0];
      const last = ordered[ordered.length - 1];
      const p = pointerInRoot(event) - grabOffset;

      let left: number;
      let top: number;
      let width: number;
      let height: number;
      let closestIndex = first.index;
      let atEdge = false;

      if (ordered.length === 1 || p <= first.center) {
        left = first.item.offsetLeft;
        top = first.item.offsetTop;
        width = first.item.offsetWidth;
        height = first.item.offsetHeight;
        closestIndex = first.index;
        atEdge = true;
      } else if (p >= last.center) {
        left = last.item.offsetLeft;
        top = last.item.offsetTop;
        width = last.item.offsetWidth;
        height = last.item.offsetHeight;
        closestIndex = last.index;
        atEdge = true;
      } else {
        let low = first;
        let high = last;
        for (let i = 0; i < ordered.length - 1; i++) {
          if (p >= ordered[i].center && p <= ordered[i + 1].center) {
            low = ordered[i];
            high = ordered[i + 1];
            break;
          }
        }
        const span = high.center - low.center || 1;
        const u = Math.max(0, Math.min(1, (p - low.center) / span));
        left = lerp(low.item.offsetLeft, high.item.offsetLeft, u);
        top = lerp(low.item.offsetTop, high.item.offsetTop, u);
        width = lerp(low.item.offsetWidth, high.item.offsetWidth, u);
        height = lerp(low.item.offsetHeight, high.item.offsetHeight, u);
        closestIndex = u < 0.5 ? low.index : high.index;
      }

      const reduced = prefersReducedMotion();
      const stretch =
        reduced || atEdge ? 0 : Math.min(0.05, Math.abs(velocity) * 0.04);
      const sx = horizontal ? 1 + stretch : 1 - stretch * 0.5;
      const sy = horizontal ? 1 - stretch * 0.5 : 1 + stretch;
      indicator.style.transition = "none";
      indicator.style.transform = `translate3d(${left}px, ${top}px, 0)${stretch > 0.002 ? ` scale(${sx.toFixed(3)}, ${sy.toFixed(3)})` : ""}`;
      indicator.style.width = `${width}px`;
      indicator.style.height = `${height}px`;
      indicator.style.opacity = "1";
      root.setAttribute("data-aidos-sliding", "");
      return closestIndex;
    };

    const pointerdown = (event: PointerEvent) => {
      if (
        event.button !== 0 ||
        !selectRef.current ||
        !(event.target instanceof Element) ||
        event.target.closest("[data-aidos-actions]")
      )
        return;
      // Yield drag gestures to native scrolling when the tab strip overflows.
      const scrollable = horizontal
        ? root.scrollWidth > root.clientWidth + 1
        : root.scrollHeight > root.clientHeight + 1;
      if (scrollable) return;
      const items = getItems();
      const hitIndex = items.findIndex((node) =>
        node.contains(event.target as Node),
      );
      if (hitIndex < 0) return;
      pointerId = event.pointerId;
      startCoord = horizontal ? event.clientX : event.clientY;
      lastCoord = startCoord;
      lastTime = event.timeStamp;
      velocity = 0;
      const current = items[selectedRef.current];
      const onSelected = hitIndex === selectedRef.current && Boolean(current);
      dragThreshold = onSelected ? 4 : 10;
      grabOffset = onSelected ? pointerInRoot(event) - itemCenter(current) : 0;
      draggingRef.current = false;
      lastIndex = selectedRef.current;
    };

    const clearScrubActive = () => {
      root
        .querySelectorAll("[data-aidos-scrub-active]")
        .forEach((node) => node.removeAttribute("data-aidos-scrub-active"));
    };

    const setScrubActive = (index: number) => {
      const items = getItems();
      items.forEach((item, i) => {
        if (i === index) item.setAttribute("data-aidos-scrub-active", "");
        else item.removeAttribute("data-aidos-scrub-active");
      });
    };

    const settleTo = (index: number) => {
      const indicator = indicatorRef.current;
      const target = getItems()[index];
      if (!indicator || !target) return;
      indicator.style.transition = prefersReducedMotion() ? "none" : SPRING;
      indicator.style.transform = `translate3d(${target.offsetLeft}px, ${target.offsetTop}px, 0)`;
      indicator.style.width = `${target.offsetWidth}px`;
      indicator.style.height = `${target.offsetHeight}px`;
      indicator.style.opacity = "1";
    };

    const pointermove = (event: PointerEvent) => {
      if (pointerId !== event.pointerId) return;
      const coord = horizontal ? event.clientX : event.clientY;
      const dt = Math.max(1, event.timeStamp - lastTime);
      velocity = velocity * 0.5 + ((coord - lastCoord) / dt) * 0.5;
      lastCoord = coord;
      lastTime = event.timeStamp;
      if (!draggingRef.current) {
        if (Math.abs(coord - startCoord) < dragThreshold) return;
        draggingRef.current = true;
        root.setAttribute("data-aidos-scrubbing", "");
        try {
          root.setPointerCapture(event.pointerId);
        } catch {
          /* synthetic pointer events may have no active browser capture */
        }
      }
      const next = followPointer(event);
      if (next >= 0) {
        if (next !== lastIndex) lastIndex = next;
        setScrubActive(next);
      }
    };

    const pointerend = (event: PointerEvent) => {
      if (pointerId !== event.pointerId) return;
      pointerId = null;
      if (draggingRef.current) {
        draggingRef.current = false;
        root.removeAttribute("data-aidos-scrubbing");
        clearScrubActive();
        try {
          root.releasePointerCapture(event.pointerId);
        } catch {
          /* ignore if already released */
        }
        const commit =
          event.type === "pointerup" &&
          lastIndex >= 0 &&
          lastIndex !== selectedRef.current;
        if (commit) {
          settleTo(lastIndex);
          selectRef.current?.(lastIndex);
        } else {
          syncRef.current(true);
        }
        swallowClick = true;
        window.setTimeout(() => {
          swallowClick = false;
        }, 0);
      }
    };

    const click = (event: MouseEvent) => {
      if (swallowClick) {
        event.preventDefault();
        event.stopPropagation();
        swallowClick = false;
      }
    };

    root.addEventListener("pointerdown", pointerdown);
    root.addEventListener("pointermove", pointermove);
    root.addEventListener("pointerup", pointerend);
    root.addEventListener("pointercancel", pointerend);
    root.addEventListener("click", click, true);
    return () => {
      resize.disconnect();
      draggingRef.current = false;
      root.removeAttribute("data-aidos-scrubbing");
      clearScrubActive();
      root.removeEventListener("pointerdown", pointerdown);
      root.removeEventListener("pointermove", pointermove);
      root.removeEventListener("pointerup", pointerend);
      root.removeEventListener("pointercancel", pointerend);
      root.removeEventListener("click", click, true);
      root.removeAttribute("data-aidos-sliding");
    };
  }, [enabled, itemSelector, orientation]);

  const ref = useCallback((element: HTMLElement | null) => {
    containerRef.current = element;
  }, []);

  return { ref, indicatorRef };
}
