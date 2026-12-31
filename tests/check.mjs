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
  await page.goto(process.env.PREVIEW_URL || server.resolvedUrls.local[0]);
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).first().click();
  await page.waitForSelector("canvas", { timeout: 15000 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  async function shot(name) {
    await page.getByRole("status").waitFor({ state: "hidden" });
    await page.mouse.move(0, 0);
    await page.waitForTimeout(450);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    if (process.argv.includes("--shots") || process.argv.includes("--" + name))
      await page.screenshot({ path: "docs/" + name + ".png", fullPage: true });
  }
  await shot("dashboard");
  if (process.argv.includes("--sample")) {
    const sample = page.waitForEvent("download", { timeout: 20000 });
    await click("导出整页");
    await (await sample).saveAs("dist/LumaFrame-offline.html");
    await page.getByRole("status").waitFor({ state: "hidden" });
  }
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
  await click("下一页");
  assert.equal(await page.locator(".row").count(), 10);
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
  await page.locator(".keys button").first().click();
  assert.equal(await page.locator(".ring strong").innerText(), "54,029");
  await page.locator(".plot").focus();
  await page.keyboard.press("End");
  assert.equal(await page.locator(".plot").getAttribute("aria-valuenow"), "30");
  await click("展开导航");
  await click("项目管理");
  await page.getByLabel("筛选状态").selectOption("开发中");
  assert.equal(await page.locator("button.table").count(), 1);
  await page.getByLabel("搜索项目").fill("missing");
  await click("清除筛选");
  assert.equal(await page.locator("button.table").count(), 4);
  await click("看板视图");
  await page.getByLabel("更改状态 LumaDrop").selectOption("运行中");
  await page.reload();
  assert.equal(
    await page.getByLabel("更改状态 LumaDrop").inputValue(),
    "运行中",
  );
  await page.getByLabel("更改状态 LumaDrop").selectOption("开发中");
  await page.setViewportSize({ width: 1366, height: 820 });
  await shot("board");
  await click("组件库");
  await shot("studio");
  await page.getByLabel("显示文字").fill("下载量 <示例> & 测试");
  await click("代码");
  assert.match(
    await page.getByLabel("HTML 代码").inputValue(),
    /&lt;示例&gt; &amp;/,
  );
  const html = page.waitForEvent("download");
  await click("下载");
  const path = await (await html).path();
  const { readFile } = await import("node:fs/promises");
  const demo = await browser.newPage();
  await demo.setContent(await readFile(path, "utf8"));
  assert.equal(
    await demo.locator("body span").first().innerText(),
    "下载量 <示例> & 测试",
  );
  await demo.close();
  await click("预览");
  await click("加入页面");
  assert.equal(await page.locator(".catalog button").count(), 18);
  for (const button of await page.locator(".catalog button").all()) {
    await button.click();
    await page
      .frameLocator(".stage iframe")
      .locator("body > *")
      .first()
      .waitFor({ timeout: 5000 });
  }
  await click("操作按钮");
  await click("状态标签");
  await click("加入页面");
  await click("上移第2项");
  await click("编辑第1项");
  await page.getByLabel("显示文字").fill("运行中 ✓");
  await click("更新第1项");
  await click("预览页面");
  await page
    .frameLocator(".composer iframe")
    .getByText("运行中 ✓", { exact: true })
    .waitFor();
  const assembled = page.waitForEvent("download");
  await click("导出组合页");
  const assembledHtml = await readFile(await (await assembled).path(), "utf8");
  assert(assembledHtml.indexOf("运行中") < assembledHtml.indexOf("下载量"));
  await click("返回编排");
  await page.setViewportSize({ width: 320, height: 780 });
  await page.getByLabel("选择组件").selectOption("7");
  await shot("compact");
  await page.setViewportSize({ width: 1366, height: 820 });
  await click("工作台");
  await click("新建项目");
  await page.getByLabel("项目名称").fill("LocalOnly-Project");
  await click("保存项目");
  await click("切换明暗主题");
  await page.getByLabel("统计周期").selectOption("0");
  const full = page.waitForEvent("download", { timeout: 20000 });
  await click("导出整页");
  const { pathToFileURL } = await import("node:url");
  const { resolve } = await import("node:path");
  const { mkdtemp } = await import("node:fs/promises");
  const { tmpdir } = await import("node:os");
  const folder = await mkdtemp(resolve(tmpdir(), "lumaframe-test-"));
  const file = resolve(folder, "test.html");
  await (await full).saveAs(file);
  const offline = await browser.newPage();
  offline.on("pageerror", (e) => {
    console.error(e);
    errors.push(e.message);
  });
  await offline.context().setOffline(true);
  await offline.goto(pathToFileURL(file).href);
  await offline.locator(".light canvas").waitFor({ timeout: 5000 });
  assert.equal(await offline.getByLabel("统计周期").inputValue(), "0");
  assert(!(await readFile(file, "utf8")).includes("LocalOnly-Project"));
  await offline.getByRole("button", { name: "组件库", exact: true }).click();
  await offline.getByRole("button", { name: "折叠面板", exact: true }).click();
  await offline.frameLocator(".stage iframe").locator("summary").click();
  assert(
    await offline
      .frameLocator(".stage iframe")
      .locator("details")
      .evaluate((el) => el.open),
  );
  const second = offline.waitForEvent("download", { timeout: 5000 });
  await offline.getByRole("button", { name: "导出整页" }).click();
  await (await second).saveAs(resolve(folder, "again.html"));
  await offline.goto(pathToFileURL(resolve(folder, "again.html")).href);
  await offline.locator(".catalog").waitFor({ timeout: 5000 });
  await offline.close();
  console.log("Offline HTML passed");
  const touch = await browser.newPage({
    hasTouch: true,
    viewport: { width: 360, height: 780 },
  });
  await touch.goto(page.url().split("#")[0]);
  await touch.locator(".plot").tap();
  await touch.waitForSelector(".marker");
  for (const width of [320, 390, 768, 912, 1024, 1280]) {
    await touch.setViewportSize({ width, height: 780 });
    assert(
      await touch.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      String(width),
    );
  }
  assert.deepEqual(errors, []);
  console.log("Passed");
} finally {
  await browser?.close();
  await server.close();
}
