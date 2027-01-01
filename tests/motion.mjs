import { chromium } from "playwright-core";
import { createServer } from "vite";
import assert from "node:assert/strict";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const dir = await mkdtemp(resolve(tmpdir(), "motion-test-"));
const server = await createServer({
  server: { host: "127.0.0.1", port: 5187 },
});
await server.listen();
const browser = await chromium.launch(
  process.env.BROWSER_PATH
    ? { executablePath: process.env.BROWSER_PATH }
    : { channel: "msedge" },
);
const url =
  process.env.MOTION_URL || server.resolvedUrls.local[0] + "motion/index.html";
const errors = [];
function monitor(p) {
  p.setDefaultTimeout(5000);
  p.on("pageerror", (e) => {
    console.error(e);
    errors.push(e.message);
  });
}
const local = (name) => pathToFileURL(resolve(name)).href;
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1050 },
    locale: "zh-CN",
  });
  monitor(page);
  await page.goto(url);
  const loc = (s) => page.locator(s);
  await loc("luma-dock button").first().waitFor();
  async function shot(name) {
    await page.mouse.move(0, 0);
    await page.waitForTimeout(560);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    if (process.argv.includes("--shots"))
      await page.screenshot({ path: "docs/" + name + ".png", fullPage: true });
  }
  await shot("motion");
  const deck = loc("luma-deck");
  await deck.locator("button").last().click();
  assert.equal(await deck.evaluate((el) => el.index), 1);
  await page.keyboard.press("ArrowLeft");
  assert.equal(await deck.evaluate((el) => el.index), 0);
  const box = await deck.locator(".track").boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + 91);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 - 80, box.y + 91, { steps: 7 });
  await page.mouse.up();
  assert.equal(await deck.evaluate((el) => el.index), 1);
  const editor = loc("luma-gradient");
  await editor.locator(".cycle").click();
  await editor.locator(".angle input").press("ArrowRight");
  assert.equal(
    await editor.evaluate((el) => el.value),
    "linear-gradient(121deg, #002b75, #00c4bb 50%, #daff80)",
  );
  const flip = loc("luma-flip");
  await flip.locator(".plus").click();
  assert.equal(await flip.evaluate((el) => el.remaining), 1560);
  await flip.locator(".reset").click();
  assert.equal(await flip.evaluate((el) => el.remaining), 1500);
  await flip.evaluate((el) => {
    el.setAttribute("seconds", "1");
    el.addEventListener("finish", () => (el.dataset.finished = "yes"));
    el.start();
    el.pause();
  });
  assert.equal(await flip.evaluate((el) => el.running), false);
  await flip.locator(".toggle").click();
  await page.waitForFunction(
    () => document.querySelector("luma-flip").dataset.finished === "yes",
  );
  assert.equal(await flip.evaluate((el) => el.remaining), 0);
  const chart = loc("luma-trend");
  await chart.locator("button").last().click();
  await chart.locator("svg").press("Home");
  assert.equal(await chart.locator("time").textContent(), "06/01");
  await chart.evaluate((el) => {
    el.data = [
      { label: "a", value: 0 },
      { label: "b", value: 0 },
    ];
  });
  assert.equal(await chart.locator("time").textContent(), "b");
  assert(!(await chart.locator(".line").getAttribute("d")).includes("NaN"));
  const dock = loc("luma-dock button");
  await dock.nth(2).hover();
  await page.waitForFunction(
    () =>
      parseFloat(
        document
          .querySelector("luma-dock")
          .shadowRoot.querySelectorAll("button")[2]
          .style.getPropertyValue("--k"),
      ) > 1.25,
  );
  await dock.nth(2).click();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  assert.equal(await loc(".dock output").textContent(), "Files");
  await loc("luma-island .head").click();
  await loc("luma-island .pause").click();
  assert.equal(
    await loc("luma-island").evaluate((el) => el.current.paused),
    true,
  );
  await loc(".message").click();
  assert.equal(await loc("luma-island").evaluate((el) => el.length), 2);
  await loc(".next").click();
  assert.equal(
    await loc("luma-island").evaluate((el) => el.current.type),
    "info",
  );
  await loc("luma-glass-switch button").click();
  assert(await loc("luma-glass-range input").isDisabled());
  await loc("luma-glass-button button").click();
  assert.equal(await loc(".glass output").textContent(), "70%");
  await loc(".color").click();
  assert.equal(await loc("luma-flow").getAttribute("palette"), "ember");
  await loc(".play").click();
  await page.waitForTimeout(130);
  const frame = () => loc("canvas").evaluate((c) => c.toDataURL());
  const image = await frame();
  await page.waitForTimeout(100);
  assert.equal(image === (await frame()), true);
  await loc(".play").click();
  await page.waitForTimeout(240);
  assert.notEqual(image === (await frame()), true);
  const offline = await browser.newPage({
    hasTouch: true,
    viewport: { width: 390, height: 844 },
    locale: "en-US",
    reducedMotion: "reduce",
  });
  monitor(offline);
  await offline.context().setOffline(true);
  await offline.goto(local("dist/LumaMotion.html"));
  await offline.locator("luma-dock button").first().tap();
  assert.equal(await offline.locator(".dock output").textContent(), "Explore");
  await offline.locator("luma-deck button").first().tap();
  assert.equal(
    await offline.locator("luma-deck").evaluate((el) => el.index),
    2,
  );
  await offline.locator("luma-trend button").nth(1).tap();
  assert.equal(
    await offline.locator("luma-trend svg").getAttribute("aria-valuemax"),
    "14",
  );
  for (const id of [
    "deck",
    "gradient",
    "flip",
    "trend",
    "dock",
    "island",
    "flow",
    "glass",
  ]) {
    await loc("[data-edit=" + id + "]").click();
    await loc("dialog[open]").waitFor();
    if (id === "island") {
      await loc("select[data-key=expanded]").selectOption("expanded");
      assert(
        await loc("#mount luma-island").evaluate((el) =>
          el.hasAttribute("expanded"),
        ),
      );
    }
    if (id === "gradient") await loc("#mount .cycle").click();
    if (id === "deck") await loc("#mount button").last().click();
    if (id === "trend") await loc("#mount button").last().click();
    const range = loc(".fields input,.fields select").first();
    await range.focus();
    await page.keyboard.press("ArrowLeft");
    const v = await range.inputValue();
    assert(
      (await loc("dialog textarea[aria-label=HTML]").inputValue()).includes(v),
    );
    for (const type of ["js", "html"]) {
      const pending = page.waitForEvent("download");
      await loc("#" + type).click();
      const file = await pending;
      const path = resolve(dir, file.suggestedFilename());
      await file.saveAs(path);
      if (type === "js") {
        const js = await readFile(path, "utf8");
        assert(js.includes("MIT License"));
        const embed = await loc(
          "dialog textarea[aria-label=HTML]",
        ).inputValue();
        assert(embed.length < 800);
        await offline.goto("about:blank");
        await offline.setContent(
          "<body>" +
            embed.replace(
              '<script src="./luma-' + id + '.js"></script>',
              () => "<script>" + js + "</script>",
            ) +
            "</body>",
        );
        assert(
          await offline.locator("luma-" + id).evaluate((el) => !!el.shadowRoot),
        );
        continue;
      }
      await offline.goto(local(path));
      await offline.waitForFunction(
        (id) => !!document.querySelector("luma-" + id)?.shadowRoot,
        id,
      );
      if (id === "gradient")
        assert(
          (
            await offline.locator("luma-gradient").evaluate((el) => el.value)
          ).includes("#002b75"),
        );
      if (id === "deck")
        assert.equal(
          await offline.locator("luma-deck").evaluate((el) => el.index),
          1,
        );
      if (id === "trend")
        assert.equal(
          await offline.locator("luma-trend").getAttribute("days"),
          v,
        );
      assert(
        await offline.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    }
    await loc("#close").click();
    await loc("dialog").waitFor({ state: "hidden" });
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await loc("#lang").click();
  await page.setViewportSize({ width: 390, height: 844 });
  await shot("motion-mobile");
  for (const width of [320, 375, 768, 812, 1024, 1366]) {
    await page.setViewportSize({ width, height: 850 });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      String(width),
    );
  }
  assert.deepEqual(errors, []);
  console.log("Passed motion suite", dir);
} finally {
  await browser.close();
  await server.close();
}
