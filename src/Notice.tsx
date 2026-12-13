import React, { type ReactNode } from "react";
import { Column } from "./Column";
import { Icon } from "./Icon";
import { IconButton } from "./IconButton";
import type { IconType } from "./IconType";
import { Row, type RowProps } from "./Row";
import { Text } from "./Text";
import { cssVar } from "./jss";
import { toneAccent, toneIcon, toneTextColor, type Tone } from "./tone";

export type { Tone };

export interface NoticeProps extends Omit<RowProps, "title"> {
  tone?: Tone;
  title?: ReactNode;
  icon?: IconType | false;
  action?: ReactNode;
  onDismiss?: () => void;
  dismissLabel?: string;
}

export const Notice = React.forwardRef(function Notice(
  {
    tone = "neutral",
    title,
    children,
    icon,
    action,
    onDismiss,
    dismissLabel = "Dismiss",
    role = tone === "negative" || tone === "warning" ? "alert" : "status",
    jss,
    ...props
  }: NoticeProps,
  ref?: React.Ref<HTMLElement>,
) {
  const accent = toneAccent[tone];
  const resolvedIcon = icon === false ? undefined : (icon ?? toneIcon[tone]);
  const multiline = Boolean(title && children);

  return (
    <Row
      ref={ref}
      role={role}
      align={multiline ? "flex-start" : "center"}
      gap="medium"
      {...props}
      jss={[
        {
          minWidth: 0,
          padding: "10px 12px",
          borderRadius: cssVar("--border-radius-l"),
          backgroundColor: accent
            ? `color-mix(in srgb, ${accent} 8%, ${cssVar("--overlay-background")})`
            : cssVar("--secondary-background"),
          border: `1px solid ${
            accent
              ? `color-mix(in srgb, ${accent} 24%, ${cssVar("--divider")})`
              : cssVar("--divider")
          }`,
        },
        jss,
      ]}
    >
      {resolvedIcon && (
        <Icon
          icon={resolvedIcon}
          size="medium"
          color={toneTextColor[tone]}
          jss={{
            width: 16,
            height: 16,
            flexShrink: 0,
            marginTop: multiline ? 2 : 0,
          }}
        />
      )}
      <Column grow gap="xsmall" jss={{ minWidth: 0 }}>
        {title != null && (
          <Text size="medium" bold ellipsis={false}>
            {title}
          </Text>
        )}
        {children != null && (
          <Text
            size="small"
            color={title != null ? "secondary" : "primary"}
            ellipsis={false}
          >
            {children}
          </Text>
        )}
      </Column>
      {action != null && <Row shrink={false}>{action}</Row>}
      {onDismiss && (
        <IconButton
          bare
          size="xsmall"
          icon="x"
          aria-label={dismissLabel}
          onClick={onDismiss}
          jss={multiline ? { marginTop: -2 } : undefined}
        />
      )}
    </Row>
  );
});
