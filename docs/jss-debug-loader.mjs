import path from "path";

/**
 * Webpack/Turbopack loader that injects component names into toClassnames() calls.
 * Rewrites `toClassnames(jss)` -> `toClassnames(jss, "Card")` safely across
 * trailing commas, string literals, comments, and existing second arguments.
 */
function injectComponentNames(source, name) {
  const needle = "toClassnames(";
  let result = "";
  let i = 0;

  while (i < source.length) {
    const idx = source.indexOf(needle, i);
    if (idx === -1) {
      result += source.slice(i);
      break;
    }

    // Skip declarations like `function toClassnames(` or identifier suffixes like `mytoClassnames(`.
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

export default function jssDebugLoader(source) {
  if (this.resourcePath.includes(".mdx")) return source;
  if (!source.includes("toClassnames(")) return source;

  const filename = path.basename(
    this.resourcePath,
    path.extname(this.resourcePath),
  );
  return injectComponentNames(source, JSON.stringify(filename));
}
