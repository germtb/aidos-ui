import React from "react";
import { BaseInput, BaseInputProps } from "./BaseInput";
import { Row } from "./Row";
import { Gap, JSS, Padding } from "./jss";

export interface RangeInputProps extends BaseInputProps {
  onValueChange: (value: number) => void;
  value: number;
  jssRoot?: JSS;
  onChange?: undefined;
  padding?: Padding;
  gap?: Gap;
  addOn?: React.JSX.Element;
  addOnPosition?: "start" | "end";
}

export const RangeInput = React.forwardRef(function RangeInput(
  {
    value,
    onValueChange,
    jssRoot,
    jss,
    gap = "medium",
    padding = "none",
    min = 0,
    max = 100,
    step = 1,
    label,
    addOn,
    addOnPosition = "start",
    style,
    ...inputProps
  }: RangeInputProps,
  ref?: React.Ref<HTMLInputElement>,
) {
  const minVal = Number(min);
  const maxVal = Number(max);
  const ratio =
    maxVal > minVal
      ? Math.max(0, Math.min(1, (value - minVal) / (maxVal - minVal)))
      : 0;

  return (
    <Row gap={gap} padding={padding} align="center" jss={jssRoot}>
      {addOnPosition === "start" && addOn}
      <BaseInput
        {...inputProps}
        data-aidos-range=""
        label={label}
        min={min}
        max={max}
        step={step}
        type="range"
        ref={ref}
        value={value}
        style={
          {
            "--aidos-range-ratio": String(ratio),
            ...style,
          } as React.CSSProperties
        }
        onChange={(e) => {
          onValueChange(parseFloat(e.target.value));
        }}
        jss={[
          {
            flex: "1 1 auto",
            width: 0,
            minWidth: 64,
            margin: 0,
            padding: 0,
          },
          jss,
        ]}
      />
      {addOnPosition === "end" && addOn}
    </Row>
  );
});
