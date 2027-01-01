/*! luma-flow v1.0.0 · https://github.com/jiang-ran/LumaFrame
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
  if (customElements.get("luma-flow")) return;
  const palettes = {
    aurora: ["#070d24", "#244cff", "#33f4e2", "#9256ff", "#ff70ca"],
    ember: ["#210919", "#ff407e", "#ff9b49", "#ffc974", "#ee2960"],
    ice: ["#051521", "#006dbe", "#66eaff", "#3d91ff", "#8dfbf2"],
    iris: ["#140a28", "#6944ff", "#bb75ff", "#f295e0", "#7288ff"],
  };
  customElements.define(
    "luma-flow",
    class extends HTMLElement {
      static observedAttributes = ["palette", "density", "speed", "paused"];
      #root = this.attachShadow({ mode: "open" });
      #canvas;
      #ctx;
      #bg;
      #line;
      #t = 0;
      #last = 0;
      #frame = 0;
      #visible = false;
      #cursor = { x: 0.5, y: 0.5, weight: 0, active: false };
      #pulses = [];
      #dust = [];
      #reduced = matchMedia("(prefers-reduced-motion: reduce)");
      #resize = new ResizeObserver(() => this.#init());
      #intersection = new IntersectionObserver((entries) => {
        this.#visible = entries.at(-1).isIntersecting;
        this.#sync();
      });
      constructor() {
        super();
        this.#root.innerHTML =
          '<style>:host{display:block;position:relative;min-height:160px;isolation:isolate;overflow:hidden}canvas{position:absolute;inset:0;width:100%;height:100%;z-index:-1}</style><canvas aria-hidden="true"></canvas><slot></slot>';
        this.#canvas = this.#root.querySelector("canvas");
        this.#ctx = this.#canvas.getContext("2d", { alpha: false });
        let seed = 123;
        const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i < 1800; i++)
          this.#dust.push([rand(), rand(), rand(), rand()]);
      }
      connectedCallback() {
        this.#resize.observe(this);
        this.#intersection.observe(this);
        this.#reduced.addEventListener("change", this.#sync);
        document.addEventListener("visibilitychange", this.#sync);
        this.addEventListener("pointermove", this.#move);
        this.addEventListener("pointerdown", this.#tap);
        this.addEventListener("pointerleave", this.#leave);
        this.#init();
      }
      disconnectedCallback() {
        this.#resize.disconnect();
        this.#intersection.disconnect();
        this.#reduced.removeEventListener("change", this.#sync);
        document.removeEventListener("visibilitychange", this.#sync);
        this.removeEventListener("pointermove", this.#move);
        this.removeEventListener("pointerdown", this.#tap);
        this.removeEventListener("pointerleave", this.#leave);
        cancelAnimationFrame(this.#frame);
        this.#frame = 0;
      }
      attributeChangedCallback() {
        if (this.isConnected) this.#init();
      }
      #move = (e) => {
        const box = this.getBoundingClientRect();
        Object.assign(this.#cursor, {
          x: (e.clientX - box.left) / box.width,
          y: (e.clientY - box.top) / box.height,
          active: true,
        });
      };
      #leave = () => {
        this.#cursor.active = false;
      };
      #tap = (e) => {
        if (e.target === this) {
          this.#move(e);
          this.pulse(this.#cursor.x, this.#cursor.y);
        }
      };
      pulse(x = 0.5, y = 0.5) {
        if (this.#running) {
          this.#pulses.push({ x, y, start: this.#t });
          if (this.#pulses.length > 4) this.#pulses.shift();
        }
      }
      get #running() {
        return (
          this.isConnected &&
          this.#visible &&
          !document.hidden &&
          !this.#reduced.matches &&
          !this.hasAttribute("paused")
        );
      }
      #sync = () => {
        cancelAnimationFrame(this.#frame);
        this.#frame = 0;
        this.#last = 0;
        if (this.#running) this.#frame = requestAnimationFrame(this.#tick);
      };
      #init() {
        const w = this.clientWidth,
          h = this.clientHeight;
        if (!w || !h) return;
        const ratio = Math.min(devicePixelRatio, 1.75, 2100 / Math.max(w, h));
        this.#canvas.width = Math.round(w * ratio);
        this.#canvas.height = Math.round(h * ratio);
        const ctx = this.#ctx;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        const p = this.getAttribute("palette"),
          colors = palettes[Object.hasOwn(palettes, p) ? p : "aurora"];
        this.#bg = ctx.createLinearGradient(0, 0, w, h);
        this.#bg.addColorStop(0, colors[0]);
        this.#bg.addColorStop(0.53, colors[0]);
        this.#bg.addColorStop(1, colors[1] + "40");
        this.#line = ctx.createLinearGradient(0, 0, w, 0);
        const grad = [colors[1], colors[2], colors[1], colors[3], colors[4]];
        grad.forEach((s, i) => this.#line.addColorStop(i / 4, s));
        this.#paint();
        this.#sync();
      }
      #tick = (now) => {
        if (!this.#running || !this.#bg) return;
        this.#frame = requestAnimationFrame(this.#tick);
        const delta = now - this.#last;
        if (delta < 1000 / 45) return;
        const speed = Math.max(
          0.1,
          Math.min(3, +this.getAttribute("speed") || 1),
        );
        if (this.#last) this.#t += Math.min(60, delta) * 0.001 * speed;
        this.#last = now;
        this.#cursor.weight +=
          ((this.#cursor.active ? 1 : 0) - this.#cursor.weight) * 0.12;
        this.#paint();
      };
      #paint() {
        const ctx = this.#ctx,
          w = this.clientWidth,
          h = this.clientHeight,
          t = this.#t,
          m = this.#cursor;
        const { sin, cos, exp } = Math;
        const density = Math.max(
          0.2,
          Math.min(1.5, +this.getAttribute("density") || 1),
        );
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#050718";
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = this.#bg;
        ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = ctx.strokeStyle = this.#line;
        const samples = Math.max(70, Math.min(210, Math.floor(w / 5)));
        function wave(x, v) {
          const y =
            0.51 +
            0.185 * sin(x * 7 + v * 3.9 - t * 0.58) +
            0.135 * cos(11 * x - v * 3 + t * 0.75) +
            0.39 * (v - 0.5) +
            0.09 * sin(4 * x + t * 0.74);
          return y + (m.y - y) * m.weight * 0.68 * exp(-((x - m.x) ** 2) * 32);
        }
        const lines = Math.round(85 * density);
        for (let i = 0; i <= lines; i++) {
          const v = i / lines;
          ctx.beginPath();
          for (let j = 0; j <= samples; j++) {
            const x = j / samples;
            ctx.lineTo(x * w, h * wave(x, v));
          }
          ctx.globalAlpha = 0.22 + 0.37 * cos(v * 11 + t) ** 8;
          ctx.lineWidth = 0.75;
          ctx.stroke();
          if (i % 7 === 0) {
            ctx.globalAlpha = 0.055;
            ctx.lineWidth = 27;
            ctx.stroke();
            ctx.globalAlpha = 0.018;
            ctx.lineWidth = 74;
            ctx.stroke();
          }
        }
        for (let i = 0; i < 1100 * density; i++) {
          const [a, b, c, d] = this.#dust[i],
            x = (a + t * 0.03 * (d + 0.1)) % 1;
          const y = i % 4 === 0 ? b : wave(x, b) + 0.5 * (c - 0.5) * d;
          const r = 0.4 + d ** 4 * 1.9;
          ctx.globalAlpha = 0.14 + 0.75 * (0.5 + 0.5 * sin(i + t * 1.9));
          ctx.fillRect(x * w, y * h, r, r);
        }
        this.#pulses = this.#pulses.filter((p) => t - p.start < 1.2);
        for (const p of this.#pulses) {
          const f = (t - p.start) / 1.2;
          ctx.globalAlpha = 0.7 * (1 - f) ** 2;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(w * p.x, h * p.y, 5 + w * 0.35 * f, 0, 7);
          ctx.stroke();
        }
      }
    },
  );
})();
