import CSS from "csstype";
import React, { useEffect, useState } from "react";

import { hash } from "./hash";
import { glass } from "./glass";
import { isServer } from "./isServer";
import { trackFocusVisible } from "./focusVisible";

export type Styles = CSS.Properties<
  string | number | CSS.Properties<string | number>
>;

export type JSS =
  Styles | null | false | undefined | { [key: string]: Styles } | Array<JSS>;

// Split CSS shorthand values without splitting spaces inside calc(), var(), or quotes.
function spacingEntries(
  key: string,
  value: string | number,
): [string, string | number][] {
  const values: string[] = [];
  let token = "";
  let depth = 0;
  let quote = "";
  for (const char of String(value)) {
    if (quote) {
      if (char === quote && !token.endsWith("\\")) quote = "";
    } else if (char === '"' || char === "'") quote = char;
    else if (char === "(") depth++;
    else if (char === ")") depth--;
    if (/\s/.test(char) && depth === 0 && !quote) {
      if (token) values.push(token);
      token = "";
    } else token += char;
  }
  if (token) values.push(token);
  if (values.length < 1 || values.length > 4) return [[key, value]];
  const [top, right = top, bottom = top, left = right] = values;
  return [
    [`${key}Top`, top],
    [`${key}Right`, right],
    [`${key}Bottom`, bottom],
    [`${key}Left`, left],
  ];
}

const rawHashMap = new Map<string, { selector: string; key: string }>();

let sharedStyleSheet: CSSStyleSheet | null = null;

function getSharedStyleSheet(): CSSStyleSheet | null {
  if (sharedStyleSheet && sharedStyleSheet.ownerNode?.isConnected) {
    return sharedStyleSheet;
  }
  const style = document.createElement("style");
  style.dataset.aidosJss = "true";
  document.head.appendChild(style);
  sharedStyleSheet = style.sheet;
  return sharedStyleSheet;
}

function createStyleNode(content: string) {
  if (isServer()) {
    serverStyles.push(content);
  } else {
    const sheet = getSharedStyleSheet();
    if (sheet) {
      try {
        sheet.insertRule(content, sheet.cssRules.length);
        return;
      } catch {
        // Fall back to an individual style node if CSSOM rejects the rule.
      }
    }
    const style = document.createElement("style");
    style.appendChild(document.createTextNode(content));
    document.head.appendChild(style);
  }
}

const pixelStyles = new Set([
  "min-height",
  "height",
  "max-height",
  "min-width",
  "width",
  "max-width",
  "margin",
  "margin-top",
  "margin-bottom",
  "margin-left",
  "margin-right",
  "padding",
  "padding-top",
  "padding-bottom",
  "padding-left",
  "padding-right",
  "border-radius",
  "border-top-left-radius",
  "border-top-right-radius",
  "border-bottom-left-radius",
  "border-bottom-right-radius",
  "border-start-start-radius",
  "border-start-end-radius",
  "border-end-start-radius",
  "border-end-end-radius",
  "font-size",
  "top",
  "bottom",
  "left",
  "right",
  "outline-offset",
  "gap",
  "row-gap",
  "column-gap",
  "padding-inline",
  "padding-block",
  "padding-inline-start",
  "padding-inline-end",
  "padding-block-start",
  "padding-block-end",
  "margin-inline",
  "margin-block",
  "margin-inline-start",
  "margin-inline-end",
  "margin-block-start",
  "margin-block-end",
  "inline-size",
  "block-size",
  "min-inline-size",
  "min-block-size",
  "max-inline-size",
  "max-block-size",
  "inset",
  "inset-inline",
  "inset-block",
  "inset-inline-start",
  "inset-inline-end",
  "inset-block-start",
  "inset-block-end",
  "border-width",
  "border-top-width",
  "border-right-width",
  "border-bottom-width",
  "border-left-width",
  "outline-width",
  "flex-basis",
  "letter-spacing",
  "text-indent",
]);

const toPixelValue = (key: string, value): string => {
  const stringValue = value.toString();
  const unitlessNumber = /^-?(?:\d+|\d*\.\d+)$/.test(stringValue.trim());

  return pixelStyles.has(key) && unitlessNumber
    ? `${stringValue}px`
    : stringValue;
};

