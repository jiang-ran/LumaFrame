/*!
 * LumaLens 1.0.0
 * https://github.com/jiang-ran/LumaFrame
MIT License

Copyright (c) 2026–2027 jiang-ran

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

 */
(() => {
  if (customElements.get("luma-lens")) return;
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const number = (s, fallback, min, max) =>
    clamp(s == null || !Number.isFinite(+s) ? fallback : +s, min, max);
  class LumaLens extends HTMLElement {
    static observedAttributes = [
      "before",
      "after",
      "mode",
      "position",
      "height-position",
      "zoom",
      "radius",
      "threshold",
      "pan",
      "lang",
    ];
    #images = [];
    #generation = 0;
    #x = 0.5;
    #y = 0.5;
    #dx = 0;
    #dy = 0;
    #frame = 0;
    #drag;
    #cache;
    #observer = new ResizeObserver(() => this.#draw());
    #root = this.attachShadow({ mode: "open" });
    #canvas;
    #handle;
    #msg;
    constructor() {
      super();
      this.#root.innerHTML = `<style>
 :host{display:block;position:relative;isolation:isolate;aspect-ratio:8/5;background:#0a0e1b;border-radius:14px;overflow:hidden;--ink:var(--lens-accent,#cdffed);font:13px system-ui,sans-serif}
 canvas{display:block;position:absolute;width:100%;height:100%;inset:0;cursor:ew-resize;touch-action:pan-y;outline:0}
 canvas:focus-visible{box-shadow:inset 0 0 0 3px var(--ink)}
 :host([mode=lens]) canvas{cursor:crosshair;touch-action:none}
 :host([mode=diff]) canvas{cursor:default;touch-action:pan-y}
 :host([pan]) canvas{cursor:grab;touch-action:none}
 :host([pan]) canvas:active{cursor:grabbing}
 .track{position:absolute;top:0;bottom:0;width:2px;transform:translateX(-50%);background:var(--ink);box-shadow:0 0 15px #aefff780;pointer-events:none}
 .knob{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:42px;height:42px;display:grid;place-items:center;border:1px solid #ffffffba;border-radius:50%;color:white;background:linear-gradient(125deg,#ffffff4a,#0d12266b);box-shadow:0 5px 22px #04081a66,inset 0 0 10px #ffffff44;backdrop-filter:blur(14px)}
 .loupe{position:absolute;border:2px solid var(--ink);border-radius:50%;pointer-events:none;box-shadow:0 12px 36px #0006,inset 0 0 0 3px #1115;transform:translate(-50%,-50%)}
 .loupe .knob,[hidden]{display:none}
 output{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);padding:10px;background:#151b29;color:white;border-radius:8px;pointer-events:none;text-align:center}
 </style><canvas tabindex="0"></canvas><div class="track" hidden><span class="knob"><svg viewBox="0 0 28 18" width="27" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="M9 4 4 9l5 5m10-10 5 5-5 5"/></svg></span></div><output hidden></output>`;
      this.#canvas = this.#root.querySelector("canvas");
      this.#handle = this.#root.querySelector("div");
      this.#msg = this.#root.querySelector("output");
      const c = this.#canvas;
      c.onpointerdown = (e) => {
        if (this.#drag || e.button !== 0) return;
        this.#drag = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          dx: this.#dx,
          dy: this.#dy,
        };
        c.setPointerCapture(e.pointerId);
        this.#point(e);
      };
      c.onpointermove = (e) => {
        if (
          this.#drag?.id === e.pointerId ||
          (!this.#drag &&
            this.mode === "lens" &&
            e.pointerType === "mouse" &&
            !this.hasAttribute("pan"))
        )
          this.#point(e);
      };
      c.onlostpointercapture = (e) => {
        if (this.#drag?.id === e.pointerId) this.#drag = null;
      };
      c.onkeydown = (e) => {
        const key = e.key,
          step = e.shiftKey ? 0.1 : 0.01;
        if (
          ![
            "ArrowLeft",
            "ArrowRight",
            "ArrowUp",
            "ArrowDown",
            "Home",
            "End",
          ].includes(key)
        )
          return;
        e.preventDefault();
        const a = (key === "ArrowRight") - (key === "ArrowLeft"),
          b = (key === "ArrowDown") - (key === "ArrowUp");
        if (this.hasAttribute("pan")) {
          this.#dx -= a * step;
          this.#dy -= b * step;
          if (!a && !b) this.#dx = this.#dy = 0;
          this.#draw();
        } else if (this.mode === "diff") {
          this.setAttribute(
            "threshold",
            key === "Home"
              ? 0
              : key === "End"
                ? 255
                : clamp(
                    this.threshold + (a - b) * (e.shiftKey ? 10 : 1),
                    0,
                    255,
                  ),
          );
          this.#emit();
        } else
          this.#move(
            key === "Home"
              ? 0
              : key === "End"
                ? 1
                : this.#x + step * (a - (this.mode === "split" ? b : 0)),
            this.#y + (this.mode === "lens" ? b * step : 0),
          );
      };
    }
    get mode() {
      return ["lens", "diff"].includes(this.getAttribute("mode"))
        ? this.getAttribute("mode")
        : "split";
    }
    get zoom() {
      return number(this.getAttribute("zoom"), 1, 1, 8);
    }
    get threshold() {
      return Math.floor(number(this.getAttribute("threshold"), 0, 0, 255));
    }
    get position() {
      return this.#x * 100;
    }
    get #zh() {
      return (
        this.lang.startsWith("zh") ||
        (!this.lang && document.documentElement.lang.startsWith("zh"))
      );
    }
    connectedCallback() {
      this.#observer.observe(this);
      this.#load();
    }
    disconnectedCallback() {
      this.#generation++;
      this.#observer.disconnect();
      cancelAnimationFrame(this.#frame);
      this.#frame = 0;
      this.#cache = null;
    }
    attributeChangedCallback(name, _, v) {
      if (name === "before" || name === "after") {
        if (this.isConnected) this.#load();
        return;
      }
      if (name === "position") this.#x = number(v, 50, 0, 100) / 100;
      if (name === "height-position") this.#y = number(v, 50, 0, 100) / 100;
      if (name === "threshold") this.#cache = null;
      if (this.isConnected) this.#draw();
    }
    #emit() {
      this.dispatchEvent(
        new CustomEvent("lens-change", {
          bubbles: true,
          detail: {
            position: this.position,
            y: this.#y * 100,
            threshold: this.threshold,
          },
        }),
      );
    }
    #move(x, y) {
      this.#x = clamp(x, 0, 1);
      this.#y = clamp(y, 0, 1);
      this.#draw();
      this.#emit();
    }
    #point(e) {
      const box = this.getBoundingClientRect();
      if (this.hasAttribute("pan") && this.#drag) {
        this.#dx = this.#drag.dx + (e.clientX - this.#drag.x) / box.width;
        this.#dy = this.#drag.dy + (e.clientY - this.#drag.y) / box.height;
        this.#draw();
      } else if (this.mode !== "diff")
        this.#move(
          (e.clientX - box.left) / box.width,
          (e.clientY - box.top) / box.height,
        );
    }
    reset() {
      this.#dx = this.#dy = 0;
      this.setAttribute("zoom", "1");
      this.#move(0.5, 0.5);
    }
    async #load() {
      const version = ++this.#generation;
      await Promise.resolve();
      if (version !== this.#generation) return;
      const urls = ["before", "after"].map((k) => this.getAttribute(k));
      this.#images = [];
      this.#cache = null;
      this.#handle.hidden = true;
      this.#canvas.width = 1;
      this.#message(this.#zh ? "正在加载…" : "Loading…");
      try {
        if (urls.some((v) => !v)) throw Error();
        const imgs = await Promise.all(
          urls.map(async (src) => {
            const img = new Image();
            if (/^https?:/.test(new URL(src, document.baseURI).protocol))
              img.crossOrigin = "anonymous";
            img.src = src;
            await img.decode();
            return img;
          }),
        );
        if (version !== this.#generation) return;
        this.#images = imgs;
        this.#dx = this.#dy = 0;
        this.#draw();
        this.dispatchEvent(
          new CustomEvent("lens-ready", {
            detail: imgs.map((i) => [i.naturalWidth, i.naturalHeight]),
          }),
        );
      } catch {
        if (version !== this.#generation) return;
        this.#message(
          this.#zh
            ? "图片无法加载，请检查地址与跨域权限"
            : "Cannot load images. Check URLs and CORS.",
        );
        this.dispatchEvent(new CustomEvent("lens-error"));
      }
    }
    #message(text) {
      this.#msg.textContent = text;
      this.#msg.hidden = !text;
    }
    #draw() {
      if (!this.#frame)
        this.#frame = requestAnimationFrame(() => {
          this.#frame = 0;
          this.#paint();
        });
    }
    #difference(w, h) {
      if (this.#cache) return this.#cache;
      const out = document.createElement("canvas");
      out.width = w;
      out.height = h;
      const ctx = out.getContext("2d", { willReadFrequently: true });
      const [one, two] = this.#images.map((img) => {
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(
          img,
          (w - img.naturalWidth) >> 1,
          (h - img.naturalHeight) >> 1,
        );
        return ctx.getImageData(0, 0, w, h);
      });
      const a = one.data,
        b = two.data,
        t = this.threshold;
      let count = 0;
      for (let i = 0; i < a.length; i += 4) {
        const d = Math.max(
          Math.abs(a[i] - b[i]),
          Math.abs(a[i + 1] - b[i + 1]),
          Math.abs(a[i + 2] - b[i + 2]),
          Math.abs(a[i + 3] - b[i + 3]),
        );
        if (d > t) count++;
        a[i] = d > t ? 255 : 12;
        a[i + 1] = d > t ? 60 + d * 0.65 : 16;
        a[i + 2] = d > t ? 106 : 29;
        a[i + 3] = 255;
      }
      ctx.putImageData(one, 0, 0);
      this.#cache = out;
      this.dispatchEvent(
        new CustomEvent("lens-diff", { detail: { count, total: w * h } }),
      );
      return out;
    }
    #paint() {
      if (!this.#images.length || !this.isConnected) return;
      const c = this.#canvas,
        ctx = c.getContext("2d");
      const W = c.clientWidth,
        H = c.clientHeight;
      if (!W || !H) return;
      const ratio = Math.min(2, devicePixelRatio, 4096 / Math.max(W, H));
      const w = Math.max(...this.#images.map((i) => i.naturalWidth)),
        h = Math.max(...this.#images.map((i) => i.naturalHeight));
      const scale = Math.min(W / w, H / h) * this.zoom;
      const bound = (len, size) => Math.max(0, ((len * scale) / size - 1) / 2);
      this.#dx = clamp(this.#dx, -bound(w, W), bound(w, W));
      this.#dy = clamp(this.#dy, -bound(h, H), bound(h, H));
      const x = W * this.#x,
        y = H * this.#y,
        left = W * (0.5 + this.#dx) - (w * scale) / 2,
        top = H * (0.5 + this.#dy) - (h * scale) / 2;
      const width = Math.round(W * ratio),
        height = Math.round(H * ratio);
      if (c.width !== width || c.height !== height) {
        c.width = width;
        c.height = height;
      }
      ctx.setTransform(width / W, 0, 0, height / H, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const draw = (img) =>
        ctx.drawImage(
          img,
          left + ((w - img.naturalWidth) >> 1) * scale,
          top + ((h - img.naturalHeight) >> 1) * scale,
          img.naturalWidth * scale,
          img.naturalHeight * scale,
        );
      const lens = this.mode === "lens",
        diff = this.mode === "diff",
        radius = Math.min(
          number(this.getAttribute("radius"), 108, 20, 500),
          W * 0.42,
          H * 0.46,
        );
      const handle = this.#handle;
      handle.hidden = diff;
      handle.className = lens ? "loupe" : "track";
      handle.style.cssText =
        "left:" +
        x +
        "px;" +
        (lens
          ? "top:" +
            y +
            "px;width:" +
            radius * 2 +
            "px;height:" +
            radius * 2 +
            "px"
          : "");
      this.#message("");
      c.setAttribute("role", "slider");
      c.setAttribute(
        "aria-label",
        this.#zh
          ? diff
            ? "差异阈值"
            : "图像对比位置"
          : diff
            ? "Difference threshold"
            : "Comparison position",
      );
      c.setAttribute("aria-valuemin", "0");
      c.setAttribute("aria-valuemax", diff ? "255" : "100");
      c.setAttribute(
        "aria-valuenow",
        String(diff ? this.threshold : Math.round(this.position)),
      );
      if (diff) {
        if (w * h > 12000000) {
          this.#message(
            this.#zh ? "差异模式最多支持 1200 万像素" : "Diff limit is 12 MP",
          );
          return;
        }
        try {
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(
            this.#difference(w, h),
            left,
            top,
            w * scale,
            h * scale,
          );
        } catch {
          this.#message(
            this.#zh
              ? "请使用同源图片或本地选图"
              : "Use same-origin images or pick local files",
          );
        }
        return;
      }
      ctx.imageSmoothingEnabled = true;
      draw(this.#images[0]);
      ctx.save();
      ctx.beginPath();
      if (lens) ctx.arc(x, y, radius, 0, Math.PI * 2);
      else ctx.rect(x, 0, W - x, H);
      ctx.clip();
      ctx.clearRect(0, 0, W, H);
      if (lens) {
        ctx.translate(-x, -y);
        ctx.scale(2, 2);
      }
      draw(this.#images[1]);
      ctx.restore();
    }
  }
  customElements.define("luma-lens", LumaLens);
})();
