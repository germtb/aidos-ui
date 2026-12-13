import React, { useId, useState } from "react";
import { BaseList } from "./BaseList";
import { BaseView } from "./BaseView";
import { Disclosure } from "./Disclosure";
import { ListButtonItem } from "./ListButtonItem";
import { JSS, type Styles } from "./jss";

export function Sublist({
  children,
  label,
  labelBold,
  defaultExpanded = true,
  expanded: controlledExpanded,
  onExpandedChange,
  jss,
}: {
  children: React.ReactNode;
  label: string;
  labelBold?: boolean;
  defaultExpanded?: boolean;
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  jss?: JSS;
}) {
  const [localExpanded, setExpanded] = useState(defaultExpanded);
  const expanded = controlledExpanded ?? localExpanded;
  const id = useId();
  return (
    <BaseView tag="li" role="presentation" jss={{ listStyle: "none" }}>
      <BaseList role="presentation">
        <ListButtonItem
          headline={label}
          headlineBold={labelBold}
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => {
            if (controlledExpanded === undefined) setExpanded(!expanded);
            onExpandedChange?.(!expanded);
          }}
          jss={jss}
          icon="chevron-right"
          iconPosition="end"
          iconJss={{
            transition: "transform 180ms ease",
            transform: expanded ? "rotateZ(90deg)" : "none",
            "@media (prefers-reduced-motion: reduce)": { transition: "none" },
          }}
          color="secondary"
        />
        <Disclosure id={id} tag="li" role="rowgroup" expanded={expanded}>
          <BaseList
            role="presentation"
            jss={
              {
                gap: "var(--aidos-list-gap, 0px)",
                paddingTop: "var(--aidos-list-gap, 0px)",
                "--aidos-list-indent": "8px",
              } as Styles
            }
          >
            {children}
          </BaseList>
        </Disclosure>
      </BaseList>
    </BaseView>
  );
}
