import { Button } from "./Button";
import { Column } from "./Column";
import type { ControlSize } from "./controlSize";
import { focusVisible } from "./focusVisible";
import { getInteractableListItemJSS } from "./Interactable";
import { cssVar, JSS } from "./jss";
import { PopoverTrigger } from "./Popover";
import { useNavigation } from "./useNavigation";

export type SelectValue = string | number;

export type SelectOption<Value extends SelectValue> = {
  value: Value;
  label: string;
};

export interface SelectProps<Value extends SelectValue> {
  label: string;
  options: ReadonlyArray<SelectOption<Value>>;
  value: Value;
  onValueChange: (value: NoInfer<Value>) => void;
  size?: ControlSize;
  material?: "glass";
  invalid?: boolean;
  disabled?: boolean;
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
  jss?: JSS;
  jssButton?: JSS;
}

export function Select<Value extends SelectValue>({
  label,
  options,
  value,
  onValueChange,
  size = "medium",
  material,
  invalid,
  disabled = false,
  id,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  jss,
  jssButton,
}: SelectProps<Value>) {
  const isInvalid = Boolean(invalid ?? ariaInvalid);
  const selectedOption = options.find((option) => option.value === value);
  const selectedIndex = options.findIndex((option) => option.value === value);
  const optionsRef = useNavigation({
    autofocus: true,
    initialIndex: selectedIndex,
  });

  return (
    <PopoverTrigger
      aria-label={label}
      jss={[{ minWidth: 220 }, jss]}
      content={({ close }) => (
        <Column
          ref={optionsRef}
          role="listbox"
          aria-label={label}
          jss={{ width: "100%" }}
        >
          {options.map((option) => {
            const selected = option.value === value;

            return (
              <Button
                key={option.value}
                bare
                size={size}
                color="secondary"
                role="option"
                aria-selected={selected}
                icon={selected ? "check" : undefined}
                iconPosition="right"
                justify={selected ? "space-between" : "flex-start"}
                jss={[
                  getInteractableListItemJSS({ selected }),
                  { width: "100%", fontWeight: selected ? 500 : 400 },
                ]}
                onClick={() => {
                  onValueChange(option.value);
                  close();
                }}
              >
                {option.label}
              </Button>
            );
          })}
        </Column>
      )}
    >
      {({ toggle, expanded }) => (
        <Button
          id={id}
          size={size}
          material={material}
          color="secondary"
          disabled={disabled}
          aria-label={label}
          aria-describedby={ariaDescribedBy}
          aria-invalid={isInvalid || undefined}
          aria-haspopup="listbox"
          aria-expanded={expanded}
          icon="chevron-down"
          iconPosition="right"
          justify="space-between"
          jss={[
            {
              width: "100%",
              fontWeight: 400,
              borderRadius: cssVar("--border-radius-m"),
              ...(material !== "glass" && {
                border: `1px solid ${isInvalid ? cssVar("--negative-text") : cssVar("--divider")}`,
                backgroundColor: disabled
                  ? cssVar("--secondary-background")
                  : cssVar("--overlay-background"),
                ":hover:not([aria-disabled=true])": {
                  borderColor: isInvalid
                    ? cssVar("--negative-text")
                    : cssVar("--strong-divider"),
                  backgroundColor: cssVar("--overlay-background"),
                },
              }),
              [focusVisible]: {
                borderColor: isInvalid
                  ? cssVar("--negative-text")
                  : cssVar("--highlight"),
                outline: `2px solid ${isInvalid ? "color-mix(in srgb, var(--negative-text) 50%, transparent)" : cssVar("--outline")}`,
                outlineOffset: 1,
              },
            },
            jssButton,
          ]}
          onClick={() => toggle()}
        >
          {selectedOption?.label ?? "Select"}
        </Button>
      )}
    </PopoverTrigger>
  );
}
