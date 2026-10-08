import { expect, test } from "@playwright/test";
const STARTS = [0.1, 6.1, 13.1, 18.1, 23.1];
for (let i = 0; i < STARTS.length; i++) {
  test(`visual: shot-${i + 1}`, async ({ page }) => {
    await page.goto(`/?gfx=off&skip=1&t=${STARTS[i]}`); await page.addStyleTag({ content: "*{animation:none!important;transition:none!important}" });
    await expect(page.getByTestId("hud")).toBeVisible(); await page.waitForTimeout(300);
    await expect(page).toHaveScreenshot(`shot-${i + 1}.png`, { maxDiffPixelRatio: 0.05 });
  });
}
