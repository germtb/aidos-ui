import React from "react";
import { BaseView } from "./BaseView";
import { JSS, cssVar } from "./jss";

export interface DividerProps {
  orientation?: "horizontal" | "vertical";
  decorative?: boolean;
  jss?: JSS;
}

export const Divider = React.forwardRef(function Divider(
  { orientation = "horizontal", decorative = true, jss }: DividerProps,
  ref?: React.Ref<HTMLElement>,
) {
  const vertical = orientation === "vertical";
  return (
    <BaseView
      ref={ref}
      role={decorative ? undefined : "separator"}
      aria-orientation={decorative ? undefined : orientation}
      aria-hidden={decorative || undefined}
      jss={[
        {
          flexShrink: 0,
          backgroundColor: cssVar("--divider"),
          ...(vertical
            ? { width: 1, alignSelf: "stretch", minHeight: 16 }
            : { width: "100%", height: 1 }),
        },
        jss,
      ]}
    />
  );
});
