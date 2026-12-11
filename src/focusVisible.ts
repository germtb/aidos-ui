export const focusVisible =
  ":focus-visible:not(:where([data-aidos-pointer-focus]))";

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
  let pointer = false;
  let marked: Element | undefined;
  const clear = () => {
    marked?.removeAttribute("data-aidos-pointer-focus");
    marked = undefined;
  };
  const mark = (element: Element | null) => {
    clear();
    if (
      !element ||
      element === document.body ||
      element.matches(
        "textarea, input:not([type=button], [type=submit], [type=reset], [type=checkbox], [type=radio], [type=range], [type=color], [type=file], [type=image], [type=hidden])",
      ) ||
      (element instanceof HTMLElement && element.isContentEditable)
    )
      return;
    marked = element;
    marked.setAttribute("data-aidos-pointer-focus", "");
  };
  const pointerdown = () => {
    pointer = true;
    mark(document.activeElement);
  };
  const focusin = (event: FocusEvent) => {
    if (pointer && event.target instanceof Element) mark(event.target);
    else clear();
  };
  const keydown = (event: KeyboardEvent) => {
    if (event.isComposing) return;
    pointer = false;
    // Unrelated keys must not turn pointer focus into visible keyboard focus.
    if (
      !event.metaKey &&
      !event.ctrlKey &&
      !event.altKey &&
      /^(Tab|ArrowUp|ArrowDown|ArrowLeft|ArrowRight|Home|End|PageUp|PageDown|Enter| )$/.test(
        event.key,
      )
    )
      clear();
  };
  document.addEventListener("pointerdown", pointerdown, true);
  document.addEventListener("focusin", focusin, true);
  document.addEventListener("focusout", clear, true);
  document.addEventListener("keydown", keydown, true);
  return () => {
    clear();
    document.removeEventListener("pointerdown", pointerdown, true);
    document.removeEventListener("focusin", focusin, true);
    document.removeEventListener("focusout", clear, true);
    document.removeEventListener("keydown", keydown, true);
  };
}
