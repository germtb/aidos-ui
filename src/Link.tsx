import React from "react";
import {
  ActionContent,
  actionFrameJSS,
  type ActionContentProps,
} from "./actionContent";
import { BaseLink, type BaseLinkProps } from "./BaseLink";
import { getCSSColor, type InteractableColor } from "./Interactable";

export interface LinkProps
  extends
    Omit<BaseLinkProps, "border" | "padding" | "color">,
    ActionContentProps {
  color?: InteractableColor;
  underline?: boolean;
  inline?: boolean;
}

export const Link = React.forwardRef(function Link(
  {
    children,
    color = "secondary",
    bare,
    disabled,
    icon,
    underline,
    iconPosition = "left",
    size = "medium",
    leading,
    trailing,
    rowProps,
    align = "center",
    gap = "medium",
    justify = "center",
    jss,
    inline = true,
    ...otherProps
  }: LinkProps,
  ref?: React.Ref<HTMLAnchorElement>,
) {
  return (
    <BaseLink
      {...otherProps}
      bare={bare}
      ref={ref}
      color={color}
      disabled={disabled}
      padding="none"
      jss={[
        actionFrameJSS(size),
        {
          display: inline ? "inline-flex" : "flex",
          textDecoration: "none",
        },
        underline && {
          textDecorationLine: "underline",
          textDecorationThickness: "2px",
          textUnderlineOffset: "2px",
          textDecorationColor: getCSSColor(color, disabled, bare),
        },
        jss,
      ]}
    >
      <ActionContent
        size={size}
        leading={leading}
        trailing={trailing}
        icon={icon}
        iconPosition={iconPosition}
        rowProps={rowProps}
        align={align}
        gap={gap}
        justify={justify}
        inline={inline}
      >
        {children}
      </ActionContent>
    </BaseLink>
  );
});
