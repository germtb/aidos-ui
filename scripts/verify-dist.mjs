import fs from "node:fs";

const required = [
  "dist/index.js",
  "dist/index.d.ts",
  "dist/icons/index.js",
  "dist/icons/index.d.ts",
  "dist/jsx-runtime.js",
  "dist/jsx-runtime.d.ts",
  "dist/jsx-dev-runtime.js",
  "dist/jsx-dev-runtime.d.ts",
  "dist/vite-plugin-jss-debug.js",
  "dist/vite-plugin-jss-debug.d.ts",
];

for (const file of required) {
  if (!fs.existsSync(file) || fs.statSync(file).size === 0) {
    console.error(`prepack check failed: missing or empty ${file}`);
    process.exit(1);
  }
}

const iconJs = fs
  .readdirSync("dist/icons")
  .filter((name) => name.endsWith(".js"));
if (iconJs.length < 1000) {
  console.error(
    `prepack check failed: expected >1000 icon JS modules, found ${iconJs.length}`,
  );
  process.exit(1);
}