const getCSS = (key: string, value): [string, string] => {
  const cssProp = key.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase());
  const cssValue = toPixelValue(cssProp, value);
  return [cssProp, cssValue];
};

const flattenJSS = (jss: JSS): Styles => {
  if (!jss) {
    return {};
  } else if (Array.isArray(jss)) {
    const result: Styles = {};
    for (const item of jss) {
      const styles = flattenJSS(item);
      for (const [key, value] of Object.entries(styles)) {
        const current = result[key];
        delete result[key];
        if (
          typeof current === "object" &&
          current != null &&
          typeof value === "object" &&
          value != null
        ) {
          result[key] = flattenJSS([current, value]);
        } else {
          result[key] = value;
        }
      }
    }
    return result;
  } else {
    const result: Styles = {};
    for (const [key, value] of Object.entries(jss)) {
      if (value == null) continue;
      const entries =
        key === "padding" || key === "margin"
          ? spacingEntries(key, value)
          : [[key, typeof value === "object" ? flattenJSS(value) : value]];
      for (const [property, entry] of entries) {
        delete result[property];
        result[property] = entry;
      }
    }
    return result;
  }
};

export const toClassnames = (jss: JSS, componentName?: string): string => {
  jss = flattenJSS(jss);

  // Keep overlapping shorthands and longhands in one rule, independent of render order.
  const layout: Styles = {};
  const stylesStack = Object.entries(jss).filter(([key, value]) => {
    if (
      !/^((padding|margin|border|inset|background)([A-Z-]|$)|(top|right|bottom|left)$)/.test(
        key,
      )
    )
      return true;
    layout[key] = value;
    return false;
  });
  if (Object.keys(layout).length) stylesStack.push(["", layout]);
  const classNames: string[] = [];

  if (componentName) {
    classNames.push(componentName);
  }

  while (stylesStack.length) {
    const [key, value] = stylesStack.pop();

    const inputKey =
      (key.startsWith("@media") ? "specific:" : "") +
      key +
      JSON.stringify(value);
    const rawHash = hash(inputKey).toString(32);
    const cached = rawHashMap.get(rawHash);

    if (cached != null) {
      if (cached.key !== inputKey) {
        console.warn(
          `[jss] Hash collision detected: "${inputKey}" collides with "${cached.key}"`,
        );
      }
      classNames.push(cached.selector);
      continue;
    }

    const selector = `x${rawHash}`;
    rawHashMap.set(rawHash, { selector, key: inputKey });
    classNames.push(selector);

    if (typeof value === "number" || typeof value === "string") {
      const [cssProp, cssValue] = getCSS(key, value);
      createStyleNode(`.${selector} { ${cssProp}: ${cssValue}; }`);
    } else if (typeof value === "object" && key.startsWith("@media")) {
      const media = key;
      const cssValue = Object.entries(value)
        .map(([key, value]) => {
          const [cssProp, cssValue] = getCSS(key, value);
          return `${cssProp}: ${cssValue}; `;
        })
        .join(" ");
      createStyleNode(`${media} { .${selector}.${selector} { ${cssValue} } }`);
    } else if (typeof value === "object" && value != null) {
      const cssValue = Object.entries(value)
        .map(([key, value]) => {
          const [cssProp, cssValue] = getCSS(key, value);
          return `${cssProp}: ${cssValue}; `;
        })
        .join(" ");
      createStyleNode(`.${selector}${key} { ${cssValue} }`);
    }
  }

  return classNames.join(" ");
};

const serverStyles = [];

export function JSSProvider({
  themes,
  children,
}: {
  themes: { dark: Theme; light: Theme };
  children: React.JSX.Element;
}) {
  const [styles] = useState(() => getBaseStyles(themes));
  useEffect(trackFocusVisible, []);

  return (
    <>
      {styles.map((style, i) => (
        <style key={i} dangerouslySetInnerHTML={{ __html: style }} />
      ))}
      {children}
    </>
  );
}

