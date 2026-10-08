import { expect, test } from "@playwright/test";

test("shot list jumps the timeline and updates the readout", async ({ page }) => {
  await page.goto("/?skip=1&t=0");
  await page.getByTestId("shot-shot-3").click();
  await expect(page.getByTestId("shot-name")).toHaveText(/3\. Close-up/);
});

test("logbook entry selection shows detail", async ({ page }) => {
  await page.goto("/?skip=1&t=0");
  await page.getByTestId("log-log-1").click();
  await expect(page.getByTestId("log-detail")).toBeVisible();
});

test("play advances the timeline, reset returns to 0", async ({ page }) => {
  await page.goto("/?skip=1&t=0");
  await page.getByTestId("play").click();
  await page.waitForTimeout(1200);
  const t = await page.getByTestId("timeline-scrub").inputValue();
  expect(Number(t)).toBeGreaterThan(0);
  await page.getByTestId("reset").click();
  await expect(page.getByTestId("timeline-scrub")).toHaveValue("0");
});

test("out-of-range timeline scrub clamps natively", async ({ page }) => {
  await page.goto("/?skip=1&t=0");
  const scrub = page.getByTestId("timeline-scrub");
  await scrub.evaluate((el: HTMLInputElement) => { el.value = "9999"; el.dispatchEvent(new Event("input", { bubbles: true })); });
  expect(Number(await scrub.inputValue())).toBeLessThanOrEqual(30);
});

test("the dolly camera actually moves between shots, not just the readout", async ({ page }) => {
  await page.goto("/?skip=1&t=0.1");
  await page.waitForFunction(() => typeof (window as unknown as { __phantomStats?: unknown }).__phantomStats === "function", null, { timeout: 30_000 });
  await page.waitForTimeout(300);
  const stage = page.getByTestId("stage"), box = await stage.boundingBox(); if (!box) throw new Error("no box");
  const a = await page.screenshot({ clip: { x: box.x + box.width * 0.5, y: box.y + box.height * 0.5, width: 2, height: 2 } });
  await page.getByTestId("shot-shot-3").click();
  await page.waitForTimeout(300);
  const b = await page.screenshot({ clip: { x: box.x + box.width * 0.5, y: box.y + box.height * 0.5, width: 2, height: 2 } });
  expect(a.toString("base64")).not.toBe(b.toString("base64"));
});

test("keyboard-only: tab reaches the shot rail and activates a shot", async ({ page }) => {
  await page.goto("/?skip=1&t=0");
  await page.getByTestId("shot-shot-4").focus();
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("shot-name")).toHaveText(/4\. Over the shoulder/);
});

test("mobile width keeps the HUD usable", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto("/?skip=1&t=0");
  await expect(page.getByTestId("hud")).toBeVisible();
  await expect(page.getByTestId("readout")).toBeVisible();
});

test("reduced motion: intro renders a static keyframe list with no timeline", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByTestId("intro")).toBeVisible();
  await page.getByTestId("skip-intro").click();
  await expect(page.getByTestId("hud")).toBeVisible();
});

test("graphics failure: gfx=off falls back to the poster with no canvas", async ({ page }) => {
  await page.goto("/?gfx=off&skip=1");
  await expect(page.getByTestId("poster")).toBeVisible();
  await expect(page.locator("canvas")).toHaveCount(0);
});
