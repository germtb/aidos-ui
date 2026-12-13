import React, { useId, type ReactNode } from "react";
import { Column } from "./Column";
import { Label, Text } from "./Text";
import type { JSS } from "./jss";

export interface FieldControlProps {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
}

export interface FieldProps {
  label: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  htmlFor?: string;
  children: ReactNode | ((control: FieldControlProps) => ReactNode);
  jss?: JSS;
}

export function Field({
  label,
  description,
  error,
  required,
  htmlFor,
  children,
  jss,
}: FieldProps) {
  const generatedId = useId();
  const controlId = htmlFor ?? generatedId;
  const descriptionId =
    description != null ? `${controlId}-description` : undefined;
  const errorId = error != null ? `${controlId}-error` : undefined;
  const describedBy =
    [errorId, descriptionId].filter(Boolean).join(" ") || undefined;
  const controlProps: FieldControlProps = {
    id: controlId,
    "aria-describedby": describedBy,
    "aria-invalid": error != null ? true : undefined,
  };

  let control: ReactNode;
  if (typeof children === "function") {
    control = children(controlProps);
  } else if (React.isValidElement<Record<string, unknown>>(children)) {
    const existing = children.props;
    const mergedDescribedBy =
      [existing["aria-describedby"], describedBy].filter(Boolean).join(" ") ||
      undefined;
    control = React.cloneElement(children, {
      id: existing.id ?? controlId,
      "aria-describedby": mergedDescribedBy,
      "aria-invalid": existing["aria-invalid"] ?? controlProps["aria-invalid"],
    });
  } else {
    control = children;
  }

  return (
    <Column gap="small" jss={[{ width: "100%", minWidth: 0 }, jss]}>
      <Label htmlFor={controlId} size="medium" jss={{ fontWeight: 500 }}>
        {label}
        {required && (
          <Text size="medium" color="negative" aria-hidden="true">
            {" "}
            *
          </Text>
        )}
      </Label>
      {control}
      {error != null && (
        <Text
          id={errorId}
          size="small"
          color="negative"
          role="alert"
          ellipsis={false}
        >
          {error}
        </Text>
      )}
      {description != null && (
        <Text
          id={descriptionId}
          size="small"
          color="secondary"
          ellipsis={false}
        >
          {description}
        </Text>
      )}
    </Column>
  );
}
