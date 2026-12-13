import { focusVisible } from "./focusVisible";
import React, { useCallback } from "react";

import { BaseButton } from "./BaseButton";
import { BaseLink } from "./BaseLink";
import { BaseView } from "./BaseView";
import { glass } from "./glass";
import { Icon } from "./Icon";
import { FlexLayout, FlexLayoutProps } from "./FlexLayout";
import { slidingIndicatorBaseJSS } from "./segmentedStyles";
import type { Tab } from "./Tabs";
import { Text } from "./Text";
import { Tooltip } from "./Tooltip";
import { useNavigation } from "./useNavigation";
import { useSlidingIndicator } from "./useSlidingIndicator";
import {
  JSS,
  Padding,
  Size,
  TextColor,
  cssVar,
  getMaterial,
  toClassnames,
} from "./jss";

export type TabBarVariant = "default" | "floating" | "rail";

export interface TabBarProps extends Omit<FlexLayoutProps, "children" | "tag"> {
  tabs: Tab[];
  variant?: TabBarVariant;
  fixed?: boolean;
  iconSize?: Size;
  labelSize?: Size;
  tabPadding?: Padding;
  jssTab?: JSS | ((data: { selected: boolean }) => JSS);
  labelRenderer?: (label: string) => React.ReactNode;
}

const styles: { [key: string]: JSS } = {
  root: {},
  default: {
    backgroundColor: cssVar("--nav-bar"),
  },
  floating: [
    glass("thick"),
    {
      borderRadius: cssVar("--border-radius-xl"),
    },
  ],
  rail: { width: 48 },
  railBar: { width: "100%", gap: 4, padding: "4px 9px", alignItems: "center" },
  railItem: {
    width: 30,
    height: 30,
    padding: 0,
    borderRadius: cssVar("--border-radius-m"),
  },
  horizontal: {
    width: "100%",
  },
  vertical: {
    width: "max-content",
    height: "100%",
  },
  horizontalBar: {
    width: "100%",
    minHeight: cssVar("--nav-bar-height"),
  },
  floatingBar: {
    padding: 4,
    gap: 2,
  },
  verticalBar: {
    minWidth: cssVar("--nav-bar-height"),
    height: "100%",
  },
  safeArea: {
    width: "100%",
    height: "env(safe-area-inset-bottom)",
    flexShrink: 0,
  },
  fixed: {
    position: "fixed",
    left: 0,
    bottom: 0,
    zIndex: 1,
  },
  fixedHorizontal: {
    right: 0,
  },
  fixedVertical: {
    top: 0,
  },
  item: {
    position: "relative",
    zIndex: 1,
    borderRadius: cssVar("--border-radius-l"),
    justifyContent: "center",
    textDecoration: "none",
    userSelect: "none",
    [focusVisible]: {
      outlineOffset: -2,
    },
  },
  horizontalItem: {
    flex: 1,
    minWidth: 0,
  },
  defaultItem: {
    borderRadius: 0,
  },
  floatingHorizontalItem: {
    minWidth: "auto",
  },
  verticalItem: {
    width: "100%",
  },
};

