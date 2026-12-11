import { focusVisible } from "./focusVisible";
import React, { ReactNode } from "react";
import { BaseInput, BaseInputProps } from "./BaseInput";
import { Box } from "./Box";
import { Icon } from "./Icon";
import { IconType } from "./IconType";
import { Row } from "./Row";
import { JSS } from "./jss";
import {
  formatDatetimeInputValue,
  parseDatetimeInputValue,
} from "./dateInputValue";

export interface DatetimeInputProps extends BaseInputProps {
  onDateChange: (date: Date) => void;
  date: Date;
  icon?: IconType;
  addOn?: ReactNode;
  onChange?: undefined;
  jss?: JSS;
}

const styles = {
  root: {
    backgroundColor: "var(--primary-background)",
  },
  input: {
    padding: "var(--spacing-m)",
    flexGrow: 1,
    backgroundColor: "var(--primary-background)",
    color: "var(--primary-text)",
    [focusVisible]: {
      outline: "2px solid var(--outline)",
      outlineOffset: -2,
    },
    border: "none",
    fontSize: 20,
    lineHeight: 24 / 20,
    "::placeholder": {
      color: "var(--subtle-text);",
    },
    ":disabled": {
      color: "var(--subtle-text);",
    },
  },
};

export const DatetimeInput = React.forwardRef(function DatetimeInput(
  { date, onDateChange, jss, icon, addOn, ...inputProps }: DatetimeInputProps,
  ref?: React.Ref<HTMLInputElement>,
) {
  return (
    <Row jss={styles.root}>
      {icon && (
        <Box padding="medium">
          <Icon size="medium" color="secondary" icon={icon} />
        </Box>
      )}
      <BaseInput
        {...inputProps}
        type="datetime-local"
        ref={ref}
        value={formatDatetimeInputValue(date)}
        onChange={(e) => {
          if (e.target.value) {
            onDateChange(parseDatetimeInputValue(e.target.value));
          }
        }}
        jss={[styles.input, jss]}
      />
      {addOn}
    </Row>
  );
});
