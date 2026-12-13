import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Button } from "./Button";
import { Column } from "./Column";
import { glass } from "./glass";
import { Icon } from "./Icon";
import { IconButton } from "./IconButton";
import { Row } from "./Row";
import { Text } from "./Text";
import { cssVar } from "./jss";
import { toneIcon, toneTextColor, type Tone } from "./tone";

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastOptions {
  id?: string;
  title: ReactNode;
  description?: ReactNode;
  tone?: Tone;
  action?: ToastAction;
  duration?: number;
}

interface ToastItem extends Required<
  Pick<ToastOptions, "id" | "tone" | "duration">
> {
  title: ReactNode;
  description?: ReactNode;
  action?: ToastAction;
}

export interface ToastController {
  show: (options: ToastOptions) => string;
  dismiss: (id?: string) => void;
}

const ToastContext = createContext<ToastController>({
  show: () => "",
  dismiss: () => {},
});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const counter = useRef(0);
  const nodes = useRef(new Map<string, HTMLElement>());
  const tops = useRef(new Map<string, number>());

  const snapshot = () => {
    tops.current.clear();
    for (const [id, node] of nodes.current) {
      if (node.isConnected)
        tops.current.set(id, node.getBoundingClientRect().top);
    }
  };

  const dismiss = useCallback((id?: string) => {
    snapshot();
    setToasts((items) =>
      id === undefined ? [] : items.filter((item) => item.id !== id),
    );
  }, []);

  const show = useCallback((options: ToastOptions) => {
    snapshot();
    const id = options.id ?? `aidos-toast-${++counter.current}`;
    const item: ToastItem = {
      id,
      title: options.title,
      description: options.description,
      tone: options.tone ?? "neutral",
      action: options.action,
      duration: options.duration ?? 4000,
    };
    setToasts((items) => [...items.filter((x) => x.id !== id).slice(-4), item]);
    return id;
  }, []);

  useLayoutEffect(() => {
    if (
      typeof window === "undefined" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    for (const [id, node] of nodes.current) {
      const prevTop = tops.current.get(id);
      if (prevTop === undefined) continue;
      const delta = prevTop - node.getBoundingClientRect().top;
      if (Math.abs(delta) > 1) {
        node.animate(
          [
            { transform: `translateY(${delta}px)` },
            { transform: "translateY(0px)" },
          ],
          { duration: 200, easing: "cubic-bezier(0.2, 0, 0, 1)" },
        );
      }
    }
    snapshot();
  }, [toasts]);

  const value = useMemo(() => ({ show, dismiss }), [show, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toasts.length > 0 && (
        <Column
          data-aidos-toast-region
          role="region"
          aria-label="Notifications"
          gap="small"
          jss={{
            position: "fixed",
            bottom: 16,
            insetInlineEnd: 16,
            zIndex: 1000,
            width: "min(360px, calc(100vw - 32px))",
            pointerEvents: "none",
          }}
        >
          {toasts.map((item) => (
            <ToastCard
              key={item.id}
              item={item}
              onDismiss={dismiss}
              register={(el) => {
                if (el) nodes.current.set(item.id, el);
                else nodes.current.delete(item.id);
              }}
            />
          ))}
        </Column>
      )}
    </ToastContext.Provider>
  );
}

