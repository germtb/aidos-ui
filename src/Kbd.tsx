import React, { type ReactNode } from "react";
import { Row } from "./Row";
import { cssVar, toClassnames, type JSS } from "./jss";

export interface KbdProps extends React.HTMLAttributes<HTMLElement> {
  children?: ReactNode;
  keys?: string[];
  jss?: JSS;
  className?: undefined;
}

const capJSS: JSS = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minWidth: 20,
  height: 20,
  paddingInline: 5,
  borderRadius: 5,
  fontFamily: "inherit",
  fontSize: 11,
  fontWeight: 500,
  lineHeight: 1,
  color: cssVar("--secondary-text"),
  backgroundColor: cssVar("--secondary-background"),
  border: `1px solid ${cssVar("--divider")}`,
  boxShadow: `inset 0 -1px 0 ${cssVar("--divider")}`,
  userSelect: "none",
};

export function Kbd({ children, keys, jss, ...props }: KbdProps) {
  if (keys) {
    return (
      <Row
        tag="span"
        align="center"
        gap="xsmall"
        jss={{ display: "inline-flex" }}
      >
        {keys.map((key, index) => (
          <kbd key={`${key}-${index}`} className={toClassnames([capJSS, jss])}>
            {key}
          </kbd>
        ))}
      </Row>
    );
  }
  return (
    <kbd {...props} className={toClassnames([capJSS, jss])}>
      {children}
    </kbd>
  );
}
