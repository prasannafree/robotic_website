// Re-renders the still pictures in public/3d from the live 3D scenes.
// Run it after changing a scene or the brand colour: start the site, then `npm run posters`.
import { writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";

const site = process.env.SITE ?? "http://localhost:3000";
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? "msedge" });
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, reducedMotion: "reduce" });
await page.addInitScript(() => {
  const original = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, options) {
    return original.call(this, type, { ...options, preserveDrawingBuffer: true });
  };
});
await page.goto(site);
for (const [section, name] of [["#top", "arm"], ["#stack", "robot"]]) {
  await page.locator(`${section} .aspect-square`).scrollIntoViewIfNeeded();
  await page.locator(`${section} [data-3d="ready"] canvas`).waitFor({ timeout: 30_000 });
  await page.waitForTimeout(1500);
  const data = await page.locator(`${section} canvas`).evaluate((canvas) => canvas.toDataURL("image/webp", 0.9));
  await writeFile(new URL(`../public/3d/${name}.webp`, import.meta.url), Buffer.from(data.split(",")[1], "base64"));
}
await browser.close();
