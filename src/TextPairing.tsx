import React, { ReactNode } from "react";

import { Text } from "./Text";
import { Row } from "./Row";
import { BaseView } from "./BaseView";
import { Column } from "./Column";
import {
  TextColor,
  Size,
  Position,
  Gap,
  Padding,
  Align,
  cssVar,
  JSS,
} from "./jss";

export interface TextPairingProps {
  headline: ReactNode;
  body?: ReactNode;
  headlineColor?: TextColor;
  headlineSize?: Size;
  headlineAddOn?: ReactNode;
  bodyColor?: TextColor;
  bodySize?: Size;
  bodyEllipsis?: boolean;
  addOn?: ReactNode;
  addOnPosition?: Position;
  gap?: Gap;
  padding?: Padding;
  align?: Align;
  grow?: boolean;
  shrink?: boolean;
  headlineBold?: boolean;
  jss?: JSS;
}

export function TextPairing({
  headline,
  body,
  headlineColor = "primary",
  headlineSize = "medium",
  headlineAddOn,
  bodyColor = "secondary",
  bodySize = "medium",
  bodyEllipsis = false,
  addOn,
  addOnPosition = "start",
  gap = body ? "large" : "medium",
  align = "stretch",
  grow,
  shrink,
  headlineBold,
  padding,
  jss,
}: TextPairingProps) {
  const textElement = (
    <Column
      grow={grow}
      shrink={shrink}
      padding={addOn ? undefined : padding}
      align={align}
      jss={[
        {
          overflow: "hidden",
        },
        jss,
      ]}
    >
      <Row
        align="center"
        justify={align === "center" ? "center" : undefined}
        gap="small"
        jss={{
          textAlign: align === "center" ? "center" : "start",
          minWidth: 0,
        }}
      >
        <Text bold={headlineBold} color={headlineColor} size={headlineSize}>
          {headline}
        </Text>
        {headlineAddOn && (
          <BaseView
            jss={{
              display: "inline-flex",
              alignItems: "center",
              flexShrink: 0,
            }}
          >
            {headlineAddOn}
          </BaseView>
        )}
      </Row>
      {body && (
        <Row
          align="center"
          justify={align === "center" ? "center" : undefined}
          jss={{
            marginTop: cssVar("--spacing-xs"),
            textAlign: align === "center" ? "center" : "start",
          }}
        >
          <Text ellipsis={bodyEllipsis} color={bodyColor} size={bodySize}>
            {body}
          </Text>
        </Row>
      )}
    </Column>
  );

  if (addOn) {
    return (
      <Row
        grow={grow}
        shrink={shrink}
        gap={gap}
        align="center"
        padding={padding}
        jss={{
          overflow: "hidden",
        }}
      >
        {addOnPosition === "start" && addOn}
        {textElement}
        {addOnPosition === "end" && addOn}
      </Row>
    );
  }

  return textElement;
}