export function JSServerStyles() {
  const [styles] = useState(() => serverStyles);

  return (
    <>
      {styles.map((style, i) => (
        <style key={i} dangerouslySetInnerHTML={{ __html: style }} />
      ))}
    </>
  );
}

export type Size =
  "xsmall" | "small" | "medium" | "large" | "xlarge" | "xxlarge" | "xxxlarge";

export type Spacing = "none" | Size;

export type Gap = Spacing;

export type Padding = Spacing | [Spacing, Spacing];

export type Margin = Spacing | [Spacing, Spacing];

export type Material = "glass" | "gradient";

export type Surface = "primary" | "secondary" | "overlay";

export type Direction = "horizontal" | "vertical";

export type Position = "start" | "end";

export type Justify =
  "none" | "center" | "flex-start" | "space-between" | "flex-end" | "stretch";

export type Align = "none" | "center" | "stretch" | "flex-start" | "flex-end";

export type FlexDirection = "row" | "column";

export type Color =
  | "none"
  | "light"
  | "dark"
  | "positive"
  | "negative"
  | "warning"
  | "highlight"
  | "primary-background"
  | "secondary-background"
  | "divider"
  | "inherit";

export type TextColor =
  | "primary"
  | "secondary"
  | "highlight"
  | "positive"
  | "warning"
  | "negative"
  | "subtle"
  | "light"
  | "inverse"
  | "inherit";

export function cssVar(string: keyof Theme): string {
  return `var(${string})`;
}

export function getMaterial(material: Material): Styles {
  switch (material) {
    case "glass":
      return glass();
    case "gradient":
      return {
        background: cssVar("--material-gradient"),
      };
  }
}

export function getSurface(surface: Surface): Styles {
  return {
    backgroundColor:
      surface === "primary"
        ? cssVar("--primary-background")
        : surface === "secondary"
          ? cssVar("--secondary-background")
          : cssVar("--overlay-background"),
  };
}

const sizes: { [size in Size]: string } = {
  xsmall: cssVar("--spacing-xs"),
  small: cssVar("--spacing-s"),
  medium: cssVar("--spacing-m"),
  large: cssVar("--spacing-l"),
  xlarge: cssVar("--spacing-xl"),
  xxlarge: cssVar("--spacing-xxl"),
  xxxlarge: cssVar("--spacing-xxxl"),
};

export function getSize(size: Size): string {
  return sizes[size];
}

export function getSpacing(spacing: Spacing): string {
  if (spacing === "none") {
    return "0px";
  } else {
    return getSize(spacing);
  }
}

export function getPadding(padding: Padding): JSS {
  if (Array.isArray(padding)) {
    const [vertical, horizontal] = padding;
    return {
      paddingTop: getSpacing(vertical),
      paddingBottom: getSpacing(vertical),
      paddingLeft: getSpacing(horizontal),
      paddingRight: getSpacing(horizontal),
    };
  } else {
    return {
      padding: getSpacing(padding),
    };
  }
}

export function getMargin(margin: Margin): JSS {
  if (Array.isArray(margin)) {
    const [vertical, horizontal] = margin;
    return {
      marginTop: getSpacing(vertical),
      marginBottom: getSpacing(vertical),
      marginLeft: getSpacing(horizontal),
      marginRight: getSpacing(horizontal),
    };
  } else {
    return {
      margin: getSpacing(margin),
    };
  }
}

