import { chromium } from "playwright-core";
import { createServer } from "vite";
import assert from "node:assert/strict";
const server = await createServer({
  server: { host: "127.0.0.1", port: 5183 },
});
await server.listen();
let browser;
try {
  browser = await chromium.launch(
    process.env.BROWSER_PATH
      ? { executablePath: process.env.BROWSER_PATH }
      : { channel: "msedge" },
  );
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1050 },
  });
  page.setDefaultTimeout(4500);
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.error(e);
  });
  await page.goto(server.resolvedUrls.local[0]);
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).first().click();
  await page.waitForSelector("canvas");
  async function shot(name) {
    await page.getByRole("status").waitFor({ state: "hidden" });
    await page.mouse.move(0, 0);
    await page.waitForTimeout(450);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    if (process.argv.includes("--shots"))
      await page.screenshot({ path: "docs/" + name + ".png", fullPage: true });
  }
  await shot("dashboard");
  await click("切换明暗主题");
  await shot("light");
  await click("新建项目");
  await page.getByLabel("项目名称").fill("New project");
  await click("保存项目");
  await page.reload();
  await page.getByText("New project").click();
  await page.getByLabel("项目名称").fill("Renamed");
  await click("保存项目");
  await page.keyboard.press("Control+k");
  await page.locator("dialog input").fill("Renamed");
  await page.locator("dialog .result").click();
  await click("删除");
  await click("确认删除");
  assert.equal(await page.getByText("Renamed").count(), 0);
  await click("数据分析");
  await page.getByLabel("统计周期").selectOption("0");
  assert.equal(await page.locator(".row").count(), 7);
  const pending = page.waitForEvent("download");
  await click("导出 CSV");
  assert.equal((await pending).suggestedFilename(), "LumaFrame-7d.csv");
  await click("工作台");
  await page.getByLabel("统计周期").selectOption("1");
  await click("切换明暗主题");
  await page.setViewportSize({ width: 390, height: 844 });
  await shot("mobile");
  await click("展开导航");
  await click("项目管理");
  await page.getByLabel("筛选状态").selectOption("开发中");
  assert.equal(await page.locator("button.table").count(), 1);
  assert.deepEqual(errors, []);
  console.log("Passed");
} finally {
  await browser?.close();
  await server.close();
}
