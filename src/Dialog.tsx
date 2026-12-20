import React, {
  createContext,
  useCallback,
  useContext,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { BaseView } from "./BaseView";
import { focusQuietly } from "./focusVisible";
import { Text } from "./Text";
import { Column } from "./Column";
import { Row } from "./Row";
import { IconButton } from "./IconButton";
import { toClassnames, type JSS } from "./jss";
import { useRefEffect } from "./useRefEffect";
import { useScrollFade } from "./useScrollFade";

const DialogTitleContext = createContext<string>(undefined);

export interface ModalProps {
  open: boolean;
  label?: string;
  children: ReactNode;
  onClose: () => void;
  onAfterClose?: () => void;
  closeOnOutsideClick?: boolean;
  initialFocus?: React.RefObject<HTMLElement | null>;
  jss?: JSS;
}

export function Modal({ open, ...props }: ModalProps) {
  return open ? <ModalSurface {...props} /> : null;
}

function ModalSurface({
  label,
  children,
  onClose,
  onAfterClose,
  closeOnOutsideClick = true,
  initialFocus,
  jss,
}: Omit<ModalProps, "open">) {
  const titleId = useId();
  const afterClose = useRef(onAfterClose);
  afterClose.current = onAfterClose;
  const initial = useRef(initialFocus);
  initial.current = initialFocus;
  const previous = useRef<Element>(null);
  const mount = useRefEffect(
    useCallback((element: HTMLDialogElement) => {
      if (!element.open) previous.current = document.activeElement;
      element.showModal();
      initial.current?.current?.focus({ preventScroll: true });
      return () => {
        queueMicrotask(() => {
          // Ref replay must not complete a dialog that remains mounted.
          if (element.isConnected && element.open) return;
          // Restore the editor only after removing the dialog's focused input.
          element.close();
          if (
            previous.current instanceof HTMLElement &&
            previous.current.isConnected &&
            (document.activeElement === document.body ||
              element.contains(document.activeElement))
          )
            focusQuietly(previous.current);
          afterClose.current?.();
        });
      };
    }, []),
  );
  return (
    <dialog
      ref={mount}
      aria-label={label}
      aria-labelledby={label ? undefined : titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={(event) => {
        if (!event.currentTarget.open) onClose();
      }}
      onClick={(event) => {
        if (!closeOnOutsideClick || event.target !== event.currentTarget)
          return;
        const box = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < box.left ||
          event.clientX > box.right ||
          event.clientY < box.top ||
          event.clientY > box.bottom
        )
          onClose();
      }}
      className={toClassnames([
        {
          padding: 0,
          border:
            "1px solid color-mix(in srgb, var(--divider) 80%, transparent)",
          borderRadius: 16,
          cornerShape: "squircle",
          background: "var(--overlay-background)",
          color: "var(--primary-text)",
          maxWidth: "calc(100vw - 32px)",
          maxHeight: "calc(100dvh - 32px)",
          boxShadow:
            "inset 0 1px 0 light-dark(rgb(255 255 255 / 70%), rgb(255 255 255 / 6%)), 0 24px 60px rgb(0 0 0 / 26%), 0 4px 14px rgb(0 0 0 / 10%)",
          overflow: "hidden",
          animation: "dialogFadeIn 180ms cubic-bezier(0.2, 0, 0, 1)",
          "::backdrop": {
            background: "rgb(0 0 0 / 32%)",
            backdropFilter: "blur(4px)",
            animation: "backdropFadeIn 180ms ease",
          },
        },
        jss,
      ])}
    >
      <DialogTitleContext.Provider value={titleId}>
        {children}
      </DialogTitleContext.Provider>
    </dialog>
  );
}

const dialogWidths = {
  small: 380,
  medium: 460,
  large: 580,
} as const;

export type DialogSize = keyof typeof dialogWidths;

export function Dialog({
  label,
  description,
  size = "medium",
  children,
  close,
  header,
  footer,
}: {
  label: string;
  description?: ReactNode;
  size?: DialogSize;
  children: ReactNode;
  close: () => void;
  header?: ReactNode;
  footer?: ReactNode;
}) {
  const titleId = useContext(DialogTitleContext);
  const bodyRef = useScrollFade<HTMLElement>({ axis: "vertical" });
  return (
    <Column
      gap="none"
      jss={{
        width: `min(${dialogWidths[size]}px, calc(100vw - 34px))`,
        maxHeight: "calc(100dvh - 34px)",
      }}
    >
      {header === undefined ? (
        <Row
          align="flex-start"
          justify="space-between"
          gap="medium"
          jss={{
            flexShrink: 0,
            padding: "16px 12px 6px 16px",
          }}
        >
          <Column gap="xsmall" grow jss={{ paddingTop: 2 }}>
            <Text id={titleId} type="h2" size="large" bold>
              {label}
            </Text>
            {description != null && (
              <Text size="small" color="secondary" ellipsis={false}>
                {description}
              </Text>
            )}
          </Column>
          <IconButton
            aria-label="Close dialog"
            bare
            size="small"
            icon="x"
            onClick={close}
          />
        </Row>
      ) : (
        header
      )}
      <BaseView ref={bodyRef} jss={{ minHeight: 0, overflowY: "auto" }}>
        {children}
      </BaseView>
      {footer && (
        <Row
          gap="small"
          justify="flex-end"
          jss={{
            flexShrink: 0,
            padding: "6px 16px 16px",
          }}
        >
          {footer}
        </Row>
      )}
    </Column>
  );
}

const DialogContext = createContext<{
  setDialog: React.Dispatch<React.SetStateAction<ReactNode>>;
}>({ setDialog: () => {} });

export function DialogProvider({ children }: { children: ReactNode }) {
  const [dialog, setDialog] = useState<ReactNode>(null);
  const value = useMemo(() => ({ setDialog }), []);
  return (
    <DialogContext.Provider value={value}>
      {dialog}
      {children}
    </DialogContext.Provider>
  );
}

export function useDialog<Input>(
  DialogComponent: (props: { close: () => void } & Input) => React.JSX.Element,
  options: { closeOnOutsideClick: boolean; label?: string },
) {
  const { setDialog } = useContext(DialogContext);
  const close = useCallback(() => setDialog(null), [setDialog]);
  const open = (input: Input) =>
    setDialog(
      <Modal
        open
        label={options.label}
        onClose={close}
        closeOnOutsideClick={options.closeOnOutsideClick}
      >
        <DialogComponent {...input} close={close} />
      </Modal>,
    );
  return { open, close };
}
