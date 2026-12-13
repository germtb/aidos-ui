import React from "react";
import {
  ActionContent,
  actionFrameJSS,
  type ActionContentProps,
} from "./actionContent";
import { BaseButton, type BaseButtonProps } from "./BaseButton";
import type { InteractableColor } from "./Interactable";

export interface ButtonProps
  extends
    Omit<BaseButtonProps, "border" | "padding" | "color">,
    ActionContentProps {
  children: React.ReactNode;
  color?: InteractableColor;
}

export const Button = React.forwardRef(function Button(
  {
    children,
    color = "secondary",
    bare,
    disabled,
    icon,
    iconPosition = "left",
    size = "medium",
    leading,
    trailing,
    rowProps,
    align = "center",
    gap = "medium",
    justify = "center",
    jss,
    ...otherProps
  }: ButtonProps,
  ref?: React.Ref<HTMLButtonElement>,
) {
  return (
    <BaseButton
      {...otherProps}
      bare={bare}
      ref={ref}
      color={color}
      disabled={disabled}
      padding="none"
      jss={[actionFrameJSS(size), jss]}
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
      >
        {children}
      </ActionContent>
    </BaseButton>
  );
});