export type Theme = {
  /* Background */
  ["--overlay-background"]: string;
  ["--primary-background"]: string;
  ["--secondary-background"]: string;
  ["--divider"]: string;
  ["--strong-divider"]: string;
  ["--pressed-background"]: string;
  ["--hovered-background"]: string;
  ["--selected-background"]: string;
  ["--reorder-background"]?: string;
  ["--nav-bar"]: string;
  ["--material-gradient"]: string;
  /* Effects */
  ["--warning"]: string;
  ["--highlight"]: string;
  ["--outline"]: string;
  ["--composer-outline"]?: string;
  ["--light-highlight"]: string;
  ["--light-highlight-hovered"]: string;
  ["--light-highlight-pressed"]: string;
  /* Text */
  ["--primary-text"]: string;
  ["--secondary-text"]: string;
  ["--subtle-text"]: string;
  ["--highlight-text"]: string;
  ["--positive-text"]: string;
  ["--negative-text"]: string;
  ["--light-text"]: string;
  ["--inverse-text"]: string;

  ["--font-xsmall"]: string;
  ["--font-small"]: string;
  ["--font-medium"]: string;
  ["--font-large"]: string;
  ["--font-xlarge"]: string;
  ["--font-xxlarge"]: string;
  ["--font-xxxlarge"]: string;
  ["--font-mono"]: string;

  /* Buttons */
  ["--background-button-primary"]: string;
  ["--background-button-secondary"]: string;
  ["--background-button-negative"]: string;
  ["--background-button-inverse"]: string;
  ["--background-button-disabled"]: string;
  /* Spacing */
  ["--spacing-xs"]: string;
  ["--spacing-s"]: string;
  ["--spacing-m"]: string;
  ["--spacing-l"]: string;
  ["--spacing-xl"]: string;
  ["--spacing-xxl"]: string;
  ["--spacing-xxxl"]: string;
  ["--border-radius-s"]: string;
  ["--border-radius-m"]: string;
  ["--border-radius-l"]: string;
  ["--border-radius-xl"]: string;
  ["--nav-bar-height"]: string;
  /* Shadows */
  ["--shadow-sm"]: string;
  ["--shadow-md"]: string;
  ["--shadow-lg"]: string;
  /* Transitions */
  ["--transition-fast"]: string;
  ["--transition-normal"]: string;
};

export const lightTheme: Theme = {
  /* Background — Montjuïc limestone */
  ["--overlay-background"]: "rgb(252, 251, 247)",
  ["--primary-background"]: "rgb(238, 235, 225)",
  ["--secondary-background"]: "rgb(228, 224, 212)",
  ["--divider"]: "rgb(211, 206, 192)",
  ["--strong-divider"]: "rgb(104, 111, 106)",
  ["--pressed-background"]: "rgb(214, 209, 195)",
  ["--hovered-background"]: "rgb(227, 223, 211)",
  ["--selected-background"]: "rgb(218, 214, 201)",
  ["--reorder-background"]: "rgb(232, 228, 217)",
  ["--nav-bar"]: "rgb(233, 229, 218)",
  ["--material-gradient"]:
    "radial-gradient(120% 90% at 0% 10%, rgba(24, 95, 168, 0.055), transparent 58%), radial-gradient(110% 100% at 100% 90%, rgba(196, 152, 74, 0.06), transparent 62%), linear-gradient(145deg, rgba(251, 249, 243, 0.96), rgba(233, 237, 242, 0.92))",
  /* Effects — Batlló ceramic cobalt */
  ["--warning"]: "rgb(154, 93, 12)",
  ["--highlight"]: "rgb(24, 95, 168)",
  ["--outline"]: "color-mix(in srgb, var(--highlight) 50%, transparent)",
  ["--composer-outline"]:
    "color-mix(in srgb, var(--strong-divider) 60%, var(--divider))",
  ["--light-highlight"]: "rgb(206, 223, 242)",
  ["--light-highlight-hovered"]: "rgb(191, 213, 238)",
  ["--light-highlight-pressed"]: "rgb(176, 202, 233)",
  /* Text — forged iron */
  ["--primary-text"]: "rgb(25, 29, 26)",
  ["--secondary-text"]: "rgb(88, 97, 91)",
  ["--subtle-text"]: "rgb(148, 156, 150)",
  ["--highlight-text"]: "rgb(19, 80, 145)",
  ["--positive-text"]: "rgb(34, 117, 65)",
  ["--negative-text"]: "rgb(194, 59, 43)",
  ["--light-text"]: "rgb(255, 255, 255)",
  ["--inverse-text"]: "rgb(252, 251, 247)",
  ["--font-xsmall"]: "10px",
  ["--font-small"]: "12px",
  ["--font-medium"]: "14px",
  ["--font-large"]: "18px",
  ["--font-xlarge"]: "22px",
  ["--font-xxlarge"]: "28px",
  ["--font-xxxlarge"]: "36px",
  ["--font-mono"]:
    'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Monaco, Consolas, monospace',
  /* Buttons */
  ["--background-button-primary"]: "rgb(24, 95, 168)",
  ["--background-button-secondary"]: "rgb(252, 251, 247)",
  ["--background-button-negative"]: "rgb(194, 59, 43)",
  ["--background-button-inverse"]: "rgb(25, 29, 26)",
  ["--background-button-disabled"]: "rgb(218, 215, 205)",
  /* Spacing */
  ["--spacing-xs"]: "2px",
  ["--spacing-s"]: "4px",
  ["--spacing-m"]: "8px",
  ["--spacing-l"]: "12px",
  ["--spacing-xl"]: "16px",
  ["--spacing-xxl"]: "24px",
  ["--spacing-xxxl"]: "32px",
  ["--border-radius-s"]: "5px",
  ["--border-radius-m"]: "10px",
  ["--border-radius-l"]: "14px",
  ["--border-radius-xl"]: "18px",
  ["--nav-bar-height"]: "50px",
  /* Shadows — warm mineral depth */
  ["--shadow-sm"]:
    "0 1px 2px rgba(24, 34, 28, 0.05), 0 1px 3px rgba(24, 34, 28, 0.08)",
  ["--shadow-md"]:
    "0 4px 10px -2px rgba(24, 34, 28, 0.08), 0 2px 4px -1px rgba(24, 34, 28, 0.05)",
  ["--shadow-lg"]:
    "0 12px 28px -4px rgba(24, 34, 28, 0.14), 0 4px 10px -2px rgba(24, 34, 28, 0.08)",
  /* Transitions */
  ["--transition-fast"]: "0.15s ease",
  ["--transition-normal"]: "0.2s ease",
};