export const TabBar = React.forwardRef(function TabBar(
  {
    tabs,
    variant = "default",
    material,
    direction = variant === "rail" ? "column" : "row",
    fixed = false,
    iconSize = variant === "rail" ? "medium" : "large",
    labelSize = "small",
    tabPadding = "medium",
    jssTab,
    labelRenderer,
    jss,
    align = "stretch",
    "aria-label": ariaLabel = "Primary navigation",
    ...otherProps
  }: TabBarProps,
  ref?: React.Ref<HTMLElement>,
) {
  const horizontal = direction === "row";
  const selectedIndex = tabs.findIndex((tab) => tab.selected === true);
  const navRef = useNavigation({
    initialIndex: selectedIndex === -1 ? 0 : selectedIndex,
    orientation: horizontal ? "horizontal" : "vertical",
  });
  const canSwipeSelect = !tabs.some((tab) => tab.href != null);
  const { ref: slideRef, indicatorRef } = useSlidingIndicator({
    enabled: selectedIndex >= 0,
    itemSelector: "[data-aidos-tabbar-item]",
    selectedIndex,
    count: tabs.length,
    orientation: horizontal ? "horizontal" : "vertical",
    onSelectIndex: canSwipeSelect
      ? (index) => {
          const target = tabs[index];
          if (target && index !== selectedIndex) target.onClick?.();
        }
      : undefined,
  });
  const root = useCallback(
    (element: HTMLElement | null) => {
      navRef(element);
      slideRef(element);
    },
    [navRef, slideRef],
  );
  const indicatorJSS: JSS = {
    ...slidingIndicatorBaseJSS,
    backgroundColor: cssVar("--light-highlight"),
    borderRadius:
      variant === "rail"
        ? cssVar("--border-radius-m")
        : variant === "default"
          ? 0
          : cssVar("--border-radius-l"),
    "@media (forced-colors: active)": {
      border: "1px solid Highlight",
    },
  };

  return (
    <BaseView
      ref={ref}
      tag="nav"
      aria-label={ariaLabel}
      jss={[
        styles.root,
        styles[variant],
        material && getMaterial(material),
        variant === "default" &&
          (horizontal ? styles.horizontal : styles.vertical),
        fixed && styles.fixed,
        fixed && (horizontal ? styles.fixedHorizontal : styles.fixedVertical),
        jss,
      ]}
    >
      <FlexLayout
        ref={root}
        {...otherProps}
        direction={direction}
        align={align}
        jss={[
          {
            position: "relative",
            overflow: "hidden",
            borderRadius: "inherit",
            "[data-aidos-scrubbing]": { cursor: "grabbing" },
            "[data-aidos-sliding] [data-aidos-tabbar-item]": {
              backgroundColor: "transparent",
            },
          },
          variant === "rail"
            ? styles.railBar
            : horizontal
              ? [
                  styles.horizontalBar,
                  variant === "floating" && styles.floatingBar,
                ]
              : [
                  styles.verticalBar,
                  variant === "floating" && styles.floatingBar,
                ],
        ]}
      >
        <span
          ref={indicatorRef}
          aria-hidden="true"
          data-aidos-tab-indicator=""
          className={toClassnames(indicatorJSS)}
        />
        {tabs.map((tab) => {
          const { label, icon, href, onClick } = tab;
          const selected = tab.selected === true;
          const color: TextColor = selected ? "highlight" : "secondary";
          const tabJSS: JSS = [
            styles.item,
            canSwipeSelect && {
              touchAction: horizontal ? "pan-y" : "pan-x",
            },
            horizontal ? styles.horizontalItem : styles.verticalItem,
            variant === "default" && styles.defaultItem,
            variant === "floating" &&
              horizontal &&
              styles.floatingHorizontalItem,
            selected && {
              backgroundColor: cssVar("--light-highlight"),
            },
            variant === "rail" && styles.railItem,
            typeof jssTab === "function" ? jssTab({ selected }) : jssTab,
          ];
          const content = (
            <FlexLayout
              direction={horizontal ? "column" : "row"}
              align="center"
              justify="center"
              gap="small"
            >
              {variant === "rail" && !icon && (
                <Text color={color}>{label.slice(0, 1)}</Text>
              )}
              {icon && (
                <Icon
                  icon={icon}
                  size={iconSize}
                  color={color}
                  jss={
                    variant === "rail" && iconSize === "medium"
                      ? { width: 16, height: 16 }
                      : undefined
                  }
                />
              )}
              {variant !== "rail" && (
                <Text size={labelSize} color={color} ellipsis={true}>
                  {labelRenderer ? labelRenderer(label) : label}
                </Text>
              )}
            </FlexLayout>
          );

          const item =
            href != null ? (
              <BaseLink
                data-aidos-tabbar-item=""
                href={href}
                onClick={onClick}
                aria-label={variant === "rail" ? label : undefined}
                aria-current={selected ? "page" : undefined}
                bare
                color={selected ? "primary" : "secondary"}
                padding={tabPadding}
                jss={tabJSS}
              >
                {content}
              </BaseLink>
            ) : (
              <BaseButton
                data-aidos-tabbar-item=""
                onClick={() => onClick?.()}
                aria-label={variant === "rail" ? label : undefined}
                aria-current={selected ? "page" : undefined}
                bare
                color={selected ? "primary" : "secondary"}
                padding={tabPadding}
                jss={tabJSS}
              >
                {content}
              </BaseButton>
            );
          return variant === "rail" ? (
            <Tooltip key={label} content={label} placement="right">
              {item}
            </Tooltip>
          ) : (
            <React.Fragment key={label}>{item}</React.Fragment>
          );
        })}
      </FlexLayout>
      {horizontal && <BaseView aria-hidden={true} jss={styles.safeArea} />}
    </BaseView>
  );
});
