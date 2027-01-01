import { defineConfig, devices } from "@playwright/test";

// Starts the API and a production build of the site on their own ports,
// so it never touches the servers or database you are working with. Uses the browser already on your computer:
// set PW_CHANNEL=chrome to use Chrome instead of Edge.
const channel = process.env.PW_CHANNEL ?? "msedge";

// Draw 3D on the graphics card. Without one, drawing is much slower: run the tests one at a time with --workers=1.
const launchOptions = { args: ["--enable-gpu", "--ignore-gpu-blocklist"] };

export default defineConfig({
  testDir: "./tests",
  timeout: 20_000,
  fullyParallel: true,
  workers: 4,
  reporter: "list",
  use: { baseURL: "http://localhost:3100", channel, launchOptions },
  projects: [
    { name: "desktop", use: { viewport: { width: 1280, height: 800 } } },
    { name: "mobile", use: { ...devices["Pixel 7"], channel } },
  ],
  webServer: [
    {
      command: "go -C ../api run ./cmd/api",
      url: "http://localhost:8180/api/v1/health",
      env: { PORT: "8180", RATE_LIMIT_PER_MINUTE: "1000", DATABASE_URL: "" },
    },
    {
      command: "npm run build && npx next start -p 3100",
      url: "http://localhost:3100",
      env: { API_URL: "http://localhost:8180" },
    },
  ],
});
