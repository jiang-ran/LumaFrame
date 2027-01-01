/*! luma-deck v1.0.0 · https://github.com/jiang-ran/LumaFrame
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
  if (customElements.get("luma-deck")) return;
  // The sample prints are vectors. Supply your own image URLs through .items.
  const prints = [
    [
      "Fuji",
      "JAPAN",
      "#f77879",
      "#ffe4ad",
      `<circle cx="150" cy="65" r="33" fill="#fff2cd"/>
<path fill="#69709e" d="M-5 140 40 103 73 66 99 66 127 101 210 149Z"/>
<path fill="#fcf3ec" d="M45 99 73 66H99L123 97 99 84 101 95 83 79 71 91 73 82Z"/>
<path fill="#374274" d="M0 97 42 116 57 111 82 125 123 115 187 101 200 103V180H0"/>
<path fill="#f7ae9f" d="M0 126H200V168H0"/><path fill="#fff2bd" d="M87 130h83l-43 2 50 2-91 4 36-5Z"/>
<path fill="#282344" d="M0 118 88 146 200 137V200H0Z"/>
<path stroke="#ad3030" stroke-width="6" d="M131 148 134 99M177 148 174 99M120 111H188M124 100H184"/>
<path stroke="#321f36" stroke-width="5" fill="none" d="M113 94Q153 101 195 94"/>`,
    ],
    [
      "Sahara",
      "MOROCCO",
      "#f05d31",
      "#ffdc85",
      `<circle fill="#fff1ae" cx="100" cy="75" r="44"/>
<path fill="#ea7337" d="M0 90Q41 62 101 100T200 75V200H0"/>
<path fill="#ffb042" d="M0 137Q47 106 147 86L84 172Z"/>
<path fill="#bb3c22" d="M147 86Q136 101 200 116V200H0Q118 129 147 86"/>
<path fill="#762433" d="M0 110Q60 108 115 148L200 103V200H0"/>
<path fill="#28152c" d="M0 144Q124 172 200 113V200H0"/>
<path stroke="#6a2a2d" stroke-width="2" fill="none" d="M54 61q6 -2 11 3 3 -7 10 -8 M77 48q4 -1 8 2 3 -6 9 -6"/>`,
    ],
    [
      "Lofoten",
      "NORWAY",
      "#18205b",
      "#6ae1e5",
      `<path fill="#59ffd3" opacity=".6" d="M0 82 Q52 -5 120 34T200 6Q171 81 104 52T0 82"/><circle cx="70" cy="58" r="18" fill="#f2fbff"/>
<path fill="#407fa1" d="M0 120 52 80 96 110 149 51 200 104V200H0"/>
<path fill="#c2fbff" d="M106 99 149 51 182 85 152 69 151 88 139 71Z"/>
<path fill="#132955" d="M0 99 44 106 76 128 200 91V200H0"/>
<path fill="#4bb9c7" d="M60 126H200V158H0V145Z"/>
<path fill="#071d39" d="M0 139L200 153V200H0Z"/>
${[3, 24, 46, 72, 168, 193].map((x, i) => '<path transform="translate(' + x + " 155) scale(" + [1, 0.8, 0.59, 0.43, 0.56, 1][i] + ')" fill="#081e3c" d="M0 -89L-13 -54H-8L-19 -30H-11L-26 0H26L11 -30H19L8 -54H13Z"/>').join("")}`,
    ],
  ].map(([title, subtitle, top, bottom, art]) => ({
    title,
    subtitle,
    image:
      "data:image/svg+xml;charset=utf-8," +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${top}"/><stop offset=".65" stop-color="${bottom}"/></linearGradient><rect width="200" height="200" fill="url(#sky)"/>${art}</svg>`,
      ),
  }));
  class LumaDeck extends HTMLElement {
    static observedAttributes = ["index", "spread"];
    #items = prints;
    #index = 0;
    #drag = null;
    #root = this.attachShadow({ mode: "open" });
    constructor() {
      super();
      this.#root.innerHTML = `<style>
:host{display:block;width:min(100%,480px);font:14px system-ui;color:#2b2734;user-select:none}
.track{height:195px;position:relative;touch-action:pan-y;cursor:grab;isolation:isolate;overflow:clip;overflow-clip-margin:14px}
.track:active{cursor:grabbing}
.card{position:absolute;inset:0;margin:auto;width:min(42%,178px);aspect-ratio:1;height:fit-content;border-radius:19px;overflow:hidden;box-shadow:0 8px 18px #261d422d,0 1px 2px #1b133d29;color:white;background:#283554;transition:transform .63s cubic-bezier(.19,.93,.23,1.08),opacity .35s}
img{width:100%;aspect-ratio:1;object-fit:cover;display:block;pointer-events:none}
.card:after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 48%,#0a0f2dcf);box-shadow:inset 0 0 0 1px #ffffff52;border-radius:inherit}
strong,small{position:absolute;z-index:1;left:10%;right:5%;bottom:8%;font:italic 600 clamp(24px,7vw,32px) Georgia,serif;letter-spacing:-1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
small{bottom:32%;font:700 9px system-ui;letter-spacing:2px}
strong,small{transition:opacity .23s .1s,transform .38s .08s}
.card[aria-hidden=true] :is(strong,small){opacity:0;transform:translateY(8px);transition-delay:0s}
.controls{display:flex;align-items:center;justify-content:center;gap:14px;margin-top:6px}
button{border:1px solid #19103110;border-radius:50%;background:#ffffffd9;width:32px;height:32px;display:grid;place-items:center;color:inherit;cursor:pointer;transition:transform .23s;box-shadow:0 2px 3px #12153a0a}
button:active{transform:scale(.86)}
.dots{display:flex;gap:4px;align-items:center;max-width:42%;overflow:hidden}
i{height:5px;width:5px;background:#39315540;border-radius:8px;transition:.4s}
i.on{width:21px;background:#342a50}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
</style><div class="track"></div><div class="controls"><button type="button"><svg width="16" height="16"><path d="M10 3L5 8l5 5" stroke="currentColor" stroke-width="2" fill="none"/></svg></button><div class="dots" aria-live="polite"></div><button type="button"><svg width="16" height="16"><path d="M6 3l5 5-5 5" stroke="currentColor" stroke-width="2" fill="none"/></svg></button></div>`;
      const track = this.#root.querySelector(".track");
      this.#root
        .querySelectorAll("button")
        .forEach(
          (b, i) => (b.onclick = () => this.go(this.#index + (i ? 1 : -1))),
        );
      this.#root.addEventListener("keydown", (e) => {
        if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
          e.preventDefault();
          this.go(this.#index + (e.key === "ArrowRight" ? 1 : -1));
        }
      });
      track.onpointerdown = (e) => {
        if (!e.isPrimary || e.button !== 0) return;
        track.setPointerCapture(e.pointerId);
        this.#drag = {
          x: e.clientX,
          id: e.pointerId,
          step: Number(e.target.closest(".card")?.dataset.step || 0),
        };
      };
      track.onpointermove = (e) => {
        if (this.#drag?.id === e.pointerId)
          this.#layout(
            Math.max(-1, Math.min(1, (e.clientX - this.#drag.x) / 140)),
          );
      };
      track.onlostpointercapture = () => {
        this.#drag = null;
        this.#layout();
      };
      track.onpointerup = (e) => {
        if (this.#drag?.id !== e.pointerId) return;
        const dx = e.clientX - this.#drag.x;
        const step =
          Math.abs(dx) > 32
            ? -Math.sign(dx)
            : Math.abs(dx) < 6
              ? this.#drag.step
              : 0;
        this.#drag = null;
        this.go(this.#index + step);
      };
    }
    connectedCallback() {
      this.#build();
    }
    attributeChangedCallback(key) {
      if (!this.isConnected) return;
      if (key === "index") this.go(+this.getAttribute(key));
      else this.#layout();
    }
    get items() {
      return this.#items.slice();
    }
    set items(list) {
      if (!Array.isArray(list) || list.length < 2)
        throw new TypeError("Provide at least two slides");
      this.#items = list.slice();
      if (this.isConnected) this.#build();
    }
    get index() {
      return this.#index;
    }
    #build() {
      const zh = this.lang.startsWith("zh");
      this.#root
        .querySelectorAll("button")
        .forEach((b, i) =>
          b.setAttribute(
            "aria-label",
            (zh ? ["上一张", "下一张"] : ["Previous", "Next"])[i],
          ),
        );
      const track = this.#root.querySelector(".track");
      track.replaceChildren();
      this.#items.forEach((item, i) => {
        const card = document.createElement("div");
        card.className = "card";
        card.innerHTML =
          '<img draggable="false" alt=""><small></small><strong></strong>';
        card.querySelector("img").src = item.image;
        card.querySelector("small").textContent = item.subtitle ?? "";
        card.querySelector("strong").textContent = item.title;
        track.append(card);
      });
      this.#root.querySelector(".dots").innerHTML = "<i></i>".repeat(
        this.#items.length,
      );
      this.go(+this.getAttribute("index"), false);
    }
    go(n, notify = true) {
      const length = this.#items.length;
      const last = this.#index;
      this.#index =
        (((Number.isFinite(n) ? Math.trunc(n) : 0) % length) + length) % length;
      this.#layout();
      const dots = this.#root.querySelector(".dots");
      dots
        .querySelectorAll("i")
        .forEach((d, i) => d.classList.toggle("on", i === this.#index));
      dots.setAttribute(
        "aria-label",
        this.#index + 1 + " / " + length + " " + this.#items[this.#index].title,
      );
      if (notify && last !== this.#index)
        this.dispatchEvent(
          new CustomEvent("deck-change", {
            detail: { index: this.#index, item: this.#items[this.#index] },
            bubbles: true,
          }),
        );
    }
    #layout(dx = 0) {
      const length = this.#items.length;
      const spread = Math.min(
        90,
        Math.max(35, Number(this.getAttribute("spread")) || 68),
      );
      this.#root.querySelectorAll(".card").forEach((card, i) => {
        let step = i - this.#index;
        if (Math.abs(step) > length / 2) step -= Math.sign(step) * length;
        const f = step + dx;
        const wrapped = Math.abs(step - Number(card.dataset.step)) > 1;
        card.dataset.step = step;
        card.style.zIndex = String(
          wrapped ? 1 : 100 - Math.round(Math.abs(f) * 40),
        );
        card.style.opacity = Math.abs(f) > 1.6 ? "0" : "1";
        card.style.pointerEvents = Math.abs(step) > 1 ? "none" : "auto";
        card.setAttribute("aria-hidden", String(step !== 0));
        card.style.transitionDuration = this.#drag ? "0s" : "";
        card.style.transform =
          "translate(" +
          f * spread +
          "%," +
          Math.abs(f) * 4 +
          "%) rotate(" +
          f * 10 +
          "deg) scale(" +
          Math.max(0.55, 1 - 0.16 * Math.abs(f)) +
          ")";
      });
    }
  }
  customElements.define("luma-deck", LumaDeck);
})();
