import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";
import { build } from "tsup";
import { chromium } from "playwright-core";

let browser;
let directory;

before(async () => {
  directory = await mkdtemp(path.join(os.tmpdir(), "aidos-workspace-"));
  await build({
    config: false,
    entry: ["tests/fixtures/Workspace.tsx"],
    tsconfig: "tsconfig.build.json",
    outDir: directory,
    format: ["iife"],
    platform: "browser",
    noExternal: [/.*/],
    define: { "process.env.NODE_ENV": '"development"' },
    silent: true,
  });
  browser = await chromium.launch({ channel: "chrome", headless: true });
});

after(async () => {
  await browser?.close();
  if (directory) await rm(directory, { recursive: true });
});

async function fixture() {
  const page = await browser.newPage({
    viewport: { width: 1000, height: 600 },
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("**/*", (route) => route.abort());
  await page.setContent('<!doctype html><div id="root"></div>');
  await page.addScriptTag({
    path: path.join(directory, "Workspace.global.js"),
  });
  return page;
}

test("external visibility and the shell toggle share state without losing drafts", async () => {
  const page = await fixture();
  await page
    .getByRole("textbox", { name: "Navigation draft" })
    .fill("Keep navigation");
  await page
    .getByRole("textbox", { name: "Document draft" })
    .fill("Keep document");
  await page.getByRole("button", { name: "Toggle externally" }).click();
  await page
    .getByRole("textbox", { name: "Navigation draft" })
    .waitFor({ state: "hidden" });
  await page.getByRole("button", { name: "Show navigation" }).click();
  await page.getByText("Navigation open", { exact: true }).waitFor();
  assert.equal(
    await page.getByRole("textbox", { name: "Navigation draft" }).inputValue(),
    "Keep navigation",
  );
  assert.equal(
    await page.getByRole("textbox", { name: "Document draft" }).inputValue(),
    "Keep document",
  );
  await page.getByRole("button", { name: "Select file" }).click();
  assert.equal(
    await page.locator("[data-aidos-workspace]").getAttribute("data-mode"),
    "docked",
  );
  await page.getByRole("button", { name: "Hide navigation" }).click();
  await page.getByText("Navigation closed", { exact: true }).waitFor();
  await page.close();
});

test("controlled floating navigation dismisses and restores focus without reopening on resize", async () => {
  const page = await fixture();
  await page.getByRole("button", { name: "Hide navigation" }).click();
  await page.setViewportSize({ width: 640, height: 600 });
  await page.getByRole("button", { name: "Show navigation" }).click();
  await page.getByRole("dialog", { name: "Files" }).waitFor();
  await page.evaluate(() => {
    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape") event.preventDefault();
    });
  });
  await page.keyboard.press("Escape");
  await page.getByText("Navigation closed", { exact: true }).waitFor();
  assert.ok(
    await page
      .getByRole("button", { name: "Show navigation" })
      .evaluate((button) => button === document.activeElement),
  );
  await page.getByRole("button", { name: "Show navigation" }).click();
  await page.getByRole("button", { name: "Select file" }).click();
  await page.getByText("Navigation closed", { exact: true }).waitFor();
  await page.setViewportSize({ width: 1000, height: 600 });
  assert.equal(
    await page.getByRole("textbox", { name: "Navigation draft" }).isVisible(),
    false,
  );
  await page.close();
});

