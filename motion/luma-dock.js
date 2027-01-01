/*! luma-dock v1.1.0 · https://github.com/jiang-ran/LumaFrame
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
  if (customElements.get("luma-dock")) return;
  const glyphs = {
    compass:
      '<path d="M3 18 29 3 19 29 14 20l8-10-11 8Z"/><path d="M10 20v6l4-4Z" opacity=".75"/>',
    photos:
      '<rect x="5" y="3" width="22" height="26" rx="5" fill="#ff5a90" transform="rotate(-18 16 16)"/><rect x="6" y="4" width="22" height="25" rx="5" fill="#6a7bff" transform="rotate(10 16 16)"/><circle cx="21" cy="11" r="3" fill="#ffde72"/><path d="m5 21 8-9 7 10 4-3 2 6q0 3-5 3L8 26q-4-1-3-5Z" fill="#65e5c9"/>',
    chat: '<path d="M5 28l2-6a12 10 0 1 1 6 4Z"/><g fill="#32c598"><circle cx="11" cy="16" r="1.3"/><circle cx="16" cy="16" r="1.3"/><circle cx="21" cy="16" r="1.3"/></g>',
    folder:
      '<path d="M2 9a3 3 0 0 1 3-3h7l3 4h12q3 0 3 3v11q0 3-3 3H5q-3 0-3-3Z" opacity=".7"/><rect x="2" y="12" width="28" height="15" rx="3"/>',
    terminal:
      '<path d="m5 9 7 7-7 7m11-1h10" fill="none" stroke="white" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>',
    settings:
      '<g fill="none" stroke="white" stroke-width="2.5"><circle cx="16" cy="16" r="10.5" stroke-dasharray="5 2.33" stroke-width="5"/><circle cx="16" cy="16" r="8.7"/><circle cx="16" cy="16" r="4.2"/></g>',
    home: '<path d="m2 15 14-12 14 12h-4v13h-7v-9h-6v9H6V15Z"/>',
    star: '<path d="m16 2 4 9 10 1-7.5 7 2 10-8.5-5-8.5 5 2-10L2 12l10-1Z"/>',
    mail: '<rect x="2" y="6" width="28" height="20" rx="4"/><path d="m3 8 13 10L29 8" stroke="#3292f1" stroke-width="2" fill="none"/>',
  };
  const defaults = [
    ["compass", "Explore", "#39d8fe", "#0058e5"],
    ["photos", "Gallery", "#fff", "#e2e6f5"],
    ["chat", "Messages", "#7ef6a1", "#09ad88"],
    ["folder", "Files", "#ffca69", "#f77025"],
    ["terminal", "Terminal", "#53617a", "#10131d"],
    ["settings", "Settings", "#c1a4ff", "#6a48e8"],
  ].map(([icon, label, from, to]) => ({ icon, label, from, to, id: icon }));
  customElements.define(
    "luma-dock",
    class extends HTMLElement {
      static observedAttributes = ["size", "active", "magnification"];
      #root = this.attachShadow({ mode: "open" });
      #list = defaults;
      #buttons = [];
      #size = 48;
      #motion = matchMedia("(prefers-reduced-motion: reduce)");
      #springs = [];
      #frame = 0;
      #last = 0;
      #hover = null;
      #stop = () => this.#magnify(null);
      #ro = new ResizeObserver(() => this.#layout());
      constructor() {
        super();
        this.#root.innerHTML = `<style>
 :host{display:block;max-width:100%;width:520px;position:relative;touch-action:pan-y}
 nav{position:relative;isolation:isolate;display:flex;margin:auto;width:max-content;max-width:100%;box-sizing:border-box;align-items:end;padding:calc(var(--s)*.2) calc(var(--s)*.24) calc(var(--s)*.27);gap:calc(var(--s)*.18);border:1px solid transparent}
 nav:before{content:"";position:absolute;inset:-1px calc(-1px - var(--spread,0px));pointer-events:none;z-index:-1;background:linear-gradient(130deg,#ffffff49,#fff2);border-radius:calc(var(--s)*.51);box-shadow:inset 0 1px 2px #fffa,inset 0 -1px 1px #fff4,0 14px 42px #0d093440;border:1px solid #ffffff60;backdrop-filter:blur(22px) saturate(155%)}
 a,button{appearance:none;position:relative;display:grid;place-items:center;width:var(--s);height:var(--s);flex:none;color:white;cursor:pointer;outline-offset:4px;border:0;border-radius:25%;padding:0;background:transparent;-webkit-tap-highlight-color:transparent}
 i{display:grid;place-items:center;position:absolute;inset:0;border-radius:inherit;background:linear-gradient(155deg,var(--a),var(--b));box-shadow:inset 0 1.5px 2px #ffffffa8,inset 0 -1px 2px #0001,0 4px 9px #16103038;transform:translate3d(var(--x,0px),calc(-3% - var(--lift,0px)),0) scale(var(--k,1));transform-origin:bottom;pointer-events:none}
 svg{width:79%}
 [aria-current]::after{content:"";position:absolute;bottom:calc(var(--s)*-.18);width:5px;height:5px;border-radius:50%;background:white;box-shadow:0 0 6px #fff9;transform:translateX(var(--x,0));}
 span{position:absolute;bottom:calc(100% * var(--k,1) + 12px);border-radius:8px;color:white;background:#111421e8;font:12px/1.4 system-ui;padding:5px 9px;white-space:nowrap;pointer-events:none;transform:translateX(var(--x,0))}
 span{opacity:0;transition:opacity .15s ease}
 :host(:not([hide-labels])) [data-near] span,:host(:not([hide-labels])) :focus-visible span{opacity:1}
 i:after{content:"";position:absolute;inset:0;border-radius:inherit;background:linear-gradient(122deg,transparent 24%,#ffffff50 48%,transparent 68%);background-size:260% 100%;background-position:100% 50%;opacity:0;transition:opacity .3s,background-position .5s}
 [data-near] i:after{opacity:1;background-position:0 50%}
 @media(prefers-reduced-motion:reduce){i,i:after,span{transition:none}i{transform:none}span{bottom:110%}}
 </style><nav></nav>`;
        const nav = this.#root.querySelector("nav");
        const track = (e) => {
          const first = this.#buttons[0];
          if (!first) return;
          const start = first.getBoundingClientRect().left;
          this.#magnify(
            (e.clientX - start - this.#size / 2) / (1.18 * this.#size),
          );
        };
        nav.onpointermove = track;
        nav.onpointerdown = (e) => {
          if (e.pointerType === "touch") track(e);
        };

        nav.onpointerleave = nav.onpointercancel = () => this.#magnify(null);
        nav.onpointerup = (e) => {
          if (e.pointerType === "touch") this.#magnify(null);
        };
        nav.onkeydown = (e) => {
          let i = this.#buttons.indexOf(e.target);
          const n = this.#list.length;
          if (e.key === "ArrowRight") i = (i + 1) % n;
          else if (e.key === "ArrowLeft") i = (i - 1 + n) % n;
          else if (e.key === "Home") i = 0;
          else if (e.key === "End") i = n - 1;
          else return;
          e.preventDefault();
          this.#buttons[i]?.focus();
        };
        nav.onfocusout = () => this.#magnify(null);
      }
      connectedCallback() {
        this.#render();
        this.#ro.observe(this);
        this.#motion.addEventListener("change", this.#stop);
      }
      disconnectedCallback() {
        this.#ro.disconnect();
        this.#motion.removeEventListener("change", this.#stop);
        cancelAnimationFrame(this.#frame);
        this.#frame = 0;
        this.#last = 0;
        this.#hover = null;
      }
      attributeChangedCallback() {
        if (this.isConnected) {
          this.#layout();
          this.#magnify(this.#hover);
        }
      }
      set items(value) {
        if (!Array.isArray(value) || !value.length)
          throw TypeError("Provide at least one item");
        this.#list = value.map((item) => ({ ...item }));
        if (this.isConnected) this.#render();
      }
      get items() {
        return this.#list.map((item) => ({ ...item }));
      }
      #layout() {
        const n = this.#list.length;
        this.#size = Math.max(
          1,
          Math.min(
            88,
            Math.max(28, +this.getAttribute("size") || 52),
            (this.clientWidth - 3) / (n * 1.18 + 1.42),
          ),
        );
        this.#root
          .querySelector("nav")
          .style.setProperty("--s", this.#size + "px");
        this.#buttons.forEach((el, i) => {
          if (i === Number(this.getAttribute("active")))
            el.setAttribute("aria-current", "page");
          else el.removeAttribute("aria-current");
        });
      }
      #magnify(p) {
        this.#hover = p;
        const factor = Math.max(
          0,
          Math.min(
            1.1,
            Number(this.getAttribute("magnification") ?? 1.58) - 1 || 0,
          ),
        );
        const strength =
          p === null || this.#motion.matches
            ? 0
            : Math.min(
                factor,
                Math.max(
                  0,
                  (this.clientWidth / this.#size -
                    this.#buttons.length * 1.18) /
                    2.7,
                ),
              );
        this.#springs.forEach((state, i) => {
          const dist = i - (p ?? 0);
          state.target = strength * Math.exp(-dist * dist * 0.85);
          state.side = strength * 0.88 * Math.tanh(dist * 1.36);
          this.#buttons[i].toggleAttribute(
            "data-near",
            p !== null && Math.round(p) === i,
          );
        });
        if (!this.#frame) this.#frame = requestAnimationFrame(this.#step);
      }
      // Integrate with short substeps so direction changes retain velocity.
      #step = (now) => {
        const dt = this.#last
          ? Math.min(0.05, (now - this.#last) / 1000)
          : 1 / 60;
        const n = Math.ceil(dt * 180) || 1,
          h = dt / n;
        let moving = false;
        this.#springs.forEach((s, i) => {
          for (let tick = 0; tick < n; tick++) {
            s.v += ((s.target - s.k) * 950 - 48 * s.v) * h;
            s.k += s.v * h;
            s.u += ((s.side - s.x) * 1040 - 54 * s.u) * h;
            s.x += s.u * h;
            s.bounce += (-610 * s.lift - 27 * s.bounce) * h;
            s.lift += s.bounce * h;
          }
          if (
            this.#motion.matches ||
            Math.abs(s.k - s.target) +
              Math.abs(s.x - s.side) +
              Math.abs(s.lift) +
              0.025 * (Math.abs(s.v) + Math.abs(s.u) + Math.abs(s.bounce)) <
              0.0006
          ) {
            Object.assign(s, {
              v: 0,
              u: 0,
              k: s.target,
              x: s.side,
              bounce: 0,
              lift: 0,
            });
          } else moving = true;
          const el = this.#buttons[i];
          el.style.setProperty("--k", (1 + s.k).toFixed(4));
          el.style.setProperty("--x", (this.#size * s.x).toFixed(2) + "px");
          el.style.setProperty(
            "--lift",
            (this.#size * (s.lift + s.k * 0.12)).toFixed(2) + "px",
          );
        });
        const edges = [this.#springs[0], this.#springs.at(-1)];
        const spread = Math.max(...edges.map((s) => Math.abs(s.x) + s.k * 0.5));
        this.#root
          .querySelector("nav")
          .style.setProperty(
            "--spread",
            (this.#size * spread).toFixed(2) + "px",
          );
        this.#last = moving ? now : 0;
        this.#frame = moving ? requestAnimationFrame(this.#step) : 0;
      };
      #render() {
        const nav = this.#root.querySelector("nav");
        nav.setAttribute(
          "aria-label",
          this.getAttribute("aria-label") || "Dock",
        );
        this.#buttons = this.#list.map((item, i) => {
          const el = document.createElement(item.href ? "a" : "button");
          if (item.href) {
            const url = new URL(item.href, document.baseURI);
            if (
              ["http:", "https:"].includes(url.protocol) ||
              item.href.startsWith("#")
            )
              el.href = item.href;
          } else el.type = "button";
          const icon = Object.hasOwn(glyphs, item.icon)
            ? glyphs[item.icon]
            : glyphs.star;
          el.innerHTML =
            '<i><svg aria-hidden="true" fill="white" viewBox="0 0 32 32">' +
            icon +
            "</svg></i><span></span>";
          el.querySelector("span").textContent = item.label;
          el.setAttribute("aria-label", item.label);
          el.style.setProperty("--a", item.from || "#97b8ff");
          el.style.setProperty("--b", item.to || "#6339eb");
          el.onfocus = () => {
            if (el.matches(":focus-visible")) this.#magnify(i);
          };
          el.onclick = (e) => {
            const ok = this.dispatchEvent(
              new CustomEvent("dock-select", {
                detail: { index: i, item: { ...item } },
                bubbles: true,
                cancelable: true,
              }),
            );
            if (!ok) {
              e.preventDefault();
              return;
            }
            this.setAttribute("active", i);
            this.#springs[i].bounce = 11;
            this.#magnify(this.#hover);
          };
          return el;
        });
        this.#springs = this.#buttons.map(() => ({
          target: 0,
          side: 0,
          k: 0,
          v: 0,
          x: 0,
          u: 0,
          bounce: 0,
          lift: 0,
        }));
        nav.replaceChildren(...this.#buttons);
        this.#layout();
      }
    },
  );
})();
