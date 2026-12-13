import React from "react";
import { iconControlJSS } from "./actionContent";
import { BaseButton, type BaseButtonProps } from "./BaseButton";
import { controlSizes, type ControlSize } from "./controlSize";
import { Icon } from "./Icon";
import { type IconType } from "./IconType";
import type { InteractableColor } from "./Interactable";

export interface IconButtonProps extends Omit<
  BaseButtonProps,
  "border" | "padding" | "color"
> {
  icon: IconType;
  color?: InteractableColor;
  size?: ControlSize;
}

export const IconButton = React.forwardRef(function IconButton(
  {
    icon,
    color = "secondary",
    bare,
    disabled,
    size = "medium",
    jss,
    ...buttonProps
  }: IconButtonProps,
  ref?: React.Ref<HTMLButtonElement>,
) {
  const metrics = controlSizes[size];
  return (
    <BaseButton
      {...buttonProps}
      bare={bare}
      color={color}
      ref={ref}
      disabled={disabled}
      jss={[iconControlJSS(size), jss]}
    >
      <Icon
        size="medium"
        jss={{ width: metrics.icon, height: metrics.icon }}
        icon={icon}
        color="inherit"
      />
    </BaseButton>
  );
});
