import React, { type ReactNode } from "react";
import { BaseListItem, type BaseListItemProps } from "./BaseListItem";
import {
  getGlyphColor,
  getInteractableListItemJSS,
  interactableListItemContentJSS,
  type InteractableColor,
} from "./Interactable";
import type { JSS, Padding } from "./jss";

const rowMinHeight = { xsmall: 26, small: 28, medium: 32, large: 40 } as const;

export interface ListActionBaseProps extends Omit<
  BaseListItemProps,
  "children" | "onClick" | "headlineColor" | "bodyColor"
> {
  color?: InteractableColor;
  headline: string;
  body?: string;
  disabled?: boolean;
  selected?: boolean;
  children?: void;
}

export interface ListPrimaryRenderProps {
  padding: Padding;
  disabled: boolean;
  animateInteraction: false;
  bare: true;
  color: InteractableColor;
  "data-list-primary": true;
  "aria-expanded"?: BaseListItemProps["aria-expanded"];
  "aria-controls"?: string;
  "aria-haspopup"?: BaseListItemProps["aria-haspopup"];
  "aria-label"?: string;
  "aria-keyshortcuts"?: string;
  jss: JSS;
}

export function ListActionItem({
  color = "secondary",
  disabled = false,
  size = "medium",
  padding = size === "large" ? "medium" : ["small", "medium"],
  jssPrimary,
  "aria-expanded": ariaExpanded,
  "aria-controls": ariaControls,
  "aria-haspopup": ariaHasPopup,
  "aria-label": ariaLabel,
  "aria-keyshortcuts": ariaKeyshortcuts,
  jss,
  gap,
  selected,
  renderPrimary,
  ...otherProps
}: ListActionBaseProps & {
  renderPrimary: (
    primaryProps: ListPrimaryRenderProps,
    content: ReactNode,
  ) => ReactNode;
}) {
  const glyphColor = getGlyphColor(color, disabled, true);
  const primaryProps: ListPrimaryRenderProps = {
    padding,
    disabled,
    animateInteraction: false,
    bare: true,
    color,
    "data-list-primary": true,
    "aria-expanded": ariaExpanded,
    "aria-controls": ariaControls,
    "aria-haspopup": ariaHasPopup,
    "aria-label": ariaLabel,
    "aria-keyshortcuts": ariaKeyshortcuts,
    jss: [
      interactableListItemContentJSS,
      { minHeight: rowMinHeight[size] },
      jssPrimary,
    ],
  };

  return (
    <BaseListItem
      size={size}
      disabled={disabled}
      padding="none"
      gap={gap}
      selected={selected}
      aria-selected={selected}
      {...otherProps}
      headlineColor={glyphColor}
      bodyColor={color === "secondary" ? "secondary" : glyphColor}
      jss={[
        getInteractableListItemJSS({
          selected,
          disabled,
          primarySelector: "[data-list-primary=true]",
        }),
        jss,
      ]}
    >
      {({ content }) => renderPrimary(primaryProps, content)}
    </BaseListItem>
  );
}
