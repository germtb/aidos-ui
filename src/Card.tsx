import React from "react";
import { FlexLayout, FlexLayoutProps } from "./FlexLayout";
import { JSS, Material, cssVar, getMaterial } from "./jss";

export type CardVariant = "default" | "tonal" | "floating" | "flat";

export interface CardProps extends FlexLayoutProps {
  variant?: CardVariant;
  material?: Material;
}

const topLight =
  "inset 0 1px 0 light-dark(rgb(255 255 255 / 70%), rgb(255 255 255 / 5%))";

const variantStyles: { [variant in CardVariant]: JSS } = {
  default: {
    backgroundColor: cssVar("--overlay-background"),
    border: `1px solid color-mix(in srgb, ${cssVar("--divider")} 75%, transparent)`,
    boxShadow: `${topLight}, ${cssVar("--shadow-sm")}`,
  },
  tonal: {
    backgroundColor: cssVar("--secondary-background"),
    border: `1px solid color-mix(in srgb, ${cssVar("--divider")} 70%, transparent)`,
  },
  floating: {
    backgroundColor: cssVar("--overlay-background"),
    borderRadius: cssVar("--border-radius-xl"),
    boxShadow: `${topLight}, ${cssVar("--shadow-lg")}`,
  },
  flat: {
    backgroundColor: cssVar("--overlay-background"),
    borderRadius: 0,
    boxShadow: "none",
  },
};

export const Card = React.forwardRef(function Card(
  {
    children,
    jss,
    padding = "xlarge",
    gap = "large",
    variant = "default",
    material,
    ...otherProps
  }: CardProps,
  ref?: React.Ref<HTMLDivElement>,
) {
  return (
    <FlexLayout
      {...otherProps}
      ref={ref}
      padding={padding}
      gap={gap}
      jss={[
        {
          borderRadius: cssVar("--border-radius-l"),
          cornerShape: "squircle",
        },
        variantStyles[variant],
        material && getMaterial(material),
        jss,
      ]}
    >
      {children}
    </FlexLayout>
  );
});
