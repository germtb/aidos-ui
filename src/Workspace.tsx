import React, {
  useCallback,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { queryFocusables } from "./aria";
import { restorePanelFocus } from "./focusVisible";
import {
  AdaptiveSplitView,
  type AdaptiveSplitViewControls,
} from "./AdaptiveSplitView";
import { BaseView, type BaseViewProps } from "./BaseView";
import { IconButton } from "./IconButton";
import { glass } from "./glass";
import { useKeybinding } from "./Keybindings";
import { Toolbar } from "./Toolbar";
import { toClassnames, type Styles } from "./jss";
import { useRefEffect } from "./useRefEffect";
import { useSwipeDrawer } from "./useSwipeDrawer";

export interface WorkspaceControls {
  showNavigation: () => void;
  dismissNavigation: () => void;
  panelToggle: ReactNode;
  showPanel: () => void;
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
  titleBarInset?: number | boolean;
  navigationOpen?: boolean;
  onNavigationOpenChange?: (open: boolean) => void;
  panel?: WorkspaceSlot;
  panelTitle?: string;
  panelHeader?: ReactNode;
  panelWidth?: number | `${number}%`;
  panelMinContentWidth?: number;
  panelTransitionKey?: string | number;
  panelOpen?: boolean;
  panelDefaultOpen?: boolean;
  onPanelOpenChange?: (open: boolean) => void;
  children: WorkspaceSlot;
}

export function Workspace({
  rail,
  navigation,
  navigationTitle = "Navigation",
  navigationMaterial = "solid",
  navigationToggleMaterial = "none",
  titleBarInset = false,
  navigationOpen,
  onNavigationOpenChange,
  panel,
  panelTitle = "Details",
  panelHeader,
  panelWidth,
  panelMinContentWidth,
  panelTransitionKey,
  panelOpen,
  panelDefaultOpen,
  onPanelOpenChange,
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
  const titleInset = titleBarInset === true ? 84 : titleBarInset || 0;
  const windowShift = Math.max(0, titleInset - 12);
  // Integrate the rail into the full-height sidebar card only when paired with titleBarInset.
  const integratedRail = hasRail && hasNavigation && titleInset > 0;
  const outerRail = hasRail && !integratedRail;
  const railWidth = outerRail ? 48 : 0;
  const navBaseWidth = integratedRail ? 288 : 240;
  const navTitleInset = outerRail
    ? 16
    : 44 + windowShift + (compact && integratedRail ? 8 : 0);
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
  const restoreFocus = useCallback(
    () => restorePanelFocus(returnTo.current, toggle.current),
    [],
  );
  const measure = useRefEffect(
    useCallback(
      (element: HTMLElement) => {
        const position = () => {
          const railTotal = outerRail ? railWidth + 8 : 0;
          const next = element.clientWidth < 820 + (hasRail ? 56 : 0);
          const width = next
            ? Math.max(0, element.clientWidth - railTotal)
            : Math.max(
                0,
                Math.min(navBaseWidth, element.clientWidth - railTotal - 16),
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
      [hasRail, outerRail, railWidth, navBaseWidth],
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
      icon={visible ? "panel-left-close" : "panel-left-open"}
      aria-label={visible ? "Hide navigation" : "Show navigation"}
      aria-expanded={visible}
      aria-controls={id}
      onClick={() => (visible ? hideNavigation() : showNavigation())}
    />
  );
  const baseControls: WorkspaceControls = {
    showNavigation,
    dismissNavigation: () => {
      if (floating) hideNavigation();
    },
    panelToggle: null,
    showPanel: () => {},
  };
  const render = (slot: WorkspaceSlot, extra?: Partial<WorkspaceControls>) =>
    typeof slot === "function" ? slot({ ...baseControls, ...extra }) : slot;
  const renderWithSplit = (split: AdaptiveSplitViewControls) =>
    render(children, {
      panelToggle: split.panelToggle,
      showPanel: split.showPanel,
    });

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
              insetInlineStart: compact ? 0 : 8,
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
          {outerRail && (
            <BaseView
              data-aidos-workspace-rail
              jss={{
                position: "absolute",
                insetBlock: 0,
                insetInlineStart: compact ? 8 : 0,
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
              <BaseView
                tabIndex={-1}
                jss={{
                  flex: 1,
                  minHeight: 0,
                  width: "100%",
                  paddingTop: compact ? 56 : 48,
                  overflowY: "auto",
                  outline: "none",
                }}
              >
                {render(rail)}
              </BaseView>
            </BaseView>
          )}
          {hasNavigation && (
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
                  insetInlineStart: (compact ? 12 : 4) + windowShift,
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  pointerEvents: "auto",
                  ...(titleInset > 0 && { "-webkit-app-region": "no-drag" }),
                } as Styles,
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
                  insetInlineStart:
                    compact && outerRail ? railWidth + 8 : railWidth,
                  width: `var(--aidos-navigation-width, ${navBaseWidth}px)`,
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
                      : "0 0 0 1px color-mix(in srgb, var(--divider) 85%, transparent), var(--shadow-md)",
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
                jss={
                  {
                    height: compact ? 56 : 40,
                    backgroundColor: "transparent",
                    paddingInlineStart: navTitleInset,
                    borderBottom: integratedRail
                      ? "1px solid color-mix(in srgb, var(--divider) 55%, transparent)"
                      : undefined,
                    ...(titleInset > 0 && { "-webkit-app-region": "drag" }),
                  } as Styles
                }
              />
              {integratedRail ? (
                <BaseView
                  jss={{
                    flex: 1,
                    minHeight: 0,
                    minWidth: 0,
                    display: "flex",
                  }}
                >
                  <BaseView
                    data-aidos-workspace-rail
                    tabIndex={-1}
                    jss={{
                      width: 48,
                      flexShrink: 0,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      paddingTop: 8,
                      overflowY: "auto",
                      outline: "none",
                      borderInlineEnd:
                        "1px solid color-mix(in srgb, var(--divider) 55%, transparent)",
                    }}
                  >
                    {render(rail)}
                  </BaseView>
                  <BaseView
                    jss={{
                      flex: 1,
                      minWidth: 0,
                      minHeight: 0,
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    {render(navigation)}
                  </BaseView>
                </BaseView>
              ) : (
                render(navigation)
              )}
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
              hasNavigation && !docked ? "34px" : "0px",
            "--aidos-rail-inset":
              outerRail && !docked ? `${railWidth + 8}px` : "0px",
            "--aidos-window-leading-inset":
              !docked && titleInset > 0 ? `${windowShift}px` : "0px",
            ...(titleInset > 0 && { "--aidos-titlebar-drag": "drag" }),
          } as React.CSSProperties
        }
        jss={{
          position: "absolute",
          inset: 0,
          insetInlineStart: docked ? 8 + railWidth + navBaseWidth : 0,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          backgroundColor: "var(--overlay-background)",
          transition: "inset-inline-start 180ms cubic-bezier(0.2, 0, 0, 1)",
          "@media (prefers-reduced-motion: reduce)": { transition: "none" },
        }}
      >
        {panel != null ? (
          <AdaptiveSplitView
            panelTitle={panelTitle}
            panelHeader={panelHeader}
            panelWidth={panelWidth}
            minContentWidth={panelMinContentWidth}
            transitionKey={panelTransitionKey}
            open={panelOpen}
            defaultOpen={panelDefaultOpen}
            onOpenChange={onPanelOpenChange}
            header={() => null}
            panel={render(panel)}
          >
            {renderWithSplit}
          </AdaptiveSplitView>
        ) : (
          render(children)
        )}
      </BaseView>
    </BaseView>
  );
}
