import { focusQuietly, focusVisible } from "./focusVisible";
import React, {
  useCallback,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { focusInitialElement, queryFocusables } from "./aria";
import { PopoverNavigationContext } from "./popoverNavigation";
import { BaseView } from "./BaseView";
import { portalTarget } from "./dom";
import { Card } from "./Card";
import { useRefEffect } from "./useRefEffect";
import { useScrollFade } from "./useScrollFade";
import {
  useFloatingPosition,
  type Placement,
  type OverlayAlign,
} from "./useFloatingPosition";
import { JSS, toClassnames } from "./jss";

export function Popover({
  children,
  close,
  initialFocus,
}: {
  children: ReactNode;
  close: () => void;
  initialFocus?: React.RefObject<HTMLElement | null>;
}) {
  const root = useRef<HTMLElement>(null);
  const [pages, setPages] = useState<
    { id: string; opener: HTMLElement; width: string }[]
  >([]);
  const dismissHints = () => {
    (root.current.closest("[popover], dialog[open]") ?? root.current)
      .querySelectorAll<HTMLElement>('[popover="hint"]:popover-open')
      .forEach((hint) => hint.hidePopover());
  };
  const back = () => {
    const page = pages[pages.length - 1];
    if (!page) return;
    dismissHints();
    setPages(pages.slice(0, -1));
    queueMicrotask(() => {
      if (page.opener.isConnected) page.opener.focus({ preventScroll: true });
    });
  };
  const previous = useRef<HTMLElement>(null);
  const closeRef = useRef(close);
  closeRef.current = close;
  const initial = useRef(initialFocus);
  initial.current = initialFocus;
  const mount = useRefEffect(
    useCallback((element: HTMLElement) => {
      root.current = element;
      // Ref replay must not replace the outside focus target with a menu item.
      previous.current ??=
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      let mounted = true;
      // The parent floating surface opens after child refs attach.
      queueMicrotask(() => {
        if (!mounted || !element.getClientRects().length) return;
        focusInitialElement(element, initial.current?.current);
      });
      const outside = (event: PointerEvent) => {
        if (
          !element.contains(event.target as Node) &&
          !previous.current?.contains(event.target as Node)
        )
          closeRef.current();
      };
      const native = element.closest("[popover]");
      if (!native) document.addEventListener("pointerdown", outside);
      return () => {
        mounted = false;
        if (!native) document.removeEventListener("pointerdown", outside);
        if (
          element.contains(document.activeElement) &&
          previous.current?.isConnected
        )
          focusQuietly(previous.current);
      };
    }, []),
  );
  return (
    <PopoverNavigationContext.Provider
      value={{
        root,
        pages: pages.map((page) => page.id),
        open: (id, opener) => {
          dismissHints();
          setPages([
            ...pages,
            { id, opener, width: getComputedStyle(root.current).width },
          ]);
        },
        back,
      }}
    >
      <Card
        ref={mount}
        data-aidos-popover
        tabIndex={-1}
        variant="floating"
        padding="large"
        gap="none"
        jss={{
          width: pages[0]?.width,
          minWidth: "min(220px, calc(100vw - 24px))",
          maxWidth: "100%",
          borderRadius: 11,
          ":has([role='menu'], [role='listbox'], [role='grid'])": {
            padding: "var(--spacing-s)",
          },
          [focusVisible]: { outline: "none" },
        }}
        onKeyDown={(event) => {
          if (
            event.defaultPrevented ||
            event.nativeEvent.isComposing ||
            !event.currentTarget.contains(event.target as Node)
          )
            return;
          const native = event.currentTarget.closest<HTMLElement>("[popover]");
          const nested = (native ?? event.currentTarget).querySelector(
            ":popover-open",
          );
          if (event.key === "Escape") {
            event.stopPropagation();
            // Native dismissal handles inner hints; other closes restore focus immediately.
            if (nested) return;
            event.preventDefault();
            if (pages.length) back();
            else close();
          } else if (
            event.key === "ArrowLeft" &&
            pages.length &&
            !event.altKey &&
            !event.ctrlKey &&
            !event.metaKey &&
            !event.shiftKey &&
            (event.target as HTMLElement).closest(
              '[role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"], [data-aidos-menu-back]',
            ) &&
            !(event.target as HTMLElement).closest(
              "input, textarea, select, [contenteditable]",
            ) &&
            !(native ?? event.currentTarget).querySelector(
              '[popover]:popover-open:not([role="tooltip"])',
            )
          ) {
            event.preventDefault();
            event.stopPropagation();
            back();
          } else if (event.key === "Tab") {
            const items = queryFocusables(event.currentTarget).filter(
              (item) => item.tabIndex >= 0,
            );
            const index = items.indexOf(document.activeElement as HTMLElement);
            if (
              items.length &&
              (event.shiftKey
                ? index > 0
                : index >= 0 && index < items.length - 1)
            )
              return;
            const outside = queryFocusables(document.body).filter(
              (item) =>
                item.tabIndex >= 0 && !event.currentTarget.contains(item),
            );
            const next =
              outside[
                outside.indexOf(previous.current) + (event.shiftKey ? -1 : 1)
              ];
            if (next) {
              event.preventDefault();
              next.focus();
            }
            close();
          }
        }}
      >
        <BaseView
          hidden={pages.length > 0}
          ref={(element) => {
            if (element) element.inert = pages.length > 0;
          }}
          jss={{ display: pages.length ? "none" : "contents" }}
        >
          {children}
        </BaseView>
      </Card>
    </PopoverNavigationContext.Provider>
  );
}

export interface PopoverTriggerProps {
  content: ReactNode | ((props: { close: () => void }) => ReactNode);
  "aria-label"?: string;
  placement?: Placement;
  align?: OverlayAlign;
  role?: "dialog" | "presentation";
  jss?: JSS;
  jssDialog?: JSS;
  className?: undefined;
  grow?: boolean;
  shrink?: boolean;
  tag?: keyof HTMLElementTagNameMap;
  children: (props: {
    toggle: () => void;
    expanded: boolean;
    id: string;
  }) => React.JSX.Element;
}

export function PopoverTrigger({
  content,
  "aria-label": ariaLabel,
  placement = "bottom",
  align = "start",
  role = "dialog",
  jss,
  jssDialog,
  grow,
  shrink,
  tag,
  children,
}: PopoverTriggerProps) {
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLElement>(null);
  const surface = useRef<HTMLElement>(null);
  const pointerOpen = useRef(false);
  const id = useId();
  const close = useCallback(() => setOpen(false), []);
  const position = useFloatingPosition(anchor, placement, align, close);
  const scrollFade = useScrollFade<HTMLDivElement>({ axis: "vertical" });
  const mount = useCallback(
    (element: HTMLDivElement | null) => {
      surface.current = element;
      position(element);
    },
    [position],
  );
  const toggle = () => {
    if (open || pointerOpen.current) close();
    else setOpen(true);
    pointerOpen.current = false;
  };
  return (
    <BaseView
      ref={anchor}
      grow={grow}
      shrink={shrink}
      tag={tag}
      jss={[{ display: "inline-block", minWidth: 0 }, jss]}
      onPointerDown={(event) => {
        if (!surface.current?.contains(event.target as Node))
          pointerOpen.current = open;
      }}
    >
      {children({ toggle, expanded: open, id })}
      {open &&
        createPortal(
          <div
            id={id}
            role={role}
            aria-label={ariaLabel}
            popover="auto"
            ref={mount}
            className={toClassnames([
              {
                position: "fixed",
                inset: "auto",
                padding: 0,
                margin: 0,
                border:
                  "1px solid color-mix(in srgb, var(--primary-text) 10%, transparent)",
                boxShadow:
                  "inset 0 1px 0 light-dark(rgb(255 255 255 / 70%), rgb(255 255 255 / 6%)), var(--shadow-lg)",
                zIndex: 1000,
                width: "max-content",
                maxWidth: "var(--aidos-overlay-width, calc(100vw - 24px))",
                maxHeight: "var(--aidos-overlay-height, calc(100dvh - 24px))",
                overflow: "hidden",
                background: "var(--overlay-background)",
                color: "var(--primary-text)",
                pointerEvents: "auto",
                borderRadius: 12,
                cornerShape: "squircle",
                " [data-aidos-popover]": { boxShadow: "none" },
                "@media (forced-colors: active)": {
                  borderColor: "CanvasText",
                },
              },
              jssDialog,
            ])}
          >
            <div
              ref={scrollFade}
              style={{
                overflow: "auto",
                minHeight: 0,
                maxHeight: "inherit",
              }}
            >
              <Popover close={close}>
                {typeof content === "function" ? content({ close }) : content}
              </Popover>
            </div>
          </div>,
          portalTarget(anchor.current),
        )}
    </BaseView>
  );
}
