import React, { type ReactNode } from "react";
import { controlSizes, type ControlSize } from "./controlSize";
import { type FlexLayoutProps } from "./FlexLayout";
import { Icon } from "./Icon";
import { type IconType } from "./IconType";
import { Row } from "./Row";
import { Text } from "./Text";
import { type Align, cssVar, type Gap, type JSS, type Justify } from "./jss";

export interface ActionContentProps {
  children?: ReactNode;
  size?: ControlSize;
  leading?: ReactNode;
  trailing?: ReactNode;
  icon?: IconType;
  iconPosition?: "left" | "right";
  rowProps?: FlexLayoutProps;
  align?: Align;
  gap?: Gap;
  justify?: Justify;
}

export function actionFrameJSS(size: ControlSize): JSS {
  const metrics = controlSizes[size];
  return {
    height: metrics.height,
    minWidth: 0,
    maxWidth: "100%",
    padding: `0 ${metrics.padding}px`,
    borderRadius: cssVar("--border-radius-m"),
    justifyContent: "center",
    fontWeight: 600,
    userSelect: "none",
  };
}

export function iconControlJSS(size: ControlSize): JSS {
  const metrics = controlSizes[size];
  return {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: metrics.height,
    width: metrics.height,
    minWidth: metrics.height,
    flexShrink: 0,
    padding: 0,
    borderRadius: metrics.height / 2,
  };
}

export function ActionContent({
  children,
  size = "medium",
  leading,
  trailing,
  icon,
  iconPosition = "left",
  rowProps,
  align = "center",
  gap = "medium",
  justify = "center",
  inline,
}: ActionContentProps & { inline?: boolean }) {
  const metrics = controlSizes[size];
  const glyph = icon ? (
    <Icon
      icon={icon}
      size="medium"
      jss={{ width: metrics.icon, height: metrics.icon, flexShrink: 0 }}
      color="inherit"
    />
  ) : null;
  return (
    <Row
      {...rowProps}
      direction="row"
      grow={true}
      align={align}
      gap={gap}
      justify={justify}
      jss={[
        {
          minWidth: 0,
          ...(inline !== undefined && {
            display: inline ? "inline-flex" : "flex",
          }),
        },
        rowProps?.jss,
      ]}
    >
      {leading}
      {iconPosition === "left" && glyph}
      <Text
        size={metrics.text}
        color="inherit"
        jss={{
          minWidth: 0,
          fontWeight: "inherit",
          letterSpacing: "-0.01em",
        }}
      >
        {children}
      </Text>
      {iconPosition === "right" && glyph}
      {trailing}
    </Row>
  );
}