function overlaps(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

test("rail and titleBarInset avoid traffic lights and keep toggle stationary across states", async () => {
  const page = await fixture();
  await page.getByRole("button", { name: "Toggle titlebar inset" }).click();

  const workspace = page.locator("[data-aidos-workspace]");
  const wsBox = await workspace.boundingBox();
  // macOS Electron trafficLightPosition: { x: 18, y: 21 } (3 x 12px buttons, 8px gap -> x: 18..70, y: 21..33)
  const trafficLights = {
    x: wsBox.x + 18,
    y: wsBox.y + 21,
    width: 52,
    height: 12,
  };

  const toggle = page.getByRole("button", {
    name: /Hide navigation|Show navigation/,
  });
  const title = page
    .locator("[data-aidos-workspace-navigation-header] span")
    .first();
  const card = page.locator("[data-aidos-workspace-navigation]");
  const railItem = page.locator("[data-test-rail-item]");
  const floatingPill = page
    .locator("[data-aidos-pane-header] > div > div")
    .first();
  const docHeadline = page.getByText("Document title", { exact: true });

  // 1. Desktop docked: unified full-height card encloses traffic lights cleanly; title, rail, and toggle never overlap.
  const dockedToggle = await toggle.boundingBox();
  const dockedTitle = await title.boundingBox();
  const dockedCard = await card.boundingBox();
  const dockedRail = await railItem.boundingBox();
  assert.equal(
    Math.round(dockedCard.x - wsBox.x),
    8,
    "unified navigation card starts at left inset behind traffic lights",
  );
  assert.equal(
    Math.round(dockedCard.y - wsBox.y),
    8,
    "navigation card stays full height from top",
  );
  assert.equal(
    overlaps(trafficLights, dockedToggle),
    false,
    "traffic lights clear toggle",
  );
  assert.equal(
    overlaps(trafficLights, dockedTitle),
    false,
    "traffic lights clear title",
  );
  assert.equal(
    overlaps(trafficLights, dockedRail),
    false,
    "traffic lights clear integrated rail items",
  );
  assert.equal(
    overlaps(dockedToggle, dockedTitle),
    false,
    "toggle clears navigation title",
  );

  // 2. Desktop collapsed: toggle stays 0px stationary; floating toolbar & headline clear traffic lights & toggle.
  await toggle.click();
  const collapsedToggle = await toggle.boundingBox();
  const collapsedPill = await floatingPill.boundingBox();
  const collapsedHeadline = await docHeadline.boundingBox();
  assert.equal(
    Math.round(collapsedToggle.x - dockedToggle.x),
    0,
    "toggle x stationary on collapse",
  );
  assert.equal(
    Math.round(collapsedToggle.y - dockedToggle.y),
    0,
    "toggle y stationary on collapse",
  );
  assert.equal(
    overlaps(trafficLights, collapsedPill),
    false,
    "collapsed toolbar clears traffic lights",
  );
  assert.equal(
    overlaps(collapsedToggle, collapsedHeadline),
    false,
    "collapsed headline clears toggle",
  );

  // 3. Compact collapsed & open: toggle stays 0px stationary; traffic lights & toggle clear title and toolbar.
  await page.setViewportSize({ width: 640, height: 600 });
  const wsCompact = await workspace.boundingBox();
  const compactLights = {
    x: wsCompact.x + 18,
    y: wsCompact.y + 21,
    width: 52,
    height: 12,
  };
  const compactClosedToggle = await toggle.boundingBox();
  const compactPill = await floatingPill.boundingBox();
  const compactHeadline = await docHeadline.boundingBox();
  assert.equal(
    Math.round(
      compactClosedToggle.x - wsCompact.x - (dockedToggle.x - wsBox.x),
    ),
    0,
    "toggle x stationary in compact",
  );
  assert.equal(
    Math.round(
      compactClosedToggle.y - wsCompact.y - (dockedToggle.y - wsBox.y),
    ),
    0,
    "toggle y stationary in compact",
  );
  assert.equal(
    overlaps(compactLights, compactPill),
    false,
    "compact toolbar clears traffic lights",
  );
  assert.equal(
    overlaps(compactClosedToggle, compactHeadline),
    false,
    "compact headline clears toggle",
  );

  await toggle.click();
  const compactOpenToggle = await toggle.boundingBox();
  const compactTitle = await title.boundingBox();
  const compactRail = await railItem.boundingBox();
  assert.equal(
    Math.round(compactOpenToggle.x - compactClosedToggle.x),
    0,
    "toggle x stationary opening drawer",
  );
  assert.equal(
    overlaps(compactLights, compactTitle),
    false,
    "compact title clears traffic lights",
  );
  assert.equal(
    overlaps(compactLights, compactRail),
    false,
    "compact rail clears traffic lights",
  );
  assert.equal(
    overlaps(compactOpenToggle, compactTitle),
    false,
    "compact title clears toggle",
  );

  await page.close();
});
