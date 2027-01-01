import { expect, type Page, test } from "@playwright/test";

// 3D starts slowly on computers without a graphics card, so give it longer than other checks.
const sceneTimeout = 25_000;

/** Waits until a section's 3D scene has loaded and fully faded in. */
async function sceneReady(page: Page, section: string) {
  const scene = page.locator(`${section} [data-3d]`);
  await expect(scene).toHaveAttribute("data-3d", "ready", { timeout: sceneTimeout });
  await expect(scene.locator("img")).toHaveCSS("opacity", "0");
  await scene.evaluate((element) => Promise.all(element.getAnimations({ subtree: true }).map((animation) => animation.finished)));
  return scene;
}

/**
 * Counts the pixels that clearly differ between two screenshots. Graphics cards can round the same
 * picture differently by one colour level, so tiny differences don't count as movement.
 */
function changedPixels(page: Page, before: Buffer, after: Buffer) {
  return page.evaluate(async (images) => {
    const [a, b] = await Promise.all(images.map(async (image) => {
      const bitmap = await createImageBitmap(new Blob([Uint8Array.from(atob(image), (char) => char.charCodeAt(0))]));
      const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext("2d")!;
      context.drawImage(bitmap, 0, 0);
      return context.getImageData(0, 0, bitmap.width, bitmap.height);
    }));
    if (a.width !== b.width || a.height !== b.height) throw new Error("The screenshots are different sizes");
    let changed = 0;
    for (let i = 0; i < a.data.length; i += 4) {
      if ([0, 1, 2].some((channel) => Math.abs(a.data[i + channel] - b.data[i + channel]) > 8)) changed++;
    }
    return changed;
  }, [before.toString("base64"), after.toString("base64")]);
}

const pages = ["/", "/solutions", "/projects", "/projects/precision-grip", "/projects/motor-diagnostics", "/projects/aisle-navigation", "/about", "/contact", "/start-a-project", "/privacy"];

