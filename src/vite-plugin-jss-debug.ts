import path from "node:path";

function injectComponentNames(source: string, name: string): string {
  const needle = "toClassnames(";
  let result = "";
  let i = 0;

  while (i < source.length) {
    const idx = source.indexOf(needle, i);
    if (idx === -1) {
      result += source.slice(i);
      break;
    }

    const prev = idx > 0 ? source[idx - 1] : "";
    const before = source.slice(Math.max(0, idx - 12), idx);
    if (/[A-Za-z0-9_$]/.test(prev) || /\bfunction\s+$/.test(before)) {
      result += source.slice(i, idx + needle.length);
      i = idx + needle.length;
      continue;
    }

    result += source.slice(i, idx + needle.length);
    i = idx + needle.length;

    let depth = 1;
    let j = i;
    let quote = "";
    let topLevelCommas = 0;
    while (j < source.length && depth > 0) {
      const ch = source[j];
      const next = source[j + 1];
      if (quote) {
        if (ch === "\\" && j + 1 < source.length) {
          j += 2;
          continue;
        }
        if (ch === quote) quote = "";
        j++;
        continue;
      }
      if (ch === "/" && next === "/") {
        j += 2;
        while (j < source.length && source[j] !== "\n") j++;
        continue;
      }
      if (ch === "/" && next === "*") {
        j += 2;
        while (
          j < source.length &&
          !(source[j] === "*" && source[j + 1] === "/")
        )
          j++;
        j += 2;
        continue;
      }
      if (ch === '"' || ch === "'" || ch === "`") {
        quote = ch;
        j++;
        continue;
      }
      if (ch === "(" || ch === "[" || ch === "{") depth++;
      else if (ch === ")" || ch === "]" || ch === "}") depth--;
      else if (ch === "," && depth === 1) topLevelCommas++;
      if (depth > 0) j++;
    }

    const rawArgs = source.slice(i, j);
    const trimmed = rawArgs.replace(/,\s*$/, "");
    const hadTrailingComma = trimmed.length !== rawArgs.length;
    const effectiveCommas = hadTrailingComma
      ? topLevelCommas - 1
      : topLevelCommas;
    if (effectiveCommas >= 1 || !trimmed.trim()) {
      result += rawArgs;
    } else {
      result += `${trimmed}, ${name}`;
    }
    i = j;
  }

  return result;
}

/**
 * Vite plugin that enables JSS debug tooling:
 * 1. Injects component names into toClassnames() calls.
 * 2. Configures the custom JSX dev runtime for component boundary comments.
 */
export default function jssDebug() {
  return [
    {
      name: "jss-debug-jsx",
      config(_config: unknown, { command }: { command: string }) {
        return {
          oxc: {
            jsx: {
              runtime: "automatic",
              development: command === "serve",
              importSource: "aidos-ui",
            },
          },
        };
      },
    },
    {
      name: "jss-debug-classnames",
      enforce: "pre" as const,

      transform(code: string, id: string) {
        if (id.includes("node_modules")) return;
        if (!id.match(/\.[jt]sx?$/)) return;
        if (!code.includes("toClassnames(")) return;

        const filename = path.basename(id, path.extname(id));
        return {
          code: injectComponentNames(code, JSON.stringify(filename)),
          map: null,
        };
      },
    },
  ];
}
