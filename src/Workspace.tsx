import React, {
  useCallback,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { queryFocusables } from "./aria";
import { isRTL, prefersReducedMotion } from "./dom";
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
  navigationTitle?: ReactNode;
  navigationVariant?: "flat" | "floating";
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
  navigationVariant = "flat",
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
  const flat = navigationVariant === "flat";
  const titleInset = titleBarInset === true ? 78 : titleBarInset || 0;
  const windowShift = Math.max(0, titleInset - 12);
  // Integrate the rail into the full-height sidebar panel when paired with titleBarInset.
  const integratedRail = hasRail && hasNavigation && titleInset > 0;
  const outerRail = hasRail && !integratedRail;
  const railWidth = outerRail ? 48 : 0;
  const flatOuterRail = flat && outerRail;
  const slackRail = flat && integratedRail;
  const navBaseWidth = integratedRail ? 288 : 240;
  const layerInset = compact || flat ? 0 : 8;
  const toggleTop = compact || flat ? 8 : 0;
  const toggleStart = flatOuterRail
    ? 4
    : (compact || flat ? 12 : 4) + windowShift;
  const navTitleInset = outerRail
    ? 16
    : (flat ? 52 : 44) +
      windowShift +
      (compact && !flat && integratedRail ? 8 : 0);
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
          const railTotal = outerRail ? railWidth + (flat ? 0 : 8) : 0;
          const next = element.clientWidth < 820 + (hasRail ? 56 : 0);
          const width = next
            ? Math.max(0, element.clientWidth - railTotal)
            : Math.max(
                0,
                Math.min(
                  navBaseWidth,
                  element.clientWidth - railTotal - (flat ? 0 : 16),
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
      [flat, hasRail, outerRail, railWidth, navBaseWidth],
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
          !prefersReducedMotion()
        ) {
          channelAnimation.current?.cancel();
          const rtl = isRTL(aside);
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
              inset: layerInset ? "8px auto 8px" : "0 auto 0",
              insetInlineStart: layerInset,
              width: visible
                ? `calc(${railWidth}px + var(--aidos-navigation-width, ${navBaseWidth}px))`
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
          {hasRail && (
            <BaseView
              data-aidos-workspace-rail
              jss={{
                position: "absolute",
                zIndex: 2,
                insetBlockStart: slackRail
                  ? 48
                  : integratedRail
                    ? compact || flat
                      ? 56
                      : 40
                    : 0,
                insetBlockEnd: 0,
                insetInlineStart: compact && !flat && !integratedRail ? 8 : 0,
                width: 48,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                pointerEvents: "auto",
                backgroundColor: slackRail
                  ? "var(--overlay-background)"
                  : !integratedRail && (flat || floating)
                    ? "var(--primary-background)"
                    : undefined,
                borderInlineEnd: slackRail
                  ? undefined
                  : integratedRail
                    ? visible
                      ? "1px solid color-mix(in srgb, var(--divider) 55%, transparent)"
                      : undefined
                    : flat || floating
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
                  paddingTop: slackRail
                    ? 4
                    : integratedRail
                      ? 0
                      : compact || flat
                        ? 56
                        : 40,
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
                  !flatOuterRail &&
                  navigationToggleMaterial === "glass" &&
                  glass("thick"),
                {
                  position: "absolute",
                  zIndex: 3,
                  top: toggleTop,
                  insetInlineStart: toggleStart,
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
                  !flat &&
                  glass(),
                {
                  position: "absolute",
                  zIndex: 1,
                  insetBlock: 0,
                  insetInlineStart:
                    compact && outerRail && !flat ? railWidth + 8 : railWidth,
                  width: `var(--aidos-navigation-width, ${navBaseWidth}px)`,
                  display: "flex",
                  flexDirection: "column",
                  minHeight: 0,
                  overflow: "hidden",
                  paddingInline: compact && !hasRail && !flat ? 8 : 0,
                  pointerEvents: visible ? "auto" : "none",
                  opacity: visible ? 1 : 0,
                  visibility: visible ? "visible" : "hidden",
                  transform: visible ? "none" : "translateX(-16px)",
                  ":dir(rtl)": {
                    transform: visible ? "none" : "translateX(16px)",
                  },
                  borderRadius: compact || flat ? 0 : 12,
                  cornerShape: compact || flat ? undefined : "squircle",
                  borderInlineEnd:
                    flat && !compact && !slackRail
                      ? "1px solid var(--divider)"
                      : undefined,
                  backgroundColor:
                    navigationMaterial === "glass" && !compact && !flat
                      ? undefined
                      : slackRail
                        ? "var(--overlay-background)"
                        : compact && !flat
                          ? "var(--overlay-background)"
                          : "var(--primary-background)",
                  boxShadow:
                    compact || flat || navigationMaterial === "glass"
                      ? undefined
                      : "0 0 0 1px color-mix(in srgb, var(--divider) 85%, transparent), var(--shadow-md)",
                  "@media (forced-colors: active)": {
                    border:
                      compact || flat ? undefined : "1px solid CanvasText",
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
                    height: slackRail ? 48 : compact || flat ? 56 : 40,
                    paddingTop: slackRail ? 8 : undefined,
                    paddingBottom: slackRail ? 0 : undefined,
                    backgroundColor: "transparent",
                    paddingInlineStart: navTitleInset,
                    borderBottom:
                      integratedRail && !slackRail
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
                    minWidth: 0,
                    minHeight: 0,
                    marginInlineStart: 48,
                    display: "flex",
                    flexDirection: "column",
                    ...(slackRail && {
                      paddingTop: 4,
                      backgroundColor: "var(--primary-background)",
                      borderStartStartRadius: 12,
                      borderStartEndRadius: 12,
                      cornerShape: "squircle",
                      borderTop: "1px solid var(--divider)",
                      borderInlineStart: "1px solid var(--divider)",
                      borderInlineEnd: "1px solid var(--divider)",
                      overflow: "hidden",
                    }),
                  }}
                >
                  {render(navigation)}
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
              hasNavigation && !docked && !flatOuterRail ? "34px" : "0px",
            "--aidos-rail-inset":
              hasRail && !docked && !flatOuterRail
                ? `${48 + (flat || (compact && integratedRail) ? 0 : 8)}px`
                : "0px",
            "--aidos-window-leading-inset":
              !docked && titleInset > 0
                ? `${Math.max(0, windowShift - (flatOuterRail ? railWidth : 0))}px`
                : "0px",
            ...(titleInset > 0 && { "--aidos-titlebar-drag": "drag" }),
          } as React.CSSProperties
        }
        jss={{
          position: "absolute",
          inset: 0,
          insetInlineStart: docked
            ? layerInset + railWidth + navBaseWidth
            : flatOuterRail
              ? railWidth
              : 0,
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
