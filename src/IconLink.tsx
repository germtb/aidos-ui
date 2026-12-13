import React from "react";
import { iconControlJSS } from "./actionContent";
import { BaseLink, type BaseLinkProps } from "./BaseLink";
import { controlSizes, type ControlSize } from "./controlSize";
import { Icon } from "./Icon";
import { type IconType } from "./IconType";
import { getGlyphColor, type InteractableColor } from "./Interactable";

export interface IconLinkProps extends Omit<
  BaseLinkProps,
  "border" | "padding" | "color"
> {
  icon: IconType;
  color?: InteractableColor;
  size?: ControlSize;
}

export const IconLink = React.forwardRef(function IconLink(
  {
    icon,
    color = "secondary",
    bare,
    disabled,
    size = "medium",
    jss,
    ...otherProps
  }: IconLinkProps,
  ref?: React.Ref<HTMLAnchorElement>,
) {
  const metrics = controlSizes[size];
  return (
    <BaseLink
      {...otherProps}
      bare={bare}
      color={color}
      ref={ref}
      disabled={disabled}
      jss={[iconControlJSS(size), { textDecoration: "none" }, jss]}
    >
      <Icon
        size="medium"
        jss={{ width: metrics.icon, height: metrics.icon }}
        icon={icon}
        color={getGlyphColor(color, disabled, bare)}
      />
    </BaseLink>
  );
});
