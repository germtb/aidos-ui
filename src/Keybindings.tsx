import React, {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  type ReactNode,
  type RefObject,
} from "react";

export type Keybinding = string | string[] | false;

export interface Keybindings {
  toggleNavigation: Keybinding;
  togglePanel: Keybinding;
  selectTab: Keybinding;
}

export const defaultKeybindings: Keybindings = {
  toggleNavigation: "mod+b",
  togglePanel: "mod+shift+b",
  selectTab: false,
};

const KeybindingsContext = createContext<Keybindings>(defaultKeybindings);

export function KeybindingsProvider({
  keybindings,
  children,
}: {
  keybindings?: Partial<Keybindings> | false;
  children: ReactNode;
}) {
  const parent = useContext(KeybindingsContext);
  const value = useMemo<Keybindings>(
    () =>
      keybindings === false
        ? { toggleNavigation: false, togglePanel: false, selectTab: false }
        : { ...parent, ...keybindings },
    [parent, keybindings],
  );
  return (
    <KeybindingsContext.Provider value={value}>
      {children}
    </KeybindingsContext.Provider>
  );
}

export function useKeybindings(): Keybindings {
  return useContext(KeybindingsContext);
}

function isApplePlatform() {
  return (
    typeof navigator !== "undefined" &&
    /(mac|iphone|ipad|ipod)/i.test(navigator.platform || navigator.userAgent)
  );
}

function matchSingle(event: KeyboardEvent, shortcut: string): number | boolean {
  const parts = shortcut
    .toLowerCase()
    .split("+")
    .map((part) => part.trim())
    .filter(Boolean);
  const key = parts.pop();
  if (!key) return false;
  const apple = isApplePlatform();
  let meta = false;
  let ctrl = false;
  let alt = false;
  let shift = false;
  for (const mod of parts) {
    if (mod === "mod") {
      if (apple) meta = true;
      else ctrl = true;
    } else if (mod === "meta" || mod === "cmd" || mod === "command")
      meta = true;
    else if (mod === "ctrl" || mod === "control") ctrl = true;
    else if (mod === "alt" || mod === "option") alt = true;
    else if (mod === "shift") shift = true;
    else return false;
  }
  if (
    event.metaKey !== meta ||
    event.ctrlKey !== ctrl ||
    event.altKey !== alt ||
    event.shiftKey !== shift
  )
    return false;
  if (key === "digit") {
    const codeDigit = /^Digit([1-9])$/.exec(event.code)?.[1];
    const keyDigit = /^[1-9]$/.exec(event.key)?.[0];
    const digit = Number(keyDigit ?? codeDigit);
    return digit >= 1 && digit <= 9 ? digit : false;
  }
  return event.key.toLowerCase() === key;
}

export function matchesKeybinding(
  event: KeyboardEvent,
  binding: Keybinding,
): number | boolean {
  if (!binding) return false;
  const list = Array.isArray(binding) ? binding : [binding];
  for (const item of list) {
    const match = matchSingle(event, item);
    if (match) return match;
  }
  return false;
}

type Action = keyof Keybindings;
type Entry = {
  action: Action;
  binding: () => Keybinding;
  element: () => HTMLElement | null;
  handler: (match: number | boolean, event: KeyboardEvent) => boolean | void;
};

const registry = new Set<Entry>();
let listening = false;

function depth(element: HTMLElement) {
  let n = 0;
  for (let cur = element.parentElement; cur; cur = cur.parentElement) n++;
  return n;
}

function dispatch(event: KeyboardEvent) {
  if (event.defaultPrevented || event.isComposing) return;
  const active =
    document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
  const modal = document.querySelector<HTMLElement>("dialog:modal");
  const candidates: Array<{
    entry: Entry;
    match: number | boolean;
    score: number;
  }> = [];

  for (const entry of registry) {
    const el = entry.element();
    if (!el || !el.isConnected || el.closest("[inert], [hidden]")) continue;
    if (modal && !modal.contains(el)) continue;
    const match = matchesKeybinding(event, entry.binding());
    if (!match) continue;
    const scope = el.closest<HTMLElement>("[data-aidos-workspace]") ?? el;
    let score = -depth(el);
    if (active && el.contains(active)) score = 2000 + depth(el);
    else if (active && scope.contains(active)) score = 1000 + depth(scope);
    candidates.push({ entry, match, score });
  }

  if (!candidates.length) return;
  candidates.sort((a, b) => b.score - a.score);
  for (const { entry, match } of candidates) {
    if (entry.handler(match, event) !== false) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
  }
}

export function useKeybinding(
  action: Action,
  elementRef: RefObject<HTMLElement | null>,
  handler: (match: number | boolean, event: KeyboardEvent) => boolean | void,
  enabled = true,
) {
  const keybindings = useKeybindings();
  const binding = keybindings[action];
  const bindingRef = useRef<Keybinding>(binding);
  const handlerRef = useRef(handler);
  useLayoutEffect(() => {
    bindingRef.current = binding;
    handlerRef.current = handler;
  });

  useEffect(() => {
    if (!enabled) return;
    const entry: Entry = {
      action,
      binding: () => bindingRef.current,
      element: () => elementRef.current,
      handler: (match, event) => handlerRef.current(match, event),
    };
    registry.add(entry);
    if (!listening) {
      window.addEventListener("keydown", dispatch);
      listening = true;
    }
    return () => {
      registry.delete(entry);
      if (registry.size === 0 && listening) {
        window.removeEventListener("keydown", dispatch);
        listening = false;
      }
    };
  }, [action, elementRef, enabled]);
}
