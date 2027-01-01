import { chromium } from "playwright-core";
import { createServer } from "vite";
import assert from "node:assert/strict";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const server = await createServer({
  server: { host: "127.0.0.1", port: 5188 },
});
await server.listen();
const browser = await chromium.launch(
  process.env.BROWSER_PATH
    ? { executablePath: process.env.BROWSER_PATH }
    : { channel: "msedge" },
);
const url =
  process.env.LENS_URL || server.resolvedUrls.local[0] + "lens/index.html";
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1050 },
    locale: "zh-CN",
  });
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  await page.goto(url);
  page.setDefaultTimeout(6000);
  const click = (sel) => page.locator(sel).click();
  await page.waitForFunction(
    () => document.querySelector("#size").textContent.includes("1440"),
    null,
    { timeout: 20000 },
  );
  async function shot(file) {
    await page.mouse.move(0, 0);
    await page.waitForTimeout(500);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    if (process.argv.includes("--shots"))
      await page.screenshot({ path: "docs/" + file + ".png", fullPage: true });
  }
  await shot("lens");
  const canvas = page.locator("luma-lens canvas");
  await canvas.focus();
  await page.keyboard.press("ArrowRight");
  assert.equal(await page.locator("#value").textContent(), "51%");
  await click("#plus");
  await click("#pan");
  await click("#reset");
  await click("[data-mode=lens]");
  await click("[data-mode=diff]");
  await page.waitForFunction(() =>
    document.querySelector("#detail").textContent.includes("%"),
  );
  await click("#language");
  await page.setViewportSize({ width: 390, height: 844 });
  await click("[data-mode=split]");
  await shot("lens-mobile");
  for (const width of [320, 650, 820, 941, 1071, 1250]) {
    await page.setViewportSize({ width, height: 850 });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      String(width),
    );
  }
  const files = (
    await page.evaluate(() =>
      [0, 22].map((v) => {
        const c = document.createElement("canvas");
        c.width = 2;
        c.height = 2;
        const ctx = c.getContext("2d");
        ctx.fillStyle = "black";
        ctx.fillRect(0, 0, 2, 2);
        ctx.fillStyle = "rgb(" + v + ",0,0)";
        ctx.fillRect(1, 1, 1, 1);
        return c.toDataURL().split(",")[1];
      }),
    )
  ).map((s, i) => ({
    name: i + ".png",
    mimeType: "image/png",
    buffer: Buffer.from(s, "base64"),
  }));
  const requests = [];
  page.on("request", (r) => {
    if (r.url().startsWith("http")) requests.push(r.url());
  });
  await page.locator("#files").setInputFiles(files);
  await page.waitForFunction(
    () => document.querySelector("#size").textContent === "2 × 2 px",
  );
  await click("[data-mode=diff]");
  await page.getByText(/25\.00%/).waitFor();
  await canvas.focus();
  await page.keyboard.press("Shift+ArrowRight");
  await page.getByText(/· 0\.00%/).waitFor();
  assert.deepEqual(requests, []);
  await click("#swap");
  await page.getByText(/25\.00%/).waitFor();
  const pending = page.waitForEvent("download");
  await click("#export");
  const folder = await mkdtemp(resolve(tmpdir(), "lens-"));
  const path = resolve(folder, "local.html");
  await (await pending).saveAs(path);
  const offline = await browser.newPage({
    hasTouch: true,
    viewport: { width: 390, height: 844 },
  });
  offline.on("pageerror", (e) => errors.push(e.message));
  await offline.context().setOffline(true);
  await offline.goto(pathToFileURL(path).href);
  await offline.waitForFunction(
    () =>
      document.querySelector("luma-lens").shadowRoot.querySelector("canvas")
        .width > 1,
    null,
    { timeout: 5000 },
  );
  await offline.locator("[data-mode=split]").tap();
  await offline.locator("canvas").tap({ position: { x: 80, y: 50 } });
  assert(await offline.locator("luma-lens").evaluate((el) => el.position < 30));
  await offline.goto(pathToFileURL(resolve("dist/LumaLens.html")).href);
  await offline.waitForFunction(
    () => document.querySelector("#size")?.textContent.includes("1440"),
    null,
    { timeout: 5000 },
  );
  await offline.locator("#files").setInputFiles(files);
  await offline.waitForFunction(
    () => document.querySelector("#size").textContent === "2 × 2 px",
  );
  const again = offline.waitForEvent("download", { timeout: 5000 });
  await offline.locator("#export").click();
  await (await again).saveAs(resolve(folder, "export.html"));
  assert.deepEqual(errors, []);
  console.log(
    "LumaLens passed: responsive layout, 1/4 pixel change, threshold, no HTTP during comparison, offline export and touch",
  );
} finally {
  await browser.close();
  await server.close();
}
