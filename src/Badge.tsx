import React, { type ReactNode } from "react";

import { BaseView } from "./BaseView";
import { Icon } from "./Icon";
import { IconButton } from "./IconButton";
import type { IconType } from "./IconType";
import { Row, type RowProps } from "./Row";
import { Text } from "./Text";
import { Color, JSS, Size, cssVar, getBackground } from "./jss";
import { toneAccent, toneTextColor, type Tone } from "./tone";

const dotSizes: { [size in Size]: number } = {
  xsmall: 4,
  small: 6,
  medium: 8,
  large: 12,
  xlarge: 16,
  xxlarge: 20,
  xxxlarge: 24,
};

export interface BadgeProps extends Omit<RowProps, "children"> {
  children?: ReactNode;
  size?: Size;
  color?: Color;
  tone?: Tone;
  icon?: IconType;
  onRemove?: () => void;
  removeLabel?: string;
  jss?: JSS;
}

export const Badge = React.forwardRef(function Badge(
  {
    children,
    size = "medium",
    color = "highlight",
    tone = "neutral",
    icon,
    onRemove,
    removeLabel = "Remove",
    jss,
    ...props
  }: BadgeProps,
  ref?: React.Ref<HTMLElement>,
) {
  if (children == null && !icon && !onRemove) {
    const dot = dotSizes[size];
    return (
      <BaseView
        ref={ref}
        tag="span"
        {...props}
        jss={[
          {
            display: "inline-block",
            verticalAlign: "middle",
            flexShrink: 0,
            width: dot,
            height: dot,
            borderRadius: dot / 2,
          },
          getBackground(color),
          jss,
        ]}
      />
    );
  }

  const accent = toneAccent[tone];
  const textColor = toneTextColor[tone];
  const compact = size === "xsmall" || size === "small";
  return (
    <Row
      ref={ref}
      tag="span"
      align="center"
      gap="xsmall"
      {...props}
      jss={[
        {
          display: "inline-flex",
          height: compact ? 20 : 24,
          paddingInline: compact ? 6 : 8,
          paddingInlineEnd: onRemove ? 3 : undefined,
          borderRadius: 999,
          flexShrink: 0,
          backgroundColor: accent
            ? `color-mix(in srgb, ${accent} 12%, transparent)`
            : cssVar("--hovered-background"),
          border: `1px solid ${
            accent
              ? `color-mix(in srgb, ${accent} 24%, transparent)`
              : cssVar("--divider")
          }`,
        },
        jss,
      ]}
    >
      {icon && <Icon icon={icon} size="small" color={textColor} />}
      {children != null && (
        <Text size="small" color={textColor} bold={!compact}>
          {children}
        </Text>
      )}
      {onRemove && (
        <IconButton
          bare
          size="xsmall"
          icon="x"
          aria-label={removeLabel}
          onClick={onRemove}
          jss={{ width: 16, height: 16, minWidth: 16 }}
        />
      )}
    </Row>
  );
});
