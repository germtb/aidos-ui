import React, { ReactNode } from "react";

import { glass } from "./glass";
import { Row, RowProps } from "./Row";
import { TextPairing } from "./TextPairing";
import { Gap, Size, TextColor } from "./jss";

export interface ToolbarProps extends RowProps {
  variant?: "default" | "pane" | "floating";
  headline?: ReactNode;
  body?: ReactNode;
  leading?: ReactNode;
  actions?: ReactNode;
  actionsGap?: Gap;
  headlineColor?: TextColor;
  headlineSize?: Size;
  headlineBold?: boolean;
  bodyColor?: TextColor;
  bodySize?: Size;
  bodyEllipsis?: boolean;
}

export const Toolbar = React.forwardRef(function Toolbar(
  {
    variant = "default",
    headline,
    body,
    leading,
    actions,
    actionsGap = variant === "floating" ? "small" : "medium",
    headlineColor,
    headlineSize = variant === "default" ? "xlarge" : "medium",
    headlineBold = variant === "default",
    bodyColor,
    bodySize,
    bodyEllipsis = false,
    gap = variant === "floating" ? "small" : "large",
    align = "center",
    justify = "space-between",
    padding,
    children,
    jss,
    ...otherProps
  }: ToolbarProps,
  ref?: React.Ref<HTMLElement>,
) {
  if (variant === "floating") {
    const hasContent =
      children != null || headline != null || body != null || leading != null;
    return (
      <Row
        ref={ref}
        align={align}
        justify={hasContent ? "stretch" : "flex-end"}
        {...otherProps}
        jss={[
          {
            height: 56,
            paddingInline: 12,
            flexShrink: 0,
            minWidth: 0,
            pointerEvents: "none",
          },
          jss,
        ]}
      >
        <Row
          align="center"
          grow={hasContent}
          gap={gap}
          jss={[
            glass("thick"),
            {
              minWidth: 0,
              height: 40,
              borderRadius: 12,
              paddingInlineStart: hasContent
                ? "calc(5px + var(--aidos-header-leading-inset, 0px))"
                : 5,
              paddingInlineEnd: 5,
              pointerEvents: "auto",
              transition:
                "padding-inline-start 180ms cubic-bezier(0.2, 0, 0, 1)",
              "@media (prefers-reduced-motion: reduce)": { transition: "none" },
            },
          ]}
        >
          {children != null && (
            <Row align="center" jss={{ flex: "1 1 0", minWidth: 0 }}>
              {children}
            </Row>
          )}
          {(headline != null || body != null || leading != null) && (
            <TextPairing
              headline={headline}
              body={body}
              addOn={leading}
              headlineColor={headlineColor}
              headlineSize={headlineSize}
              headlineBold={headlineBold}
              bodyColor={bodyColor}
              bodySize={bodySize}
              bodyEllipsis={bodyEllipsis}
              grow
              shrink
            />
          )}
          {actions != null && (
            <Row align="center" gap={actionsGap} jss={{ flexShrink: 0 }}>
              {actions}
            </Row>
          )}
        </Row>
      </Row>
    );
  }

  return (
    <Row
      ref={ref}
      gap={gap}
      align={align}
      justify={justify}
      padding={padding}
      {...otherProps}
      jss={[
        variant === "pane" && {
          height: 48,
          flexShrink: 0,
          minWidth: 0,
          backgroundColor: "var(--overlay-background)",
        },
        variant === "pane" &&
          padding === undefined && {
            paddingInlineStart:
              "calc(20px + var(--aidos-header-leading-inset, 0px))",
            paddingInlineEnd: 12,
          },
        jss,
      ]}
    >
      {children}
      {(headline != null || body != null || leading != null) && (
        <TextPairing
          headline={headline}
          body={body}
          addOn={leading}
          headlineColor={headlineColor}
          headlineSize={headlineSize}
          headlineBold={headlineBold}
          bodyColor={bodyColor}
          bodySize={bodySize}
          bodyEllipsis={bodyEllipsis}
          grow
          shrink
        />
      )}
      {actions != null && (
        <Row align="center" gap={actionsGap} jss={{ flexShrink: 0 }}>
          {actions}
        </Row>
      )}
    </Row>
  );
});

Toolbar.displayName = "Toolbar";
