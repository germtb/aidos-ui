import React, { type ReactNode } from "react";
import { BaseView, type BaseViewProps } from "./BaseView";
import { Row, type RowProps } from "./Row";
import { cssVar } from "./jss";

export interface ContextualActionsProps extends RowProps {
  fallback?: ReactNode;
}

export function ActionScope(props: BaseViewProps) {
  return <BaseView {...props} data-aidos-action-scope />;
}

// Hidden actions remain keyboard reachable and are always visible on touch devices.
export function ContextualActions({
  fallback,
  jss,
  ...props
}: ContextualActionsProps) {
  const actions = (
    <Row
      {...props}
      data-aidos-actions
      align="center"
      gap="xsmall"
      jss={[
        {
          flexShrink: 0,
          gridArea: fallback != null ? "1 / 1" : undefined,
          opacity: 0,
          pointerEvents: "none",
          transition: "opacity 120ms ease",
          ":focus-within": { opacity: 1, pointerEvents: "auto" },
          ":has([aria-expanded=true])": { opacity: 1, pointerEvents: "auto" },
          "@media (hover: none)": { opacity: 1, pointerEvents: "auto" },
          "@media (prefers-reduced-motion: reduce)": { transition: "none" },
        },
        jss,
      ]}
    />
  );

  if (fallback == null) return actions;

  return (
    <BaseView
      data-aidos-actions-slot
      jss={{
        display: "grid",
        alignItems: "center",
        justifyItems: "end",
        flexShrink: 0,
        "@media (hover: none)": {
          display: "inline-flex",
          gap: cssVar("--spacing-s"),
        },
      }}
    >
      <BaseView
        data-aidos-actions-fallback
        jss={{
          gridArea: "1 / 1",
          display: "inline-flex",
          alignItems: "center",
          transition: "opacity 120ms ease",
          "@media (prefers-reduced-motion: reduce)": { transition: "none" },
        }}
      >
        {fallback}
      </BaseView>
      {actions}
    </BaseView>
  );
}