for (const path of pages) {
  test(`${path} loads, fits the screen and logs no errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
    await page.goto(path);
    await page.waitForLoadState("load");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}

test("concept and symptom selections carry over into an editable project brief", async ({ page }) => {
  await page.goto("/projects");
  await page.getByRole("link", { name: /Precision gripper/ }).click();
  await page.getByRole("link", { name: "Discuss a similar project" }).click();
  await expect(page.locator("#area")).toHaveValue("mechanical");
  await page.goto("/solutions");
  await page.getByRole("button", { name: /resets or drops/ }).click();
  await page.getByRole("link", { name: "Start a brief" }).click();
  await expect(page.locator("#area")).toHaveValue("electronics");
  await page.locator("#area").selectOption("unsure");
  await expect(page.locator("#area")).toHaveValue("unsure");
});

test("arm inspection explains individual parts and returns to the live view", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/");
  await page.getByRole("button", { name: "Inspect", exact: true }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator("#top img")).toHaveCSS("opacity", "1");
  await page.getByRole("button", { name: "Elbow joint" }).click();
  await expect(page.getByText(/Bending this joint/)).toBeVisible();
  await page.getByRole("button", { name: "3D view" }).click();
  await expect(page.getByRole("button", { name: "Elbow joint" })).toHaveCount(0);
  await sceneReady(page, "#top");
});

test("unknown pages show the not found page", async ({ page }) => {
  const response = await page.goto("/nope");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
});

test("project form reaches the API and confirms", async ({ page }) => {
  await page.goto("/start-a-project");
  await page.getByLabel("Name", { exact: true }).fill("Test Person");
  await page.getByLabel("Email").fill("test@example.com");
  await page.getByLabel("Where is the problem?").selectOption("autonomy");
  await page.getByLabel(/What should the robot do/).fill("It loses its position near glass walls.");
  const saved = page.waitForResponse("**/api/v1/project-requests");
  await page.getByRole("button", { name: "Send request" }).click();
  expect((await saved).status()).toBe(201);
  await expect(page.getByText("Request sent")).toBeVisible();
});

test("every solution in the project form is accepted by the API", async ({ page, request }) => {
  await page.goto("/start-a-project");
  const areas = await page.locator("#area option:not([disabled])").evaluateAll((all) => all.map((o) => (o as HTMLOptionElement).value));
  expect(areas.length).toBeGreaterThan(1);
  for (const area of areas) {
    const response = await request.post("/api/v1/project-requests", {
      data: { name: "Test", email: "test@example.com", company: "", area, description: "Test" },
    });
    expect(response.status(), area).toBe(201);
  }
});

test("contact form shows the API's message beside the field", async ({ page }) => {
  await page.goto("/contact");
  await page.getByLabel("Name", { exact: true }).fill("Test Person");
  await page.getByLabel("Email").fill("test@host"); // passes the browser's check, not the API's
  await page.getByLabel("Message").fill("Hello");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Enter an email address like name@example.com.")).toBeVisible();
  await expect(page.getByLabel("Email")).toBeFocused();
  await expect(page.getByLabel("Message")).toHaveValue("Hello");
});

test("contact form keeps the text when the API is down", async ({ page }) => {
  await page.route("**/api/v1/contact", (route) => route.abort());
  await page.goto("/contact");
  await page.getByLabel("Name", { exact: true }).fill("Test Person");
  await page.getByLabel("Email").fill("test@example.com");
  await page.getByLabel("Message").fill("Hello");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText(/couldn't send your message/)).toBeVisible();
  await expect(page.getByLabel("Message")).toHaveValue("Hello");
});

test("stack explorer works with the keyboard", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("tab", { name: "Software stack" }).focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("tab", { name: "Autonomy & perception" })).toBeFocused();
  await expect(page.getByRole("tabpanel").getByRole("heading", { name: "Autonomy & perception" })).toBeVisible();
});

test("mobile menu opens, navigates and closes", async ({ page, isMobile }) => {
  test.skip(!isMobile, "mobile only");
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("navigation", { name: "Mobile" }).getByRole("link", { name: "Solutions" }).click();
  await expect(page).toHaveURL(/solutions/);
  await expect(page.getByRole("button", { name: "Open menu" })).toBeVisible();
});

test("the 3D arm loads and follows the mouse", async ({ page, isMobile }) => {
  test.setTimeout(60_000);
  await page.goto("/");
  const scene = await sceneReady(page, "#top");
  await expect(scene.locator("canvas")).toBeVisible();
  if (isMobile) return;
  const rect = (await scene.boundingBox())!;
  await page.mouse.move(rect.x + rect.width * 0.2, rect.y + rect.height * 0.35);
  await page.waitForTimeout(2000);
  const left = await scene.screenshot();
  await page.mouse.move(rect.x + rect.width * 0.8, rect.y + rect.height * 0.7);
  await page.waitForTimeout(2000);
  expect(await changedPixels(page, left, await scene.screenshot())).toBeGreaterThan(1000);
});

test("the 3D robot loads when scrolled to", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/");
  await expect(page.locator("#stack canvas")).toHaveCount(0);
  await page.locator("#stack").scrollIntoViewIfNeeded();
  await sceneReady(page, "#stack");
});

test("reduced motion holds the arm still and keeps the layers selectable", async ({ page }) => {
  test.setTimeout(90_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const scene = await sceneReady(page, "#top");
  const still = await scene.screenshot();
  await scene.hover();
  await page.waitForTimeout(300);
  expect(await changedPixels(page, still, await scene.screenshot())).toBe(0);
  await page.locator("#stack").scrollIntoViewIfNeeded();
  const robot = (await sceneReady(page, "#stack")).locator("canvas");
  const first = await robot.screenshot();
  await page.getByRole("tab", { name: "Mechanical hardware" }).click();
  await expect(page.getByRole("tabpanel").getByRole("heading", { name: "Mechanical hardware" })).toBeVisible();
  await expect.poll(async () => changedPixels(page, first, await robot.screenshot())).toBeGreaterThan(1000);
});

test("still pictures stay when 3D is unavailable", async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto("/");
  for (const section of ["#top", "#stack"]) {
    await page.locator(`${section} [data-3d]`).scrollIntoViewIfNeeded();
    await expect(page.locator(`${section} [data-3d="flat"] img`)).toBeVisible();
    await expect(page.locator(`${section} canvas`)).toHaveCount(0);
  }
  await page.getByRole("tab", { name: "Electronics & firmware" }).click();
  const poster = page.locator("#stack img");
  await expect(poster).toHaveAttribute("src", "/3d/robot-electronics.webp");
  await expect.poll(() => poster.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
});

test("security headers are set", async ({ request }) => {
  const headers = (await request.get("/")).headers();
  expect(headers["content-security-policy"]).toContain("default-src 'self'");
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(headers["content-security-policy"]).not.toContain("unsafe-eval");
  expect(headers["strict-transport-security"]).toContain("max-age=");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-powered-by"]).toBeUndefined();
});
