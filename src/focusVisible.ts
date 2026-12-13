export const focusVisible =
  ":focus-visible:not(:where([data-aidos-pointer-focus] *))";

export function focusQuietly(element: HTMLElement | null | undefined) {
  if (!element) return;
  const quiet = document.documentElement.hasAttribute(
    "data-aidos-pointer-focus",
  );
  if (quiet) element.setAttribute("data-aidos-quiet-focus", "");
  element.focus({ preventScroll: true });
  if (quiet) element.removeAttribute("data-aidos-quiet-focus");
}

export function restorePanelFocus(
  target: HTMLElement | null | undefined,
  fallback?: HTMLElement | null,
) {
  if (
    target?.isConnected &&
    !target.matches(":disabled") &&
    !target.closest("[hidden], [inert]") &&
    target.getClientRects().length &&
    getComputedStyle(target).visibility !== "hidden"
  ) {
    focusQuietly(target);
  } else {
    focusQuietly(fallback);
  }
}

const textEditable =
  'textarea, input:not([type=button], [type=submit], [type=reset], [type=checkbox], [type=radio], [type=range], [type=color], [type=file], [type=image], [type=hidden]), [contenteditable="true"]';
const navKey =
  /^(ArrowUp|ArrowDown|ArrowLeft|ArrowRight|Home|End|PageUp|PageDown)$/;

let subscribers = 0;
let detach: (() => void) | undefined;

export function trackFocusVisible() {
  if (subscribers++ === 0) detach = attach();
  return () => {
    if (--subscribers === 0) {
      detach?.();
      detach = undefined;
    }
  };
}

function attach() {
  const root = document.documentElement;
  const setPointer = () => root.setAttribute("data-aidos-pointer-focus", "");
  const setKeyboard = () => root.removeAttribute("data-aidos-pointer-focus");
  setPointer();
  const keydown = (event: KeyboardEvent) => {
    if (event.isComposing || event.metaKey || event.ctrlKey || event.altKey)
      return;
    if (event.key === "Tab") {
      setKeyboard();
      return;
    }
    if (
      navKey.test(event.key) &&
      !(event.target instanceof Element && event.target.closest(textEditable))
    )
      setKeyboard();
  };
  document.addEventListener("pointerdown", setPointer, true);
  document.addEventListener("keydown", keydown, true);
  return () => {
    setKeyboard();
    document.removeEventListener("pointerdown", setPointer, true);
    document.removeEventListener("keydown", keydown, true);
  };
}