export const darkTheme: Theme = {
  /* Background — whisper-cool graphite (Linear / Cursor ladder) */
  ["--overlay-background"]: "rgb(28, 30, 34)",
  ["--primary-background"]: "rgb(22, 23, 26)",
  ["--secondary-background"]: "rgb(36, 39, 44)",
  ["--divider"]: "rgb(49, 53, 61)",
  ["--strong-divider"]: "rgb(108, 114, 126)",
  ["--pressed-background"]: "rgb(53, 57, 65)",
  ["--hovered-background"]: "rgb(39, 42, 48)",
  ["--selected-background"]: "rgb(46, 50, 58)",
  ["--reorder-background"]: "rgb(44, 48, 55)",
  ["--nav-bar"]: "rgb(19, 20, 23)",
  ["--material-gradient"]:
    "radial-gradient(120% 90% at 0% 10%, rgba(88, 162, 230, 0.065), transparent 58%), radial-gradient(110% 100% at 100% 90%, rgba(160, 175, 200, 0.035), transparent 62%), linear-gradient(145deg, rgba(32, 34, 39, 0.96), rgba(22, 23, 26, 0.94))",
  /* Effects — Batlló ceramic cobalt */
  ["--warning"]: "rgb(232, 175, 79)",
  ["--highlight"]: "rgb(88, 162, 230)",
  ["--outline"]: "color-mix(in srgb, var(--highlight) 55%, transparent)",
  ["--composer-outline"]: "var(--strong-divider)",
  ["--light-highlight"]: "rgb(32, 46, 62)",
  ["--light-highlight-hovered"]: "rgb(38, 55, 75)",
  ["--light-highlight-pressed"]: "rgb(45, 66, 90)",
  /* Text — crisp graphite ink */
  ["--primary-text"]: "rgb(241, 243, 246)",
  ["--secondary-text"]: "rgb(163, 169, 179)",
  ["--subtle-text"]: "rgb(110, 116, 126)",
  ["--highlight-text"]: "rgb(118, 182, 242)",
  ["--positive-text"]: "rgb(88, 198, 126)",
  ["--negative-text"]: "rgb(238, 108, 96)",
  ["--light-text"]: "rgb(255, 255, 255)",
  ["--inverse-text"]: "rgb(22, 23, 26)",
  ["--font-xsmall"]: "10px",
  ["--font-small"]: "12px",
  ["--font-medium"]: "14px",
  ["--font-large"]: "18px",
  ["--font-xlarge"]: "22px",
  ["--font-xxlarge"]: "28px",
  ["--font-xxxlarge"]: "36px",
  ["--font-mono"]:
    'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Monaco, Consolas, monospace',
  /* Buttons */
  ["--background-button-primary"]: "rgb(32, 108, 186)",
  ["--background-button-secondary"]: "rgb(36, 39, 44)",
  ["--background-button-negative"]: "rgb(212, 78, 62)",
  ["--background-button-inverse"]: "rgb(241, 243, 246)",
  ["--background-button-disabled"]: "rgb(45, 48, 54)",
  /* Spacing */
  ["--spacing-xs"]: "2px",
  ["--spacing-s"]: "4px",
  ["--spacing-m"]: "8px",
  ["--spacing-l"]: "12px",
  ["--spacing-xl"]: "16px",
  ["--spacing-xxl"]: "24px",
  ["--spacing-xxxl"]: "32px",
  ["--border-radius-s"]: "5px",
  ["--border-radius-m"]: "10px",
  ["--border-radius-l"]: "14px",
  ["--border-radius-xl"]: "18px",
  ["--nav-bar-height"]: "50px",
  /* Shadows */
  ["--shadow-sm"]:
    "0 1px 2px rgba(0, 0, 0, 0.24), 0 1px 3px rgba(0, 0, 0, 0.34)",
  ["--shadow-md"]:
    "0 4px 10px -2px rgba(0, 0, 0, 0.32), 0 2px 4px -1px rgba(0, 0, 0, 0.22)",
  ["--shadow-lg"]:
    "0 12px 28px -4px rgba(0, 0, 0, 0.42), 0 4px 10px -2px rgba(0, 0, 0, 0.3)",
  /* Transitions */
  ["--transition-fast"]: "0.15s ease",
  ["--transition-normal"]: "0.2s ease",
};

