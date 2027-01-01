// Re-renders the still pictures in public/3d from the live 3D scenes.
// Run it after changing a scene or the brand colour: start the site, then `npm run posters`.
import { writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";

const site = process.env.SITE ?? "http://localhost:3000";
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? "msedge" });
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
await page.addInitScript(() => {
  const original = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, options) {
    return original.call(this, type, { ...options, preserveDrawingBuffer: true });
  };
});
async function render(section, name) {
  const canvas = page.locator(`${section} [data-3d="ready"] canvas`);
  await canvas.waitFor({ timeout: 30_000 });
  // Give demand-rendered scenes time to present the selected layer.
  await page.evaluate(() => new Promise(resolve =>
    requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  ));
  const data = await canvas.evaluate(element => element.toDataURL("image/webp", 0.96));
  await writeFile(new URL(`../public/3d/${name}.webp`, import.meta.url), Buffer.from(data.split(",")[1], "base64"));
}

try {
  await page.goto(site);
  await render("#top", "arm");
  await page.locator("#stack .aspect-square").scrollIntoViewIfNeeded();
  await render("#stack", "robot");
  for (const layer of ["autonomy", "electronics", "mechanical"]) {
    await page.locator(`#tab-${layer}`).click();
    await render("#stack", `robot-${layer}`);
  }
} finally {
  await browser.close();
}
