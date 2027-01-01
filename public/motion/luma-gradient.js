/*! luma-gradient v1.0.0 · https://github.com/jiang-ran/LumaFrame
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
  if (customElements.get("luma-gradient")) return;
  const palettes = [
    "#4934ec,#ff66b5,#ffcf64",
    "#002b75,#00c4bb,#daff80",
    "#ff634f,#fbba6e,#8252e7",
    "#1a125c,#715cfe,#82efff",
  ];
  class LumaGradient extends HTMLElement {
    static observedAttributes = ["angle", "midpoint", "colors"];
    #root = this.attachShadow({ mode: "open" });
    constructor() {
      super();
      this.#root.innerHTML = `<style>
:host{display:block;width:min(90%,346px);font:13px system-ui;color:#211e34}
*{box-sizing:border-box}
.frame{background:#fcfbff;padding:10px;border-radius:22px;box-shadow:0 15px 35px -10px #57359444,0 2px 6px #24104812,inset 0 0 0 1px white}
.preview{height:110px;position:relative;overflow:hidden;border-radius:14px;background:#593beb}
.paint,.old{position:absolute;inset:0}
header,footer,section{display:flex;align-items:center;gap:9px}
header{position:relative;justify-content:space-between;padding:10px}
button,output{background:#15102d72;backdrop-filter:blur(12px);color:white;border:1px solid #ffffff40;border-radius:20px;padding:0 11px;height:30px;display:flex;align-items:center;gap:6px;font:600 12px system-ui}
output{font-variant-numeric:tabular-nums}
button{cursor:pointer;transition:transform .2s}
button:active{transform:scale(.92)}
svg{width:16px;height:16px;stroke:currentColor;stroke-width:1.7;fill:none;stroke-linecap:round;stroke-linejoin:round}
input{cursor:pointer;margin:0;min-width:0}
input[type=range]{appearance:none;width:100%;height:24px;background:transparent}
input::-webkit-slider-runnable-track{height:5px;background:var(--track,#e8e6f2);border-radius:6px}
input::-webkit-slider-thumb{appearance:none;width:18px;height:18px;border-radius:50%;background:var(--handle,#363049);border:3px solid white;margin-top:-6px;box-shadow:0 1px 5px #18102960}
input::-moz-range-track{height:5px;background:var(--track,#e8e6f2)}
input::-moz-range-thumb{background:var(--handle,#363049);border:3px solid white;border-radius:50%}
section{position:absolute;bottom:9px;left:14px;right:14px;--track:#ffffff80}
section span{color:white;min-width:30px;text-shadow:0 1px 4px #0008;font-weight:bold}
footer{padding:12px 4px 3px;justify-content:space-between;gap:5px}
label{position:relative;flex:1;padding:4px 2px;background:#f0eff8;border-radius:9px;display:grid;justify-items:center;gap:3px;font:600 11px monospace}
label:focus-within{outline:2px solid #714aff}
i{width:96%;height:17px;border-radius:6px}
input[type=color]{position:absolute;inset:0;height:100%;width:100%;opacity:0}
footer button{padding:0 9px;height:44px;border-radius:11px;background:#211e34;justify-content:center;min-width:65px}
.angle{display:flex;align-items:center;gap:9px;padding:0 6px;margin-top:8px}
.angle svg{flex:none}
textarea{width:100%;font-size:12px}
@media(prefers-reduced-motion:reduce){button{transition:none}}
</style><div class="frame"><div class="preview"><div class="paint"></div><div class="old" hidden></div><header><output></output><button type="button" class="cycle"><svg viewBox="0 0 20 20"><path d="M2 5h2c5 0 6 10 11 10h3l-3-3m3 3-3 3M2 15h2q2 0 4-3m4-5q1-2 3-2h3l-3-3m3 3-3 3"/></svg><b></b></button></header><section><input type="range" min="5" max="95"><span></span></section></div>
<div class="angle"><svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="8"/><path d="M10 12V4m-3 3 3-3 3 3"/></svg><input type="range" min="0" max="360"></div>
<footer>${'<label><i></i><input type="color"><span></span></label>'.repeat(3)}
<button type="button" class="copy" aria-live="polite"><svg viewBox="0 0 20 20"><rect x="7" y="7" width="11" height="11" rx="3"/><path d="M12 4V2H4Q2 2 2 4V12H4"/></svg>CSS</button></footer><textarea hidden readonly></textarea></div>`;
      this.#root.addEventListener("input", (e) => {
        const el = e.target;
        if (el.type === "color")
          this.setAttribute(
            "colors",
            Array.from(
              this.#root.querySelectorAll("input[type=color]"),
              (c) => c.value,
            ).join(","),
          );
        else
          this.setAttribute(
            el.closest("section") ? "midpoint" : "angle",
            el.value,
          );
        this.#emit();
      });
      this.#get(".cycle").onclick = () => {
        const old = this.#get(".old");
        old.style.background = this.value;
        this.setAttribute(
          "colors",
          palettes[
            (palettes.indexOf(this.colors.join(",")) + 1) % palettes.length
          ],
        );
        if (!matchMedia("(prefers-reduced-motion:reduce)").matches) {
          old.hidden = false;
          old.getAnimations().forEach((a) => a.cancel());
          old.animate([{ opacity: 1 }, { opacity: 0 }], {
            duration: 450,
            fill: "forwards",
            easing: "ease-out",
          }).onfinish = () => (old.hidden = true);
        }
        this.#emit();
      };
      this.#get(".copy").onclick = async () => {
        const btn = this.#get(".copy"),
          label = btn.innerHTML;
        const css = "background: " + this.value + ";";
        try {
          await navigator.clipboard.writeText(css);
          if (btn.textContent !== "✓") {
            btn.textContent = "✓";
            setTimeout(() => (btn.innerHTML = label), 1300);
          }
        } catch {
          const el = this.#get("textarea");
          el.hidden = false;
          el.value = css;
          el.select();
        }
      };
    }
    #get = (s) => this.#root.querySelector(s);
    #emit() {
      this.dispatchEvent(
        new CustomEvent("gradient-change", {
          detail: { value: this.value },
          bubbles: true,
        }),
      );
    }
    get colors() {
      const c = (this.getAttribute("colors") || "")
        .toLowerCase()
        .split(",")
        .map((v) => v.trim());
      return c.length === 3 && c.every((v) => /^#[a-f0-9]{6}$/.test(v))
        ? c
        : palettes[0].split(",");
    }
    get value() {
      const [a, b, c] = this.colors;
      return (
        "linear-gradient(" +
        this.#get(".angle input").value +
        "deg, " +
        a +
        ", " +
        b +
        " " +
        this.#get("section input").value +
        "%, " +
        c +
        ")"
      );
    }
    connectedCallback() {
      this.#render();
    }
    attributeChangedCallback() {
      if (this.isConnected) this.#render();
    }
    #render() {
      const zh = this.lang.startsWith("zh");
      const mid = this.#get("section input"),
        angle = this.#get(".angle input");
      mid.value = this.getAttribute("midpoint") ?? 50;
      angle.value = this.getAttribute("angle") ?? 120;
      mid.setAttribute("aria-label", zh ? "中间色位置" : "Middle stop");
      angle.setAttribute("aria-label", zh ? "角度" : "Angle");
      this.#get(".cycle b").textContent = zh ? "换色" : "Palette";
      this.#get(".copy").setAttribute(
        "aria-label",
        zh ? "复制 CSS" : "Copy CSS",
      );
      this.#get(".preview .paint").style.background = this.value;
      this.#get("textarea").hidden = true;
      this.#get("section span").textContent = mid.value + "%";
      mid.style.setProperty("--handle", this.colors[1]);
      this.#get("output").textContent = angle.value + "°";
      this.#get(".angle svg").style.transform =
        "rotate(" + angle.value + "deg)";
      this.#root.querySelectorAll("label").forEach((el, i) => {
        const c = this.colors[i];
        el.querySelector("i").style.background = c;
        el.querySelector("span").textContent = c.toUpperCase();
        const field = el.querySelector("input");
        field.value = c;
        field.setAttribute("aria-label", (zh ? "颜色 " : "Color ") + (i + 1));
      });
    }
  }
  customElements.define("luma-gradient", LumaGradient);
})();
