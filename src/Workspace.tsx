import React, {
  useCallback,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { queryFocusables } from "./aria";
import { BaseView, type BaseViewProps } from "./BaseView";
import { IconButton } from "./IconButton";
import { glass } from "./glass";
import { useKeybinding } from "./Keybindings";
import { Toolbar } from "./Toolbar";
import { toClassnames } from "./jss";
import { useRefEffect } from "./useRefEffect";
import { useSwipeDrawer } from "./useSwipeDrawer";

export interface WorkspaceControls {
  showNavigation: () => void;
  dismissNavigation: () => void;
}

type WorkspaceSlot = ReactNode | ((controls: WorkspaceControls) => ReactNode);

export interface WorkspaceProps extends Omit<
  BaseViewProps,
  "children" | "ref"
> {
  rail?: WorkspaceSlot;
  navigation?: WorkspaceSlot;
  navigationTitle?: string;
  navigationMaterial?: "solid" | "glass";
  navigationToggleMaterial?: "none" | "glass";
  navigationOpen?: boolean;
  onNavigationOpenChange?: (open: boolean) => void;
  children: WorkspaceSlot;
}

export function Workspace({
  rail,
  navigation,
  navigationTitle = "Navigation",
  navigationMaterial = "solid",
  navigationToggleMaterial = "none",
  navigationOpen,
  onNavigationOpenChange,
  children,
  jss,
  dir,
  ...props
}: WorkspaceProps) {
  const id = useId();
  const [compact, setCompact] = useState(false);
  const [intent, setIntent] = useState<"auto" | "open" | "closed">("auto");
  const measured = useRef<boolean | null>(null);
  const animating = useRef(false);
  const previousVisible = useRef(false);
  const previousOpen = useRef(navigationOpen);
  const workspaceRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLElement>(null);
  const channel = useRef<HTMLElement>(null);
  const wasFloating = useRef(false);
  const channelAnimation = useRef<Animation | null>(null);
  const swipeFrom = useRef<string | null>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const channelFocused = useRef(false);
  const hasRail = Boolean(rail);
  const hasNavigation = Boolean(navigation);
  const visible =
    hasNavigation &&
    (navigationOpen ?? (intent === "open" || (intent === "auto" && !compact)));
  const docked = visible && !compact;
  const floating = visible && compact;
  const railWidth = hasRail ? 48 : 0;
  const changeNavigation = (open: boolean) => {
    animating.current = true;
    if (navigationOpen === undefined) setIntent(open ? "open" : "closed");
    onNavigationOpenChange?.(open);
  };
  const hideNavigation = () => changeNavigation(false);
  const showNavigation = () => {
    if (!visible) {
      returnTo.current = document.activeElement as HTMLElement;
      changeNavigation(true);
    }
  };
  const restoreFocus = useCallback(() => {
    const target = returnTo.current;
    if (
      target?.isConnected &&
      !target.closest("[hidden], [inert]") &&
      !target.matches(":disabled") &&
      target.getClientRects().length &&
      getComputedStyle(target).visibility !== "hidden"
    )
      target.focus({ preventScroll: true });
    else toggle.current?.focus({ preventScroll: true });
  }, []);
  const measure = useRefEffect(
    useCallback(
      (element: HTMLElement) => {
        const position = () => {
          const next = element.clientWidth < 820 + railWidth;
          const startOffset = next || hasRail ? 0 : 8;
          const width = next
            ? Math.max(0, element.clientWidth - railWidth)
            : Math.max(
                0,
                Math.min(
                  240,
                  element.clientWidth - railWidth - startOffset - 8,
                ),
              );
          element.style.setProperty("--aidos-navigation-width", `${width}px`);
          if (next === measured.current) return;
          if (measured.current !== null) animating.current = true;
          // Keep a focused channel open; otherwise the document wins on narrow layouts.
          const focused =
            channelFocused.current ||
            Boolean(channel.current?.contains(document.activeElement));
          setIntent((current) =>
            current === "closed" ? current : next && focused ? "open" : "auto",
          );
          measured.current = next;
          setCompact(next);
        };
        position();
        const observer = new ResizeObserver(position);
        observer.observe(element);
        return () => observer.disconnect();
      },
      [hasRail, railWidth],
    ),
  );
  const swipe = useSwipeDrawer({
    enabled: hasNavigation,
    live: compact,
    side: "start",
    open: visible,
    onOpenChange: (open) => (open ? showNavigation() : hideNavigation()),
    panel: channel,
    onSwipeCommit: (from) => {
      swipeFrom.current = from;
    },
  });
  useKeybinding(
    "toggleNavigation",
    workspaceRef,
    () => (visible ? hideNavigation() : showNavigation()),
    hasNavigation,
  );
  const rootRef = useCallback(
    (element: HTMLElement | null) => {
      workspaceRef.current = element;
      measure(element);
      swipe(element);
    },
    [measure, swipe],
  );
  const mountNavigation = useRefEffect(
    useCallback(
      (element: HTMLDialogElement) => {
        if (!element.open) element.open = true;
        if (channel.current) channel.current.inert = !visible;
        if (contentRef.current) contentRef.current.inert = floating;
        const active = document.activeElement as HTMLElement;
        const hadChannelFocus =
          channelFocused.current || Boolean(channel.current?.contains(active));
        const priorFloating = wasFloating.current;
        wasFloating.current = floating;
        if (floating && !priorFloating && !hadChannelFocus) {
          returnTo.current =
            active === document.body ? returnTo.current : active;
          if (!element.contains(active))
            (toggle.current ?? channel.current)?.focus({ preventScroll: true });
        }
        const aside = channel.current;
        const prior = previousVisible.current;
        const fromSwipe = swipeFrom.current;
        swipeFrom.current = null;
        const shouldAnimate =
          animating.current || previousOpen.current !== navigationOpen;
        animating.current = false;
        previousVisible.current = visible;
        previousOpen.current = navigationOpen;
        if (
          aside &&
          shouldAnimate &&
          prior !== visible &&
          !matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
          channelAnimation.current?.cancel();
          const rtl = getComputedStyle(aside).direction === "rtl";
          const offset = `translateX(${rtl ? 16 : -16}px)`;
          const offscreen = `translateX(${rtl ? aside.offsetWidth : -aside.offsetWidth}px)`;
          channelAnimation.current = aside.animate(
            fromSwipe
              ? [
                  { transform: fromSwipe, opacity: 1, visibility: "visible" },
                  {
                    transform: visible ? "none" : offscreen,
                    opacity: 1,
                    visibility: "visible",
                  },
                ]
              : visible
                ? [
                    { opacity: 0, transform: offset, visibility: "visible" },
                    { opacity: 1, transform: "none", visibility: "visible" },
                  ]
                : [
                    { opacity: 1, transform: "none", visibility: "visible" },
                    { opacity: 0, transform: offset, visibility: "visible" },
                  ],
            { duration: 180, easing: "cubic-bezier(0.2, 0, 0, 1)" },
          );
        }
        if (!visible && (hadChannelFocus || priorFloating)) {
          restoreFocus();
          channelFocused.current = false;
        } else if (
          visible &&
          element.contains(active) &&
          !active.closest("[hidden], [inert]")
        ) {
          active.focus({ preventScroll: true });
        }
        return () => {
          const hadFocus =
            channelFocused.current || element.contains(document.activeElement);
          queueMicrotask(() => {
            if (element.isConnected) return;
            element.close();
            if (
              hadFocus &&
              (document.activeElement === document.body ||
                element.contains(document.activeElement))
            )
              restoreFocus();
          });
        };
      },
      [visible, floating, navigationOpen, restoreFocus],
    ),
  );

  const navigationToggle = hasNavigation && (
    <IconButton
      ref={toggle}
      bare
      size="small"
      color="secondary"
      icon={visible ? "panel-left-close" : "panel-left-open"}
      aria-label={visible ? "Hide navigation" : "Show navigation"}
      aria-expanded={visible}
      aria-controls={id}
      onClick={() => (visible ? hideNavigation() : showNavigation())}
    />
  );
  const controls: WorkspaceControls = {
    showNavigation,
    dismissNavigation: () => {
      if (floating) hideNavigation();
    },
  };
  const render = (slot: WorkspaceSlot) =>
    typeof slot === "function" ? slot(controls) : slot;

  return (
    <BaseView
      {...props}
      dir={dir}
      ref={rootRef}
      data-aidos-workspace
      data-mode={docked ? "docked" : floating ? "overlay" : "hidden"}
      jss={[
        {
          position: "relative",
          isolation: "isolate",
          flex: 1,
          width: "100%",
          height: "100%",
          minWidth: 0,
          minHeight: 0,
          overflow: "hidden",
          border: "1px solid var(--divider)",
          borderRadius: 16,
          backgroundColor: "var(--overlay-background)",
          ":has([data-aidos-adaptive-split-view][data-mode=takeover]) [data-aidos-workspace-floating-toggle]":
            {
              opacity: 0,
              visibility: "hidden",
              pointerEvents: "none",
            },
        },
        jss,
      ]}
    >
      {(hasRail || hasNavigation) && (
        <dialog
          ref={mountNavigation}
          data-aidos-workspace-navigation-layer
          role={floating ? "dialog" : "presentation"}
          aria-modal={floating || undefined}
          aria-labelledby={floating ? `${id}-title` : undefined}
          onCancel={(event) => {
            if (event.target === event.currentTarget) {
              event.preventDefault();
              hideNavigation();
            }
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape" && event.nativeEvent.isComposing)
              event.preventDefault();
            if (
              !floating ||
              event.defaultPrevented ||
              event.nativeEvent.isComposing ||
              (event.target as HTMLElement).closest("dialog:modal")
            )
              return;
            if (event.key === "Escape") {
              event.preventDefault();
              event.stopPropagation();
              hideNavigation();
              return;
            }
            if (
              event.key !== "Tab" ||
              event.altKey ||
              event.ctrlKey ||
              event.metaKey
            )
              return;
            const items = queryFocusables(event.currentTarget).filter(
              (item) => item.tabIndex >= 0,
            );
            const first = items[0],
              last = items[items.length - 1];
            if (event.shiftKey && document.activeElement === first) {
              event.preventDefault();
              last?.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
              event.preventDefault();
              first?.focus();
            }
          }}
          className={toClassnames([
            {
              position: "absolute",
              zIndex: 2,
              inset: compact ? "0 auto 0" : "8px auto 8px",
              insetInlineStart: compact || hasRail ? 0 : 8,
              width: visible
                ? `calc(${railWidth}px + var(--aidos-navigation-width, 240px))`
                : 48,
              maxWidth: "none",
              maxHeight: "none",
              height: "auto",
              margin: 0,
              padding: 0,
              display: "block",
              overflow: "visible",
              border: 0,
              color: "var(--primary-text)",
              backgroundColor: "transparent",
              pointerEvents: "none",
              "::backdrop": { background: "transparent" },
            },
            floating && {
              inset: 0,
              width: "100%",
              pointerEvents: "auto",
            },
          ])}
        >
          {hasRail ? (
            <BaseView
              data-aidos-workspace-rail
              jss={{
                position: "absolute",
                insetBlock: 0,
                insetInlineStart: 0,
                width: 48,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                pointerEvents: "auto",
                backgroundColor: floating
                  ? "var(--primary-background)"
                  : undefined,
                borderInlineEnd: floating
                  ? "1px solid var(--divider)"
                  : undefined,
              }}
            >
              {hasNavigation && (
                <BaseView
                  jss={{
                    height: compact ? 56 : 40,
                    display: "flex",
                    alignItems: "center",
                    flexShrink: 0,
                  }}
                >
                  {navigationToggle}
                </BaseView>
              )}
              <BaseView
                tabIndex={-1}
                jss={{
                  flex: 1,
                  minHeight: 0,
                  width: "100%",
                  overflowY: "auto",
                  outline: "none",
                }}
              >
                {render(rail)}
              </BaseView>
            </BaseView>
          ) : (
            <BaseView
              data-aidos-workspace-floating-toggle={visible ? undefined : ""}
              jss={[
                !visible &&
                  navigationToggleMaterial === "glass" &&
                  glass("thick"),
                {
                  position: "absolute",
                  zIndex: 1,
                  top: compact ? 8 : 0,
                  insetInlineStart: compact ? 12 : 4,
                  width: 38,
                  height: 40,
                  borderRadius: 12,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  pointerEvents: "auto",
                },
              ]}
            >
              {navigationToggle}
            </BaseView>
          )}
          {hasNavigation && (
            <BaseView
              ref={channel}
              tag="aside"
              id={id}
              data-aidos-workspace-navigation
              aria-hidden={!visible || undefined}
              aria-labelledby={`${id}-title`}
              onFocusCapture={() => {
                channelFocused.current = true;
              }}
              onBlurCapture={(event) => {
                if (
                  event.relatedTarget instanceof Node &&
                  !event.currentTarget.contains(event.relatedTarget)
                )
                  channelFocused.current = false;
              }}
              jss={[
                navigationMaterial === "glass" &&
                  visible &&
                  !compact &&
                  glass(),
                {
                  position: "absolute",
                  insetBlock: 0,
                  insetInlineStart: railWidth,
                  width: "var(--aidos-navigation-width, 240px)",
                  display: "flex",
                  flexDirection: "column",
                  minHeight: 0,
                  overflow: "hidden",
                  paddingInline: compact && !hasRail ? 8 : 0,
                  pointerEvents: visible ? "auto" : "none",
                  opacity: visible ? 1 : 0,
                  visibility: visible ? "visible" : "hidden",
                  transform: visible ? "none" : "translateX(-16px)",
                  ":dir(rtl)": {
                    transform: visible ? "none" : "translateX(16px)",
                  },
                  borderRadius: compact ? 0 : 12,
                  backgroundColor:
                    navigationMaterial === "glass" && !compact
                      ? undefined
                      : compact
                        ? "var(--overlay-background)"
                        : "var(--primary-background)",
                  boxShadow:
                    compact || navigationMaterial === "glass"
                      ? undefined
                      : "0 0 0 1px color-mix(in srgb, var(--divider) 65%, transparent), var(--shadow-md)",
                  "@media (forced-colors: active)": {
                    border: compact ? undefined : "1px solid CanvasText",
                  },
                },
              ]}
            >
              <Toolbar
                data-aidos-workspace-navigation-header
                variant="pane"
                headline={<span id={`${id}-title`}>{navigationTitle}</span>}
                headlineBold
                padding="medium"
                jss={{
                  height: compact ? 56 : 40,
                  backgroundColor: "transparent",
                  paddingInlineStart: hasRail ? 16 : 44,
                }}
              />
              {render(navigation)}
            </BaseView>
          )}
        </dialog>
      )}
      <BaseView
        ref={contentRef}
        data-aidos-workspace-content
        style={
          {
            "--aidos-header-leading-inset":
              hasNavigation && !railWidth && !docked ? "34px" : "0px",
          } as React.CSSProperties
        }
        jss={{
          position: "absolute",
          inset: 0,
          insetInlineStart: docked
            ? (hasRail ? railWidth : 8) + 240
            : railWidth,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          backgroundColor: "var(--overlay-background)",
          transition: "inset-inline-start 180ms cubic-bezier(0.2, 0, 0, 1)",
          "@media (prefers-reduced-motion: reduce)": { transition: "none" },
        }}
      >
        {render(children)}
      </BaseView>
    </BaseView>
  );
}
