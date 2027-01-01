/*! luma-flip v1.0.0 · https://github.com/jiang-ran/LumaFrame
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
  if (customElements.get("luma-flip")) return;
  const pad = (n) => String(n).padStart(2, "0");
  class LumaFlip extends HTMLElement {
    static observedAttributes = ["seconds", "accent"];
    #root = this.attachShadow({ mode: "open" });
    #left = 0;
    #total = 0;
    #until = 0;
    #frame;
    #last = "";
    constructor() {
      super();
      this.#root.innerHTML = `<style>
:host{display:block;width:min(90%,350px);color:#f7f5ee;font:600 12px system-ui;--ink:#ff6e3d}
*{box-sizing:border-box}
.case{background:linear-gradient(155deg,#393938,#171716 56%);border-radius:25px;padding:17px 18px 15px;box-shadow:inset 0 1px 1px #ffffff45,inset 0 -3px 4px #0009,0 3px 0 #151414,0 19px 26px -9px #69250a88,0 5px 9px #30150d33;border:1px solid #121211;container-type:inline-size}
header,footer,.display,button{display:flex;align-items:center;justify-content:center}
header{gap:9px;margin-bottom:14px;font:700 10px system-ui;letter-spacing:2px;line-height:14px}
header:before{content:"";width:7px;height:7px;background:var(--ink);border-radius:50%;box-shadow:0 0 9px var(--ink)}
.track{flex:1;height:5px;background:#090907;border-radius:5px;overflow:hidden;box-shadow:0 1px 0 #ffffff20}
.fill{height:100%;background:var(--ink);transform-origin:left}
.display{gap:1.4cqw;font:700 28cqw/1 Arial,sans-serif;perspective:750px;position:relative;font-variant-numeric:tabular-nums}
.cell{flex:1;height:31cqw;position:relative;transform-style:preserve-3d;border-radius:10px;box-shadow:0 0 0 2px #090908,0 3px 2px #000}
b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;border-radius:10px;background:linear-gradient(#484846,#323231 50%,#424240 50%,#313130);box-shadow:inset 0 1px 0 #ffffff30;text-shadow:0 2px 4px #0005;backface-visibility:hidden}
.cell:after{content:"";position:absolute;top:50%;height:2px;left:0;right:0;transform:translateY(-1px);background:#121211;box-shadow:0 1px #ffffff14}
.top{clip-path:inset(0 0 50% 0)}
.bottom{clip-path:inset(50% 0 0 0)}
.sep{width:4cqw;height:4cqw;border-radius:50%;background:var(--ink);box-shadow:0 10cqw var(--ink);transform:translateY(-5cqw);margin:0 1.3cqw}
footer{margin-top:16px;gap:9px}
button{cursor:pointer;border:0;border-radius:22px;background:linear-gradient(#474746,#30302f);color:inherit;height:36px;min-width:40px;font:600 13px system-ui;box-shadow:0 2px 1px #000,inset 0 1px #ffffff28;transition:transform .16s}
button:active{transform:translateY(2px)}
svg{width:17px;height:17px;stroke:currentColor;stroke-width:2;fill:none;stroke-linejoin:round;stroke-linecap:round}
.toggle{background:var(--ink);color:#151515;gap:6px;flex:1}
.plus{padding:0 12px}
@media(prefers-reduced-motion:reduce){*{transition:none}}
</style><div class="case"><header><span></span><div class="track"><div class="fill"></div></div></header>
<div class="display" role="timer">${[0, 1, 2, 3].map((i) => (i === 2 ? '<div class="sep"></div>' : "") + '<div class="cell" aria-hidden="true"><b></b><b class="bottom"></b><b class="top"></b><b class="bottom"></b></div>').join("")}</div>
<footer><button type="button" class="reset"><svg viewBox="0 0 20 20"><path d="M3 3v5h5M3.5 8a7 7 0 1 1 .7 6"/></svg></button><button type="button" class="toggle"><svg viewBox="0 0 20 20"><path fill="currentColor"/></svg><span></span></button><button type="button" class="plus">+1 min</button></footer></div>`;
      this.#get(".toggle").onclick = () =>
        this.running ? this.pause() : this.start();
      this.#get(".reset").onclick = () => this.reset();
      this.#get(".plus").onclick = () => this.add(60);
    }
    #get = (s) => this.#root.querySelector(s);
    connectedCallback() {
      this.#accent();
      if (!this.#total) this.reset();
      else this.#tick();
    }
    disconnectedCallback() {
      cancelAnimationFrame(this.#frame);
    }
    attributeChangedCallback(key) {
      if (this.isConnected) key === "seconds" ? this.reset() : this.#accent();
    }
    #accent() {
      const color = this.getAttribute("accent");
      this.#get(".case").style.setProperty(
        "--ink",
        /^#[0-9a-f]{6}$/i.test(color) ? color : "#ff8052",
      );
    }
    get remaining() {
      return Math.ceil(
        Math.max(0, this.running ? this.#until - Date.now() : this.#left) /
          1000,
      );
    }
    get running() {
      return !!this.#until;
    }
    start() {
      if (this.running) return;
      if (!this.#left) this.reset();
      this.#until = Date.now() + this.#left;
      this.#tick();
    }
    pause() {
      if (!this.running) return;
      this.#left = Math.max(0, this.#until - Date.now());
      this.#until = 0;
      this.#tick();
    }
    reset() {
      this.#until = 0;
      this.#left = this.#total =
        Math.min(
          5999,
          Math.max(
            1,
            Math.round(Number(this.getAttribute("seconds") ?? 1500) || 1),
          ),
        ) * 1000;
      this.#tick();
    }
    add(seconds) {
      if (!Number.isFinite(seconds) || seconds <= 0) return;
      const delta = Math.min(
        Math.round(seconds * 1000),
        5999000 - this.remaining * 1000,
      );
      if (this.running) this.#until += delta;
      else this.#left += delta;
      this.#total += delta;
      this.#tick();
    }
    #tick = () => {
      cancelAnimationFrame(this.#frame);
      const active = this.running;
      if (active) {
        this.#left = Math.max(0, this.#until - Date.now());
        if (!this.#left) this.#until = 0;
      }
      const n = Math.ceil(this.#left / 1000);
      const next = pad(Math.floor(n / 60)) + pad(n % 60);
      const zh = this.lang.startsWith("zh");
      const state = this.running ? "running" : n ? "idle" : "done";
      if (this.#get(".case").dataset.state !== state) {
        this.#get(".case").dataset.state = state;
        this.#get("header span").textContent = n ? "FOCUS" : "DONE";
        this.#get(".reset").setAttribute("aria-label", zh ? "重置" : "Reset");
        this.#get(".toggle span").textContent = this.running
          ? zh
            ? "暂停"
            : "Pause"
          : n
            ? zh
              ? "开始"
              : "Start"
            : zh
              ? "再来一次"
              : "Restart";
        this.#get(".toggle path").setAttribute(
          "d",
          this.running ? "M5 4h3v12H5zM12 4h3v12h-3z" : "M6 3L16 10 6 17Z",
        );
      }
      this.#get(".fill").style.transform =
        "scaleX(" + this.#left / this.#total + ")";
      if (next !== this.#last) {
        this.#get(".display").setAttribute(
          "aria-label",
          next.slice(0, 2) + ":" + next.slice(2),
        );
        this.#root.querySelectorAll(".cell").forEach((cell, i) => {
          if (next[i] === this.#last[i]) return;
          const [base, under, front, back] = cell.children;
          for (const el of [front, back])
            el.getAnimations().forEach((a) => a.cancel());
          base.textContent = back.textContent = next[i];
          under.textContent = front.textContent = this.#last[i] || next[i];
          front.style.transform = "rotateX(-90deg)";
          if (
            !this.#last ||
            matchMedia("(prefers-reduced-motion:reduce)").matches
          )
            return;
          front.animate(
            [
              { transform: "rotateX(0deg)", filter: "brightness(1)" },
              { transform: "rotateX(-90deg)", filter: "brightness(.5)" },
            ],
            { duration: 220, easing: "ease-in" },
          );
          back.animate(
            [
              { transform: "rotateX(90deg)", filter: "brightness(.5)" },
              { transform: "rotateX(0deg)", filter: "brightness(1)" },
            ],
            {
              duration: 300,
              delay: 220,
              fill: "backwards",
              easing: "cubic-bezier(.13,.75,.33,1.12)",
            },
          );
        });
        this.#last = next;
      }
      if (this.running && this.isConnected)
        this.#frame = requestAnimationFrame(this.#tick);
      if (active && !this.running)
        this.dispatchEvent(new CustomEvent("finish", { bubbles: true }));
    };
  }
  customElements.define("luma-flip", LumaFlip);
})();