export const baseStyles = `
* {
  box-sizing: border-box;
  border: none;
  touch-action: manipulation;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

button,
input,
textarea,
select {
  font: inherit;
}

[data-aidos-pointer-focus] :focus:not(
  textarea,
  input:not([type=button], [type=submit], [type=reset], [type=checkbox], [type=radio], [type=range], [type=color], [type=file], [type=image], [type=hidden]),
  [contenteditable="true"]
) {
  outline: none;
}

html {
  margin: 0;
  min-height: 100%;
  width: 100%;
  overflow-x: hidden;
  overflow-y: auto;
  background-color: ${cssVar("--primary-background")};
}

body {
  color: ${cssVar("--primary-text")};
  accent-color: ${cssVar("--highlight")};
  margin: 0;
  min-height: 100%;
  width: 100%;
  overflow: visible;
  background-color: ${cssVar("--primary-background")};
}

::selection {
  background: ${cssVar("--light-highlight")};
  color: ${cssVar("--highlight-text")};
}

@keyframes dialogFadeIn {
  from {
    opacity: 0;
    transform: scale(0.95) translateY(-10px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

@keyframes backdropFadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes popoverFadeIn {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes aidosSpin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes aidosToastIn {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes aidosSpiralFlow {
  from {
    stroke-dashoffset: 100;
  }
  to {
    stroke-dashoffset: 0;
  }
}

@keyframes aidosWavePrimary {
  0% {
    inset-inline-start: -35%;
    width: 32%;
  }
  60%,
  100% {
    inset-inline-start: 100%;
    width: 55%;
  }
}

@keyframes aidosWaveSecondary {
  0%,
  42% {
    inset-inline-start: -45%;
    width: 40%;
  }
  100% {
    inset-inline-start: 105%;
    width: 18%;
  }
}

@media (prefers-reduced-motion: reduce) {
  @keyframes dialogFadeIn { from { opacity: 1; } to { opacity: 1; } }
  @keyframes popoverFadeIn { from { opacity: 1; } to { opacity: 1; } }
  @keyframes backdropFadeIn { from { opacity: 1; } to { opacity: 1; } }
  @keyframes aidosToastIn { from { opacity: 1; } to { opacity: 1; } }
}

[data-aidos-action-scope]:is(:hover, :focus-within) [data-aidos-actions] {
  opacity: 1;
  pointer-events: auto;
}

input[data-aidos-range] {
  -webkit-appearance: none;
  appearance: none;
  height: 24px;
  background: transparent;
  cursor: pointer;
  outline: none;
}

input[data-aidos-range]:disabled {
  opacity: 0.45;
  cursor: default;
}

input[data-aidos-range]::-webkit-slider-runnable-track {
  height: 6px;
  border-radius: 999px;
  box-shadow: inset 0 1px 2px rgb(24 34 28 / 12%);
  background: linear-gradient(
    to right,
    var(--highlight) 0%,
    var(--highlight) calc(9px + (100% - 18px) * var(--aidos-range-ratio, 0)),
    color-mix(in srgb, var(--primary-text) 14%, transparent) calc(9px + (100% - 18px) * var(--aidos-range-ratio, 0)),
    color-mix(in srgb, var(--primary-text) 14%, transparent) 100%
  );
}

input[data-aidos-range]:dir(rtl)::-webkit-slider-runnable-track {
  background: linear-gradient(
    to left,
    var(--highlight) 0%,
    var(--highlight) calc(9px + (100% - 18px) * var(--aidos-range-ratio, 0)),
    color-mix(in srgb, var(--primary-text) 14%, transparent) calc(9px + (100% - 18px) * var(--aidos-range-ratio, 0)),
    color-mix(in srgb, var(--primary-text) 14%, transparent) 100%
  );
}

input[data-aidos-range]::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 18px;
  height: 14px;
  margin-top: -4px;
  border-radius: 999px;
  background: var(--light-text);
  border: 0.5px solid color-mix(in srgb, var(--primary-text) 14%, transparent);
  box-shadow:
    0 1px 3px rgb(24 34 28 / 22%),
    0 0.5px 1px rgb(24 34 28 / 12%);
  transition: transform 240ms cubic-bezier(0.34, 1.45, 0.64, 1), box-shadow 150ms ease;
}

input[data-aidos-range]:not(:disabled):hover::-webkit-slider-thumb {
  box-shadow:
    0 2px 6px rgb(24 34 28 / 26%),
    0 0.5px 1.5px rgb(24 34 28 / 14%);
}

input[data-aidos-range]:not(:disabled):active::-webkit-slider-thumb {
  transform: scale(1.14, 0.96);
}

input[data-aidos-range]:focus-visible:not(:where([data-aidos-pointer-focus] *))::-webkit-slider-thumb {
  outline: 2px solid var(--outline);
  outline-offset: 2px;
}

input[data-aidos-range]::-moz-range-track {
  height: 6px;
  border-radius: 999px;
  box-shadow: inset 0 1px 2px rgb(24 34 28 / 12%);
  background: color-mix(in srgb, var(--primary-text) 14%, transparent);
}

input[data-aidos-range]::-moz-range-progress {
  height: 6px;
  border-radius: 999px;
  background: var(--highlight);
}

input[data-aidos-range]::-moz-range-thumb {
  width: 18px;
  height: 14px;
  border-radius: 999px;
  background: var(--light-text);
  border: 0.5px solid color-mix(in srgb, var(--primary-text) 14%, transparent);
  box-shadow:
    0 1px 3px rgb(24 34 28 / 22%),
    0 0.5px 1px rgb(24 34 28 / 12%);
  transition: transform 240ms cubic-bezier(0.34, 1.45, 0.64, 1), box-shadow 150ms ease;
}

input[data-aidos-range]:not(:disabled):active::-moz-range-thumb {
  transform: scale(1.14, 0.96);
}

input[data-aidos-range]:focus-visible:not(:where([data-aidos-pointer-focus] *))::-moz-range-thumb {
  outline: 2px solid var(--outline);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  input[data-aidos-range]::-webkit-slider-thumb,
  input[data-aidos-range]::-moz-range-thumb {
    transition: none;
  }
}

@media (forced-colors: active) {
  input[data-aidos-range]::-webkit-slider-runnable-track,
  input[data-aidos-range]::-moz-range-track {
    background: ButtonText;
  }
  input[data-aidos-range]::-webkit-slider-thumb,
  input[data-aidos-range]::-moz-range-thumb {
    background: Highlight;
    border-color: HighlightText;
  }
}

`;

