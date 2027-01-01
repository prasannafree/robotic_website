import { expect, test } from "@playwright/test";

const pages = ["/", "/solutions", "/about", "/contact", "/start-a-project", "/privacy"];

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
  await page.goto("/");
  const scene = page.locator("#top [data-3d]");
  await expect(scene).toHaveAttribute("data-3d", "ready");
  await expect(scene.locator("canvas")).toBeVisible();
  if (isMobile) return;
  await page.mouse.move(150, 250);
  await page.waitForTimeout(2000);
  const left = await scene.screenshot();
  await page.mouse.move(560, 600);
  await page.waitForTimeout(2000);
  expect(left.equals(await scene.screenshot())).toBe(false);
});

test("the 3D robot loads when scrolled to", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#stack canvas")).toHaveCount(0);
  await page.locator("#stack").scrollIntoViewIfNeeded();
  await expect(page.locator("#stack [data-3d]")).toHaveAttribute("data-3d", "ready");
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
