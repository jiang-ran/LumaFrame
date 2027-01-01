// Capture the real Web Components at a fixed presentation clock. No remote assets.
import { chromium } from "playwright-core";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { mkdirSync, mkdtempSync, statSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
const ff = process.env.FFMPEG_PATH || "ffmpeg";
const batches = [
  ["dock", "island", "flow", "glass"],
  ["deck", "gradient", "flip", "trend"],
];
for (const ids of batches) {
  if (process.argv[2] && !ids.includes(process.argv[2])) continue;
  const modern = ids[0] === "deck";
  const dir = mkdtempSync(resolve(tmpdir(), "luma-motion-"));
  const fps = 25,
    count = 110,
    w = 520,
    h = 260;

  const browser = await chromium.launch(
    process.env.BROWSER_PATH
      ? { executablePath: process.env.BROWSER_PATH }
      : { channel: "msedge" },
  );
  try {
    const page = await browser.newPage({
      locale: "zh-CN",
      viewport: { width: w * 2 + 2, height: h * 2 + 2 },
      reducedMotion: "no-preference",
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript(() => {
      let serial = 0;
      const queue = new Map();
      window.requestAnimationFrame = (fn) => {
        queue.set(++serial, fn);
        return serial;
      };
      window.cancelAnimationFrame = (id) => queue.delete(id);
      window.stepFrame = (ms) => {
        const batch = Array.from(queue.values());
        queue.clear();
        for (const fn of batch) fn(ms);
      };
      // Drive the sample task through its public API instead of the gallery timer.
      window.setInterval = () => 0;
    });
    await page.goto(pathToFileURL(resolve("dist/LumaMotion.html")).href);
    await page.mouse.move(w * 2 + 1, h * 2 + 1);
    await page.addStyleTag({
      content: `header,.intro,footer,.meta,.stage .demo{display:none!important}main.wrap{width:${2 * w}px;margin:0}#grid{gap:0}article{border:0;border-radius:0}.stage{height:${h}px}.island luma-island{margin:0}`,
    });
    await page.evaluate((ids) => {
      for (const card of document.querySelectorAll("article")) {
        if (!ids.includes(card.id.slice(5))) card.remove();
      }
    }, ids);
    const session = await page.context().newCDPSession(page);
    await session.send("Animation.enable");
    await session.send("Animation.setPlaybackRate", { playbackRate: 0 });
    await page.evaluate(
      ({ fps, count, modern }) => {
        const $ = (s) => document.querySelector(s);
        const dock = $("luma-dock"),
          nav = dock?.shadowRoot.querySelector("nav"),
          flow = $("luma-flow"),
          island = $("luma-island"),
          glass = $("luma-glass"),
          sw = $("luma-glass-switch"),
          slider = $("luma-glass-range");
        const deck = $("luma-deck"),
          gradient = $("luma-gradient"),
          flip = $("luma-flip"),
          trend = $("luma-trend");
        let time = 100000;
        if (modern) {
          Date.now = () => time;
          flip.setAttribute("seconds", "3");
        } else {
          dock.setAttribute("hide-labels", "");
          island.update("export", { progress: 16 });
          flow.setAttribute("speed", (2 * Math.PI * fps) / count);
        }
        const anim = new WeakMap();
        function seek(ms) {
          const animations = new Set(document.getAnimations());
          for (const host of [
            dock,
            island,
            glass,
            sw,
            slider,
            deck,
            gradient,
            flip,
            trend,
          ].filter(Boolean)) {
            for (const node of host.shadowRoot.querySelectorAll("*"))
              for (const action of node.getAnimations()) animations.add(action);
          }
          for (const a of animations) {
            if (!anim.has(a)) {
              anim.set(a, ms);
              a.pause();
            }
            a.currentTime = ms - anim.get(a);
          }
        }
        const position = (el, x, y) => {
          const r = el.getBoundingClientRect();
          el.dispatchEvent(
            new PointerEvent("pointermove", {
              clientX: r.left + x * r.width,
              clientY: r.top + y * r.height,
              bubbles: true,
              composed: true,
              pointerType: "mouse",
            }),
          );
        };
        const leave = (el) =>
          el.dispatchEvent(new PointerEvent("pointerleave"));
        const ease = (x) =>
          0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, x)));
        window.pose = (i) => {
          const ms = 1200 + (i * 1000) / fps;
          seek(ms);
          if (modern && i >= 0) {
            time = 100000 + ms;
            if ([6, 41, 76].includes(i)) deck.go(deck.index + 1);
            if (i === 3) flip.start();
            if (i === 95) flip.reset();
            const set = (selector, value) => {
              const input = gradient.shadowRoot.querySelector(selector);
              input.value = Math.round(value);
              input.dispatchEvent(new Event("input", { bubbles: true }));
            };
            if ([15, 38, 61, 84].includes(i))
              gradient.shadowRoot.querySelector(".cycle").click();
            set("section input", 50 + 32 * Math.sin((2 * Math.PI * i) / count));
            set(
              ".angle input",
              120 + 170 * ease(Math.min(i, count - i) / (count / 2)),
            );
            if (i === 9 || i === 37 || i === 84)
              trend.shadowRoot
                .querySelectorAll("button")
                [i === 9 ? 1 : i === 37 ? 2 : 0].click();
            if (i > 49 && i < 81)
              position(
                trend.shadowRoot.querySelector("svg"),
                1 - 0.94 * ease((i - 49) / 31),
                0.5,
              );
          } else if (i >= 0) {
            if (i >= 3 && i < 92)
              position(
                nav,
                0.1 + 0.8 * ease(Math.min(i - 3, 92 - i) / 44.5),
                0.55,
              );
            if (i === 92) leave(nav);
            if (i === 6 || i === 78)
              island.shadowRoot.querySelector(".head").click();
            if (i < 58)
              island.update("export", {
                progress: Math.round(16 + 84 * ease(i / 57)),
              });
            if (i === 61)
              island.update("export", { type: "success", title: "导出完成" });
            if (i === 90)
              island.update("export", {
                type: "task",
                title: "正在导出",
                progress: 16,
              });
            if (i >= 12 && i < 77)
              position(
                flow,
                0.16 + 0.68 * ease((i - 12) / 65),
                0.5 - 0.26 * Math.sin((i - 12) / 11),
              );
            if (i === 41) flow.pulse(0.46, 0.51);
            if (i === 77) leave(flow);
            const value = Math.round(
              70 +
                29 * ease(i / 20) -
                77 * ease((i - 20) / 30) +
                48 * ease((i - 78) / 20),
            );
            if (i === 54 || i === 74)
              sw.shadowRoot.querySelector("button").click();
            if (slider.value !== String(value)) {
              const input = slider.shadowRoot.querySelector("input");
              input.value = value;
              input.dispatchEvent(new Event("input", { bubbles: true }));
            }
            if (i < 92)
              position(
                glass.shadowRoot.querySelector(".pane"),
                0.1 + 0.8 * ease(Math.min(i, 92 - i) / 46),
                0.2 + 0.62 * ease(i / 42),
              );
            if (i === 92) leave(glass.shadowRoot.querySelector(".pane"));
          }
          window.stepFrame(ms);
          seek(ms);
        };
      },
      { fps, count, modern },
    );
    await page.waitForTimeout(350);
    for (let i = -20; i < count; i++) {
      await page.evaluate((n) => window.pose(n), i);
      if (i >= 0)
        writeFileSync(
          resolve(dir, String(i).padStart(3, "0") + ".png"),
          await page.screenshot({
            clip: { x: 0, y: 0, width: 2 * w, height: 2 * h },
            caret: "hide",
          }),
        );
    }
    if (errors.length) throw Error(errors.join(";"));
  } finally {
    await browser.close();
  }
  console.log("Frames:", dir);
  mkdirSync("docs/motion", { recursive: true });
  for (const [i, name] of ids.entries()) {
    const file = "docs/motion/" + name + ".gif";
    const filter = modern
      ? `crop=${w}:${h}:${(i % 2) * w}:${Math.floor(i / 2) * h},scale=456:-2:flags=lanczos,split[a][b];[a]palettegen=stats_mode=full[p];[b][p]paletteuse=dither=bayer:bayer_scale=${i === 1 ? 1 : 4}:diff_mode=rectangle`
      : `crop=${w}:${h}:${(i % 2) * w}:${Math.floor(i / 2) * h},scale=${[480, 480, 404, 420][i]}:-2:flags=lanczos,split[a][b];[a]palettegen=stats_mode=full:reserve_transparent=1:max_colors=${i === 2 ? 128 : 256}[p];[b][p]paletteuse=dither=${i === 2 ? "none" : "bayer"}:bayer_scale=${i === 3 ? 2 : i === 0 ? 3 : 5}:diff_mode=rectangle`;
    const proc = spawnSync(
      ff,
      [
        "-v",
        "error",
        "-y",
        "-framerate",
        String(fps),
        "-i",
        resolve(dir, "%03d.png"),
        "-filter_complex",
        filter,
        "-loop",
        "0",
        file,
      ],
      { stdio: "inherit" },
    );
    if (proc.status !== 0) throw proc.error || Error("ffmpeg failed");
    console.log(name, statSync(file).size);
  }
}
