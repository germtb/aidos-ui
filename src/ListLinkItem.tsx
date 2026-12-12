import React from "react";

import { BaseListItem, BaseListItemProps } from "./BaseListItem";
import {
  InteractableColor,
  getGlyphColor,
  getInteractableListItemJSS,
  interactableListItemContentJSS,
} from "./Interactable";
import { BaseLink } from "./BaseLink";

export interface ListLinkItemProps extends Omit<
  BaseListItemProps,
  "children" | "onClick" | "headlineColor" | "bodyColor"
> {
  color?: InteractableColor;
  children?: void;
  onClick?: () => void;
  href: string;
  headline: string;
  body?: string;
  disabled?: boolean;
  selected?: boolean;
  target?: string;
}

export const ListLinkItem = React.forwardRef(function ListLinkItem(
  {
    onClick,
    href,
    disabled = false,
    size = "medium",
    padding = size === "medium" || size === "large"
      ? "medium"
      : ["small", "medium"],
    jssPrimary,
    "aria-expanded": ariaExpanded,
    "aria-controls": ariaControls,
    "aria-haspopup": ariaHasPopup,
    "aria-label": ariaLabel,
    "aria-keyshortcuts": ariaKeyshortcuts,
    jss,
    gap,
    selected,
    color = "secondary",
    target,
    ...otherProps
  }: ListLinkItemProps,
  ref?: React.Ref<HTMLAnchorElement>,
) {
  const glyphColor = getGlyphColor(color, disabled, true);

  return (
    <BaseListItem
      size={size}
      disabled={disabled}
      aria-selected={selected}
      padding="none"
      gap={gap}
      selected={selected}
      {...otherProps}
      headlineColor={glyphColor}
      bodyColor={glyphColor}
      jss={[
        getInteractableListItemJSS({
          selected,
          disabled,
          primarySelector: "[data-list-primary=true]",
        }),
        jss,
      ]}
    >
      {({ content }) => (
        <BaseLink
          target={target}
          padding={padding}
          aria-current={selected ? "page" : undefined}
          disabled={disabled}
          animateInteraction={false}
          bare={true}
          color={color}
          href={href}
          ref={ref}
          data-list-primary={true}
          aria-expanded={ariaExpanded}
          aria-controls={ariaControls}
          aria-haspopup={ariaHasPopup}
          aria-label={ariaLabel}
          aria-keyshortcuts={ariaKeyshortcuts}
          jss={[
            interactableListItemContentJSS,
            {
              minHeight: { xsmall: 28, small: 32, medium: 36, large: 44 }[size],
            },
            jssPrimary,
          ]}
          onClick={onClick}
        >
          {content}
        </BaseLink>
      )}
    </BaseListItem>
  );
});
