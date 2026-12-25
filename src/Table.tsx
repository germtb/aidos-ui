import React from "react";

import { Card, type CardProps } from "./Card";
import { JSS, cssVar, toClassnames } from "./jss";

export interface TableProps
  extends
    Omit<React.TableHTMLAttributes<HTMLTableElement>, "className">,
    Pick<CardProps, "variant" | "material" | "padding" | "gap"> {
  fixed?: boolean;
  jss?: JSS;
  jssTable?: JSS;
  className?: undefined;
}

const styles: { [key: string]: JSS } = {
  root: {
    outline: "none",
    overflowX: "auto",
    overflowY: "hidden",
    " th": {
      padding: "11px 14px",
      color: cssVar("--secondary-text"),
      fontSize: 12,
      fontWeight: 600,
      letterSpacing: "0.015em",
      lineHeight: 1.4,
      textAlign: "start",
      borderBottom: `1px solid ${cssVar("--divider")}`,
    },
    " td": {
      padding: "12px 14px",
      color: cssVar("--primary-text"),
      lineHeight: 1.5,
    },
    " :is(th, td):first-child": {
      paddingInlineStart: 16,
    },
    " :is(th, td):last-child": {
      paddingInlineEnd: 16,
    },
    " td code": {
      fontFamily: cssVar("--font-mono"),
      fontSize: "0.875em",
      padding: "2px 5px",
      borderRadius: cssVar("--border-radius-s"),
      backgroundColor: "color-mix(in srgb, var(--primary-text) 5.5%, transparent)",
      color: cssVar("--primary-text"),
      whiteSpace: "nowrap",
    },
    " tbody tr": {
      transition: `background-color ${cssVar("--transition-fast")}`,
    },
    " tbody tr:hover": {
      backgroundColor:
        "color-mix(in srgb, var(--primary-text) 3.5%, transparent)",
    },
    " tbody tr:not(:last-child) td": {
      borderBottom:
        "1px solid color-mix(in srgb, var(--divider) 55%, transparent)",
    },
  },
  table: {
    width: "100%",
    minWidth: 560,
    borderCollapse: "separate",
    borderSpacing: 0,
    fontSize: 14,
    fontVariantNumeric: "tabular-nums",
  },
};

export function Table({
  children,
  fixed = false,
  jss,
  jssTable,
  variant = "default",
  material,
  padding = "none",
  gap = "none",
  ...tableProps
}: TableProps) {
  return (
    <Card
      tabIndex={-1}
      variant={variant}
      material={material}
      padding={padding}
      gap={gap}
      jss={[styles.root, jss]}
    >
      <table
        {...tableProps}
        className={toClassnames([
          styles.table,
          fixed && { tableLayout: "fixed" },
          jssTable,
        ])}
      >
        {children}
      </table>
    </Card>
  );
}