function ToastCard({
  item,
  onDismiss,
  register,
}: {
  item: ToastItem;
  onDismiss: (id: string) => void;
  register: (el: HTMLElement | null) => void;
}) {
  const [paused, setPaused] = useState(false);
  const drag = useRef<{
    id: number;
    startX: number;
    lastX: number;
    lastTime: number;
    velocity: number;
    sign: number;
    moved: boolean;
  } | null>(null);

  useEffect(() => {
    if (paused || item.duration <= 0) return;
    const timer = window.setTimeout(() => onDismiss(item.id), item.duration);
    return () => window.clearTimeout(timer);
  }, [item.id, item.duration, paused, onDismiss]);

  const icon = toneIcon[item.tone];
  const urgent = item.tone === "negative" || item.tone === "warning";

  const finishDrag = (element: HTMLElement, cancelled: boolean) => {
    const state = drag.current;
    if (!state) return;
    drag.current = null;
    if (!state.moved) return;
    const width = element.offsetWidth || 320;
    const dx = (state.lastX - state.startX) * state.sign;
    const commit =
      !cancelled &&
      (dx > width * 0.3 || (dx > 36 && state.velocity * state.sign > 0.35));
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fromTransform = element.style.transform || "translateX(0px)";
    const fromOpacity = element.style.opacity || "1";
    element.style.removeProperty("transform");
    element.style.removeProperty("opacity");
    if (commit) {
      if (reduced) {
        onDismiss(item.id);
        return;
      }
      const anim = element.animate(
        [
          { transform: fromTransform, opacity: fromOpacity },
          { transform: `translateX(${state.sign * width}px)`, opacity: 0 },
        ],
        {
          duration: 140,
          easing: "cubic-bezier(0.2, 0, 0, 1)",
          fill: "forwards",
        },
      );
      anim.onfinish = () => onDismiss(item.id);
    } else if (!reduced) {
      element.animate(
        [
          { transform: fromTransform, opacity: fromOpacity },
          { transform: "translateX(0px)", opacity: 1 },
        ],
        { duration: 160, easing: "cubic-bezier(0.2, 0, 0, 1)" },
      );
    }
  };

  return (
    <Row
      ref={register}
      role={urgent ? "alert" : "status"}
      aria-live={urgent ? "assertive" : "polite"}
      align={item.description ? "flex-start" : "center"}
      gap="medium"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onPointerDown={(event) => {
        if (
          event.button !== 0 ||
          (event.target instanceof Element &&
            event.target.closest("button, a, input"))
        )
          return;
        const element = event.currentTarget;
        element.setPointerCapture(event.pointerId);
        const sign = getComputedStyle(element).direction === "rtl" ? -1 : 1;
        drag.current = {
          id: event.pointerId,
          startX: event.clientX,
          lastX: event.clientX,
          lastTime: event.timeStamp,
          velocity: 0,
          sign,
          moved: false,
        };
        setPaused(true);
      }}
      onPointerMove={(event) => {
        const state = drag.current;
        if (!state || state.id !== event.pointerId) return;
        const raw = event.clientX - state.startX;
        if (!state.moved && Math.abs(raw) < 4) return;
        state.moved = true;
        const dt = event.timeStamp - state.lastTime;
        if (dt > 0) state.velocity = (event.clientX - state.lastX) / dt;
        state.lastX = event.clientX;
        state.lastTime = event.timeStamp;
        const element = event.currentTarget;
        const signed = raw * state.sign;
        const offset = (signed >= 0 ? signed : signed * 0.2) * state.sign;
        const width = element.offsetWidth || 320;
        element.style.transform = `translateX(${offset}px)`;
        element.style.opacity = String(
          Math.max(0.15, 1 - Math.max(0, signed) / (width * 0.9)),
        );
      }}
      onPointerUp={(event) => {
        if (drag.current?.id === event.pointerId)
          finishDrag(event.currentTarget, false);
      }}
      onPointerCancel={(event) => {
        if (drag.current?.id === event.pointerId)
          finishDrag(event.currentTarget, true);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          onDismiss(item.id);
        }
      }}
      jss={[
        glass("thick"),
        {
          pointerEvents: "auto",
          userSelect: "none",
          touchAction: "pan-y",
          cursor: "grab",
          ":active": { cursor: "grabbing" },
          padding: "10px 12px",
          borderRadius: cssVar("--border-radius-l"),
          animation: "aidosToastIn 180ms cubic-bezier(0.2, 0, 0, 1)",
        },
      ]}
    >
      {icon && (
        <Icon
          icon={icon}
          size="medium"
          color={toneTextColor[item.tone]}
          jss={{
            width: 16,
            height: 16,
            flexShrink: 0,
            marginTop: item.description ? 2 : 0,
          }}
        />
      )}
      <Column grow gap="xsmall" jss={{ minWidth: 0 }}>
        <Text size="medium" bold ellipsis={false}>
          {item.title}
        </Text>
        {item.description != null && (
          <Text size="small" color="secondary" ellipsis={false}>
            {item.description}
          </Text>
        )}
      </Column>
      {item.action && (
        <Button
          size="xsmall"
          bare
          onClick={() => {
            item.action?.onClick();
            onDismiss(item.id);
          }}
        >
          {item.action.label}
        </Button>
      )}
      <IconButton
        bare
        size="xsmall"
        icon="x"
        aria-label="Dismiss notification"
        onClick={() => onDismiss(item.id)}
      />
    </Row>
  );
}

export function useToast(): ToastController {
  return useContext(ToastContext);
}
