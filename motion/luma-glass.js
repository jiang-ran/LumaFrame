/*! luma-glass v1.1.0 · https://github.com/jiang-ran/LumaFrame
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
  const cap = (n, a, b) => Math.min(b, Math.max(a, n));
  for (const kind of ["panel", "button", "switch", "range"]) {
    const name = kind === "panel" ? "luma-glass" : "luma-glass-" + kind;
    if (customElements.get(name)) continue;
    customElements.define(
      name,
      class extends HTMLElement {
        static observedAttributes = [
          "value",
          "checked",
          "disabled",
          "min",
          "max",
          "step",
          "label",
          "blur",
          "radius",
          "tint",
        ];
        #root = this.attachShadow({ mode: "open" });
        #control;
        #glow = { x: 17, y: 0, tx: 17, ty: 0 };
        #raf = 0;
        #last = 0;
        #reduced = matchMedia("(prefers-reduced-motion: reduce)");
        #track = (now) => {
          const g = this.#glow;
          const dt = this.#last ? Math.min(now - this.#last, 60) : 16;
          this.#last = now;
          const k = this.#reduced.matches ? 1 : -Math.expm1(-0.016 * dt);
          g.x += (g.tx - g.x) * k;
          g.y += (g.ty - g.y) * k;
          const settle = Math.abs(g.x - g.tx) + Math.abs(g.y - g.ty) < 0.06;
          if (settle) {
            g.x = g.tx;
            g.y = g.ty;
            this.#last = 0;
          }
          const pane = this.#root.querySelector(".pane");
          pane.style.setProperty("--glow-x", g.x.toFixed(2) + "%");
          pane.style.setProperty("--glow-y", g.y.toFixed(2) + "%");
          this.#raf = settle ? 0 : requestAnimationFrame(this.#track);
        };
        #aim(x, y) {
          this.#glow.tx = x;
          this.#glow.ty = y;
          if (!this.#raf) this.#raf = requestAnimationFrame(this.#track);
        }
        disconnectedCallback() {
          cancelAnimationFrame(this.#raf);
          this.#raf = this.#last = 0;
        }
        constructor() {
          super();
          const body =
            kind === "button"
              ? '<button type="button"><slot></slot></button>'
              : kind === "switch"
                ? '<button type="button" role="switch"><span></span></button>'
                : kind === "range"
                  ? '<input type="range">'
                  : "<slot></slot>";
          this.#root.innerHTML = `<style>
 :host{display:${kind === "panel" ? "block" : "inline-block"};vertical-align:middle;--glow-x:17%;--glow-y:0%;--surface:var(--glass-accent,#9effd3);color:inherit}
 *{box-sizing:border-box}
 .pane{position:relative;border-radius:var(--radius,26px);isolation:isolate;background:linear-gradient(130deg,#ffffff29,#ffffff06 40%,#ffffff1b),rgba(255,255,255,var(--tint,.13));backdrop-filter:blur(var(--blur,14px)) saturate(165%);-webkit-backdrop-filter:blur(var(--blur,14px)) saturate(165%);box-shadow:0 12px 35px -10px #16153338,inset 1px 1px 2px #ffffffb0,inset -1px -1px 2px #fff6,inset 0 -6px 15px -10px #fff9,inset 0 0 1px 1px #fff4}
 .pane:before{content:"";position:absolute;inset:0;pointer-events:none;border-radius:inherit;z-index:-1;background:radial-gradient(ellipse 65% 100% at var(--glow-x) var(--glow-y),#fff4,transparent),radial-gradient(ellipse 32% 55% at calc(100% - var(--glow-x)) calc(100% - var(--glow-y)),#9cecff35,transparent)}
 .pane:after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;padding:1.2px;background:radial-gradient(ellipse 70% 100% at var(--glow-x) var(--glow-y),#fff,transparent),linear-gradient(150deg,#fff8,#fff1 55%,#fffd);mask:linear-gradient(white 0 0) content-box,linear-gradient(white 0 0);mask-composite:exclude}
 :host(luma-glass) .pane{padding:var(--glass-padding,24px)}
 button{transition:transform .32s cubic-bezier(.18,1.6,.4,1),background .2s;display:flex;gap:8px;align-items:center;justify-content:center;cursor:pointer;padding:10px 18px;font:inherit;font-weight:550;color:inherit;border-radius:inherit;background:none;border:0}
 button:not(:disabled):active{transform:scale(.96)}
 button:not(:disabled):hover{background:#fff2}
 button[role=switch]{width:52px;height:30px;padding:4px;justify-content:start;border-radius:30px;background:#09122a24;transition:background .28s,transform .32s cubic-bezier(.18,1.6,.4,1)}
 button[role=switch][aria-checked=true]{background:var(--surface)}
 span{width:22px;height:22px;border-radius:50%;background:linear-gradient(150deg,white,#edf1fa);box-shadow:0 1px 6px #0003;transition:transform .38s cubic-bezier(.24,1.52,.38,1),border-radius .23s,box-shadow .24s}
 [aria-checked=true] span{transform:translateX(22px)}
 button[role=switch]:active span{border-radius:45%;box-shadow:0 1px 12px #fff9}
 button[role=switch]:active:not([aria-checked=true]) span{transform:scaleX(1.18) translateX(2px)}
 button[role=switch]:active[aria-checked=true] span{transform:translateX(20px) scaleX(1.18)}
 button:disabled,input:disabled{opacity:.55;cursor:not-allowed}
 :host(luma-glass-range){width:100%}
 input{margin:0;display:block;appearance:none;cursor:pointer;width:100%;height:26px;border-radius:inherit;background:linear-gradient(to right,var(--surface) var(--fill),transparent var(--fill))}
 input::-webkit-slider-thumb{appearance:none;width:20px;height:20px;border-radius:50%;background:linear-gradient(135deg,white,#e5ecff);box-shadow:0 1px 5px #0004;transition:transform .26s cubic-bezier(.2,1.4,.3,1)}
 input::-moz-range-thumb{width:20px;height:20px;border:0;border-radius:50%;background:white}
 input:active::-webkit-slider-thumb{transform:scale(1.27);box-shadow:0 2px 8px #31156166,0 0 0 4px #ffffff36}
 input:active::-moz-range-thumb{transform:scale(1.27)}
 input:focus-visible,button:focus-visible{outline:2px solid currentColor;outline-offset:4px}
 @supports not (backdrop-filter:blur(1px)){.pane{background:#828aa6b0}}
 @media(prefers-reduced-motion:reduce){span,button,input::-webkit-slider-thumb{transition:none!important}span,button{transition:none!important}}
 </style><div class="pane">${body}</div>`;
          this.#control = this.#root.querySelector("button,input");
          if (kind === "switch")
            this.#control.onclick = () => {
              this.checked = !this.checked;
              this.#send("input");
              this.#send("change");
            };
          if (kind === "range")
            for (const event of ["input", "change"])
              this.#control.addEventListener(event, (e) => {
                e.stopPropagation();
                this.value = this.#control.value;
                this.#send(event);
              });
          const pane = this.#root.querySelector(".pane");
          pane.onpointermove = (e) => {
            if (this.#reduced.matches) return;
            const box = this.getBoundingClientRect();
            this.#aim(
              (100 * (e.clientX - box.left)) / box.width,
              (100 * (e.clientY - box.top)) / box.height,
            );
          };
          pane.onpointerleave = pane.onpointercancel = () => this.#aim(17, 0);
        }
        #send(name) {
          this.dispatchEvent(
            new Event(name, { bubbles: true, composed: true }),
          );
        }
        get checked() {
          return this.hasAttribute("checked");
        }
        set checked(v) {
          this.toggleAttribute("checked", Boolean(v));
        }
        get value() {
          return this.#control?.value ?? "";
        }
        set value(v) {
          this.setAttribute("value", v);
        }
        connectedCallback() {
          this.#sync();
        }
        attributeChangedCallback() {
          if (this.isConnected) this.#sync();
        }
        #sync() {
          const pane = this.#root.querySelector(".pane");
          for (const [attr, def, m, unit] of [
            ["radius", kind === "panel" ? 26 : 40, 160, "px"],
            ["blur", 14, 60, "px"],
            ["tint", 0.13, 1, ""],
          ]) {
            const v = Number(this.getAttribute(attr) ?? def);
            pane.style.setProperty(
              "--" + attr,
              cap(Number.isFinite(v) ? v : def, 0, m) + unit,
            );
          }
          const c = this.#control;
          if (!c) return;
          c.disabled = this.hasAttribute("disabled");
          if (this.hasAttribute("label"))
            c.setAttribute("aria-label", this.getAttribute("label"));
          else c.removeAttribute("aria-label");
          if (kind === "switch") c.setAttribute("aria-checked", this.checked);
          if (kind === "range") {
            c.min = this.getAttribute("min") ?? 0;
            c.max = this.getAttribute("max") ?? 100;
            c.step = this.getAttribute("step") ?? 1;
            c.value = this.getAttribute("value") ?? 50;
            pane.style.setProperty(
              "--fill",
              cap(((c.value - c.min) / (c.max - c.min || 1)) * 100, 0, 100) +
                "%",
            );
          }
        }
      },
    );
  }
})();