const backgroundStyles = {
  highlight: {
    backgroundColor: cssVar("--highlight"),
  },
  light: {
    backgroundColor: cssVar("--light-text"),
  },
  dark: {
    backgroundColor: cssVar("--primary-text"),
  },
  warning: {
    backgroundColor: cssVar("--warning"),
  },
  "primary-background": {
    backgroundColor: cssVar("--primary-background"),
  },
  positive: {
    backgroundColor: cssVar("--positive-text"),
  },
  negative: {
    backgroundColor: cssVar("--negative-text"),
  },
  "secondary-background": {
    backgroundColor: cssVar("--secondary-background"),
  },
  divider: {
    backgroundColor: cssVar("--divider"),
  },
  inherit: {
    backgroundColor: "inherit",
  },
};

const colorValues: { [color in Color]: string } = {
  none: "transparent",
  highlight: cssVar("--highlight"),
  light: cssVar("--light-text"),
  dark: cssVar("--primary-text"),
  warning: cssVar("--warning"),
  "primary-background": cssVar("--primary-background"),
  positive: cssVar("--positive-text"),
  negative: cssVar("--negative-text"),
  "secondary-background": cssVar("--secondary-background"),
  divider: cssVar("--divider"),
  inherit: "currentColor",
};

export const getColorValue = (color: Color): string => colorValues[color];

