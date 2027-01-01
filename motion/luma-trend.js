/*! luma-trend v1.0.0 · https://github.com/jiang-ran/LumaFrame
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
  if (customElements.get("luma-trend")) return;
  const sample = [
    42, 52, 46, 62, 71, 63, 78, 54, 44, 64, 70, 65, 73, 82, 85, 77, 63, 68, 94,
    82, 81, 78, 93, 85, 101, 126, 111, 128, 124, 146,
  ].map((value, i) => ({
    label: "06/" + String(i + 1).padStart(2, "0"),
    value: value * 100,
  }));
  class LumaTrend extends HTMLElement {
    static observedAttributes = ["days", "accent", "label"];
    #data = sample;
    #root = this.attachShadow({ mode: "open" });
    #series = [];
    #points = [];
    #frame;
    #selected = 0;
    constructor() {
      super();
      this.#root.innerHTML = `<style>
:host{display:block;width:min(92%,396px);font:12px system-ui;color:#f7f9ff;font-variant-numeric:tabular-nums}
.panel{--ink:#b8fc78;padding:15px 19px 12px;border-radius:21px;border:1px solid #ffffff24;background:linear-gradient(125deg,#262936,#13151e 80%);box-shadow:0 20px 38px -15px #06081993}
header,.axis,nav,.title,.reading{display:flex;align-items:center}
header,.axis{justify-content:space-between;gap:6px}
.title{gap:6px;color:#d1d3df;min-width:0}
.title span{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.title:before{content:"";flex:none;background:var(--ink);width:7px;height:7px;border-radius:50%;box-shadow:0 0 11px color-mix(in srgb,var(--ink),transparent 45%)}
nav{background:#08091070;border-radius:10px;padding:3px}
button{border:0;background:none;color:#bec2d2;font:600 11px system-ui;border-radius:7px;padding:6px 9px;cursor:pointer;transition:background .25s,color .25s}
button[aria-pressed=true]{background:#404250;color:white;box-shadow:0 2px 4px #0004}
.reading{gap:10px;height:39px}
strong{font:600 31px Arial,sans-serif;letter-spacing:-1px}
time{color:var(--ink);font-weight:600}
svg{display:block;width:100%;height:100px;overflow:visible;touch-action:pan-y;cursor:crosshair;outline-offset:4px}
.axis{color:#b6b9cb;font-size:11px;margin-top:9px}
.axis span{max-width:32%;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
@media(prefers-reduced-motion:reduce){button{transition:none}}
</style><div class="panel"><header><div class="title"><span></span></div><nav></nav></header>
<div class="reading"><strong></strong><time></time></div>
<svg viewBox="0 0 360 100" preserveAspectRatio="none" tabindex="0" role="slider" aria-valuemin="1">
<defs><linearGradient id="shade" x2="0" y2="1"><stop stop-color="var(--ink)" stop-opacity=".32"/><stop offset="1" stop-color="var(--ink)" stop-opacity=".01"/></linearGradient></defs>
<path d="M0 10h360M0 39h360M0 68h360M0 97h360" stroke="#ffffff21" stroke-dasharray="4 5"/>
<path class="area" fill="url(#shade)"/><path class="line" fill="none" stroke="var(--ink)" stroke-width="2.7" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
<g><path class="cursor" stroke="var(--ink)" opacity=".65" stroke-dasharray="3 3"/><circle r="10" fill="var(--ink)" opacity=".18"/><circle r="5" fill="#1b1d28" stroke="var(--ink)" stroke-width="3"/></g></svg>
<div class="axis"><span></span><span></span><span></span></div></div>`;
      const plot = this.#get("svg");
      plot.onpointerdown = plot.onpointermove = (e) => {
        const rect = plot.getBoundingClientRect();
        this.select(
          Math.round(
            ((e.clientX - rect.left) / rect.width) * (this.#series.length - 1),
          ),
        );
      };
      plot.onpointerleave = (e) => {
        if (e.pointerType === "mouse") this.select(this.#series.length - 1);
      };
      plot.onkeydown = (e) => {
        const actions = {
          Home: 0,
          End: this.#series.length - 1,
          ArrowRight: this.#selected + 1,
          ArrowLeft: this.#selected - 1,
        };
        if (Object.hasOwn(actions, e.key)) {
          e.preventDefault();
          this.select(actions[e.key]);
        }
      };
    }
    #get = (s) => this.#root.querySelector(s);
    get data() {
      return this.#data.slice();
    }
    set data(list) {
      if (
        !Array.isArray(list) ||
        list.length < 2 ||
        list.some((p) => !p || !Number.isFinite(p.value))
      )
        throw new TypeError("Use two or more {label, value} points");
      this.#data = list.map((p) => ({
        label: String(p.label),
        value: p.value,
      }));
      if (this.isConnected) this.#render();
    }
    #resize = new ResizeObserver(() => this.#scaleDot());
    #scaleDot() {
      const scale = 360 / (this.#get("svg").clientWidth || 360);
      this.#root
        .querySelectorAll("circle")
        .forEach((c) => c.setAttribute("transform", "scale(" + scale + " 1)"));
    }
    connectedCallback() {
      this.#resize.observe(this.#get("svg"));
      this.#render();
    }
    disconnectedCallback() {
      this.#resize.disconnect();
      cancelAnimationFrame(this.#frame);
    }
    attributeChangedCallback() {
      if (this.isConnected) this.#render();
    }
    #render() {
      const count = this.#data.length;
      const n = Math.min(
        count,
        Math.max(2, Math.trunc(+this.getAttribute("days")) || 7),
      );
      const color = this.getAttribute("accent");
      this.#get(".panel").style.setProperty(
        "--ink",
        /^#[a-f0-9]{6}$/i.test(color) ? color : "#b8fc78",
      );
      const zh = this.lang.startsWith("zh");
      const title = this.getAttribute("label") || (zh ? "访问量" : "Visits");
      this.#get(".title span").textContent = title;
      this.#get("svg").setAttribute("aria-label", title);
      const nav = this.#get("nav");
      const periods = [
        ...new Set([7, 14, 30, n].map((k) => Math.min(count, k))),
      ].sort((a, b) => a - b);
      if (nav.dataset.periods !== periods.join()) {
        nav.dataset.periods = periods.join();
        nav.replaceChildren();
        periods.forEach((k) => {
          const b = document.createElement("button");
          b.type = "button";
          b.textContent = k + (zh ? " 天" : "D");
          b.onclick = () => {
            this.setAttribute("days", k);
            this.dispatchEvent(
              new CustomEvent("period-change", {
                bubbles: true,
                detail: { days: k },
              }),
            );
          };
          nav.append(b);
        });
      }
      periods.forEach((k, i) =>
        nav.children[i].setAttribute("aria-pressed", String(k === n)),
      );
      this.#series = this.#data.slice(-n);
      this.#selected = n - 1;
      this.#get("svg").setAttribute("aria-valuemax", n);
      this.#root
        .querySelectorAll(".axis span")
        .forEach(
          (el, i) =>
            (el.textContent =
              this.#series[Math.round(((n - 1) * i) / 2)].label),
        );
      const values = this.#series.map((p) => p.value);
      const min = Math.min(...values),
        max = Math.max(...values);
      const target = values.map((v) =>
        max === min ? 50 : 90 - (80 * (v - min)) / (max - min),
      );
      cancelAnimationFrame(this.#frame);
      if (
        !this.#points.length ||
        matchMedia("(prefers-reduced-motion:reduce)").matches
      ) {
        this.#draw(target);
        return;
      }
      // Resample the previous curve so unequal periods can interpolate without a hard cut.
      const old = this.#points;
      const steps = Math.max(old.length, n);
      const resample = (arr) =>
        Array.from({ length: steps }, (_, i) => {
          const pos = (i / (steps - 1)) * (arr.length - 1),
            left = Math.floor(pos),
            t = pos - left;
          return (
            arr[left] +
            ((arr[left + 1] ?? arr[left]) - arr[left]) * t * t * (3 - 2 * t)
          );
        });
      const from = resample(old),
        to = resample(target);
      let start;
      const animate = (ms) => {
        start ??= ms;
        const t = Math.min(1, (ms - start) / 550);
        this.#draw(
          t === 1 ? target : to.map((v, i) => v + (from[i] - v) * (1 - t) ** 4),
        );
        if (t < 1) this.#frame = requestAnimationFrame(animate);
      };
      this.#draw(from);
      this.#frame = requestAnimationFrame(animate);
    }
    #draw(ys) {
      this.#points = ys;
      const step = 360 / (ys.length - 1);
      let d = "M0 " + ys[0];
      for (let i = 1; i < ys.length; i++) {
        const x = step * i;
        d +=
          " C" +
          (x - step * 0.55) +
          " " +
          ys[i - 1] +
          " " +
          (x - step * 0.45) +
          " " +
          ys[i] +
          " " +
          x +
          " " +
          ys[i];
      }
      this.#get(".line").setAttribute("d", d);
      this.#get(".area").setAttribute("d", d + " V100H0Z");
      this.#mark();
    }
    select(i) {
      if (!Number.isFinite(i) || !this.#series.length) return;
      const next = Math.min(
        this.#series.length - 1,
        Math.max(0, Math.round(i)),
      );
      if (next === this.#selected) return;
      this.#selected = next;
      this.#mark();
      this.dispatchEvent(
        new CustomEvent("point-change", {
          bubbles: true,
          detail: { ...this.#series[next], index: next },
        }),
      );
    }
    #mark() {
      const i = this.#selected,
        pos = (i / (this.#series.length - 1)) * (this.#points.length - 1),
        j = Math.floor(pos),
        t = pos - j,
        y =
          this.#points[j] +
          ((this.#points[j + 1] ?? this.#points[j]) - this.#points[j]) *
            t *
            t *
            (3 - 2 * t);
      const { label, value } = this.#series[i];

      this.#get("g").setAttribute(
        "transform",
        "translate(" + (360 * i) / (this.#series.length - 1) + " " + y + ")",
      );
      this.#get(".cursor").setAttribute("d", "M0 " + -y + "V" + (100 - y));
      this.#get("strong").textContent = value.toLocaleString();
      this.#get("time").textContent = label;
      this.#get("svg").setAttribute("aria-valuenow", i + 1);
      this.#get("svg").setAttribute("aria-valuetext", label + " " + value);
    }
  }
  customElements.define("luma-trend", LumaTrend);
})();