export const getBackground = (color: Color): JSS => {
  return backgroundStyles[color];
};

export const MOBILE = 750;
export const TABLET = 1000;
export const LAPTOP = 1200;

export const MOBILE_MEDIA = `@media (min-width: 0px) and (max-width: ${MOBILE - 1}px)`;
export const TABLET_MEDIA = `@media (min-width: ${MOBILE}px) and (max-width: ${TABLET - 1}px)`;
export const LAPTOP_MEDIA = `@media (min-width: ${TABLET}px) and (max-width: ${LAPTOP - 1}px)`;
export const DESKTOP_MEDIA = `@media (min-width: ${LAPTOP}px)`;

export function mobile(jss: JSS): { [key: string]: JSS } {
  return {
    [MOBILE_MEDIA]: jss,
  };
}

export function tablet(jss: JSS): { [key: string]: JSS } {
  return {
    [TABLET_MEDIA]: jss,
  };
}

export function laptop(jss: JSS): { [key: string]: JSS } {
  return {
    [LAPTOP_MEDIA]: jss,
  };
}

export function desktop(jss: JSS): { [key: string]: JSS } {
  return {
    [DESKTOP_MEDIA]: jss,
  };
}

const textColorStyles = {
  primary: {
    color: cssVar("--primary-text"),
  },
  secondary: {
    color: cssVar("--secondary-text"),
  },
  highlight: {
    color: cssVar("--highlight-text"),
  },
  positive: {
    color: cssVar("--positive-text"),
  },
  warning: {
    color: cssVar("--warning"),
  },
  negative: {
    color: cssVar("--negative-text"),
  },
  subtle: {
    color: cssVar("--subtle-text"),
  },
  light: {
    color: cssVar("--light-text"),
  },
  inverse: {
    color: cssVar("--inverse-text"),
  },
  inherit: {
    color: "inherit",
  },
};

export const getTextColor = (color: TextColor) => {
  return textColorStyles[color];
};

export function getBaseStyles(themes: { light: Theme; dark: Theme }): string[] {
  const css: string[] = [];

  css.push(baseStyles);

  css.push(`:root {
      color-scheme: light;
      ${Object.entries(themes.light)
        .map(([key, value]) => `${key}: ${value};`)
        .join("\n   ")}
    }`);

  css.push(`:root.dark-mode, :root:has(> body.dark-mode), body.dark-mode {
      color-scheme: dark;
      ${Object.entries(themes.dark)
        .map(([key, value]) => `${key}: ${value};`)
        .join("\n    ")}
    }`);

  return css;
}
