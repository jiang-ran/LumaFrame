/*! luma-island v1.1.0 · https://github.com/jiang-ran/LumaFrame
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
  if (customElements.get("luma-island")) return;
  const shapes = {
    task: "M12 17V4m-5 5 5-5 5 5M4 15v5h16v-5",
    success: "M4 12l5 5L20 6",
    error: "M12 5v9m0 4v1",
    info: "M12 11v7m0-13v1",
    pause: "M8 6v12m8-12v12",
    play: "M8 5v14l11-7Z",
    close: "M6 6l12 12M6 18 18 6",
  };
  const icon = (name) =>
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    shapes[name] +
    '"/></svg>';
  customElements.define(
    "luma-island",
    class extends HTMLElement {
      #root = this.attachShadow({ mode: "open" });
      #jobs = [];
      #counter = 0;
      #timer;
      #current;
      #display = 0;
      #target = 0;
      #frame = 0;
      #last = 0;
      #paintProgress = (now) => {
        const dt = this.#last ? Math.min(64, now - this.#last) : 16;
        this.#last = now;
        this.#display += (this.#target - this.#display) * -Math.expm1(-dt / 56);
        const done = Math.abs(this.#display - this.#target) < 0.05;
        if (done) this.#display = this.#target;
        const shell = this.#get(".shell");
        shell.style.setProperty("--progress", this.#display + "%");
        shell.style.setProperty("--amount", String(this.#display / 100));
        this.#get(".ring b").textContent = Math.round(this.#display) + "%";
        this.#frame = done ? 0 : requestAnimationFrame(this.#paintProgress);
        if (done) this.#last = 0;
      };
      #stopProgress() {
        cancelAnimationFrame(this.#frame);
        this.#frame = 0;
        this.#last = 0;
      }

      #get = (s) => this.#root.querySelector(s);
      constructor() {
        super();
        this.#root.innerHTML = `<style>
 :host{display:block;width:348px;max-width:100%;font:14px/1.4 system-ui,sans-serif;color:white;--tone:var(--island-accent,#83e5ff)}
 *{box-sizing:border-box}
 .shell{width:100%;max-width:240px;margin:auto;padding:11px;background:linear-gradient(145deg,#191a24,#050508 55%);border:1px solid #ffffff30;border-radius:32px;box-shadow:0 18px 34px -10px #16143460,0 3px 7px #10102025,inset 0 1px 2px #fff2;transition:max-width .48s cubic-bezier(.18,.86,.3,1.12),border-radius .42s;overflow:hidden}
 :host([expanded]) .shell{max-width:100%;border-radius:27px}
 button{border:none;font:inherit;color:inherit;background:none;cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center;outline-offset:3px}
 .head{width:100%;gap:10px;border-radius:20px}
 .art{display:grid;place-items:center;color:var(--tone);height:36px;width:36px;border-radius:50%;background:color-mix(in srgb,var(--tone) 16%,transparent);flex:none}
 strong{font-size:14px;text-overflow:ellipsis;white-space:nowrap;overflow:hidden;margin-right:auto;min-width:0}
 .ring{width:32px;height:32px;background:conic-gradient(var(--tone) var(--progress),#ffffff24 0);padding:3px;border-radius:50%;flex:none}
 .ring b{display:grid;place-items:center;background:#08090f;height:100%;border-radius:50%;font-size:10px;color:var(--tone)}
 .extra{display:grid;grid-template-rows:0fr;transition:grid-template-rows .44s cubic-bezier(.2,.82,.26,1)}
 :host([expanded]) .extra{grid-template-rows:1fr}
 .inside{overflow:hidden;min-height:0;opacity:0;transform:translateY(-7px);transition:opacity .17s,transform .3s}
 :host([expanded]) .inside{opacity:1;transform:none;transition:opacity .25s .07s,transform .37s cubic-bezier(.2,.8,.2,1)}
 .row button{transition:transform .22s cubic-bezier(.22,1.55,.46,1),background .24s}
 .row button:active{transform:scale(.84)}
 .shell{position:relative}
 .art{box-shadow:inset 0 0 0 1px #ffffff10}
 .shell[data-state=success] .art path{stroke-dasharray:30;animation:draw .55s ease-out}
 @keyframes draw{from{stroke-dashoffset:30}to{stroke-dashoffset:0}}
 .caption{margin:10px 7px;color:#b9bbce;font-size:12px;overflow-wrap:anywhere}
 .bar{height:5px;border-radius:8px;background:#ffffff24;margin:14px 7px}
 .bar{transition:opacity .22s,height .32s,margin .32s}
 .shell:not([data-state=task]) .bar{opacity:0;height:0;margin:0 7px}
 .bar div{position:relative;overflow:hidden;width:100%;height:100%;border-radius:inherit;background:linear-gradient(90deg,#9472ff,var(--tone));transform-origin:left;transform:scaleX(var(--amount))}
 .bar div:after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,transparent 28%,#fff9,transparent 72%);animation:sweep 2.1s ease-in-out infinite}
 @keyframes sweep{from{transform:translateX(-100%)}to{transform:translateX(100%)}}
 :host(:not([expanded])) .bar div:after,.shell[data-paused] .bar div:after{animation:none;opacity:0}
 .row{display:flex;align-items:center;gap:8px;margin:6px 6px 3px}
 .row span{color:#a1a3b6;font-size:12px;margin-right:auto}
 .row button{background:#ffffff1f;border-radius:100px;width:32px;height:32px}
 .row button:hover{background:#fff3}
 .count{font-size:11px;color:var(--tone)}
 [hidden]{display:none!important}
 .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
 @media(prefers-reduced-motion:reduce){*,*:after,.shell[data-state=success] .art path{transition:none!important;animation:none!important}}
 </style><div class="sr" role="status"></div><div class="shell" hidden><button class="head" type="button"><span class="art"></span><strong></strong><span class="count"></span><span class="ring"><b></b></span></button><div class="extra" inert><div class="inside"><div class="caption"></div><div class="bar"><div></div></div><div class="row"><span></span><button class="pause" type="button"></button><button class="close" type="button">${icon("close")}</button></div></div></div></div>`;
        this.#get(".head").onclick = () => this.toggleAttribute("expanded");
        this.#get(".close").onclick = () => this.dismiss();
        this.#get(".pause").onclick = () => {
          const job = this.#jobs[0];
          if (!job) return;
          this.update(job.id, { paused: !job.paused });
          this.dispatchEvent(
            new CustomEvent("island-toggle", {
              detail: { ...job },
              bubbles: true,
            }),
          );
        };
        this.#root.addEventListener("keydown", (e) => {
          if (e.key === "Escape") {
            this.removeAttribute("expanded");
            this.#get(".head").focus();
          }
        });
      }
      static observedAttributes = ["expanded", "lang"];
      connectedCallback() {
        this.#show();
        this.#schedule();
      }
      disconnectedCallback() {
        this.#stopProgress();
        clearTimeout(this.#timer);
      }
      attributeChangedCallback() {
        if (this.isConnected) this.#show();
      }
      get current() {
        return this.#jobs[0] ? { ...this.#jobs[0] } : null;
      }
      get length() {
        return this.#jobs.length;
      }
      notify(options = {}) {
        const id = options.id ?? "task-" + ++this.#counter;
        if (this.#jobs.some((j) => j.id === id)) {
          this.update(id, options);
          return id;
        }
        this.#jobs.push({ ...options, id });
        if (this.length === 1) this.#schedule();
        this.#show();
        return id;
      }
      update(id, patch) {
        const job = this.#jobs.find((j) => j.id === id);
        if (!job) return false;
        Object.assign(job, patch, { id });
        if (job === this.#jobs[0] && ("timeout" in patch || "paused" in patch))
          this.#schedule();
        this.#show();
        return true;
      }
      dismiss(id = this.#jobs[0]?.id) {
        const i = this.#jobs.findIndex((j) => j.id === id);
        if (i === -1) return false;
        const [job] = this.#jobs.splice(i, 1);
        if (i === 0) this.#schedule();
        this.#show();
        this.dispatchEvent(
          new CustomEvent("island-dismiss", {
            detail: { ...job },
            bubbles: true,
          }),
        );
        return true;
      }
      #schedule() {
        clearTimeout(this.#timer);
        const j = this.#jobs[0];
        if (this.isConnected && j?.timeout > 0 && !j.paused)
          this.#timer = setTimeout(() => this.dismiss(j.id), j.timeout);
      }
      #show() {
        const job = this.#jobs[0],
          get = this.#get;
        get(".shell").hidden = !job;
        if (!job) {
          this.#stopProgress();
          get(".sr").textContent = "";
          this.#current = null;
          return;
        }
        const zh = (this.lang || document.documentElement.lang).startsWith(
          "zh",
        );
        const type = ["info", "success", "error", "task"].includes(job.type)
          ? job.type
          : "task";
        const expanded = this.hasAttribute("expanded");
        const progress = Math.min(
          100,
          Math.max(0, Math.round(+job.progress || 0)),
        );
        const title = String(job.title || "Notification");
        const accent = {
          success: "#68f3b3",
          error: "#ff858b",
          info: "#c5a7ff",
          task: "var(--island-accent,#83e5ff)",
        };
        get(".shell").style.setProperty("--tone", accent[type]);

        get(".head").setAttribute("aria-expanded", expanded);
        get(".extra").inert = !expanded;
        get("strong").textContent = title;
        get(".caption").textContent = job.detail ?? "";
        get(".count").textContent =
          this.length > 1 ? "+" + (this.length - 1) : "";
        get(".count").hidden = this.length < 2;
        const shell = get(".shell");
        this.#target = progress;
        if (
          this.#current !== job.id ||
          job.paused ||
          type !== "task" ||
          !this.isConnected ||
          matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
          this.#stopProgress();
          this.#display = progress;
          this.#paintProgress(0);
        } else if (!this.#frame && this.#display !== progress)
          this.#frame = requestAnimationFrame(this.#paintProgress);
        shell.toggleAttribute("data-paused", !!job.paused);
        if (shell.dataset.state !== type || this.#current !== job.id) {
          shell.dataset.state = type;
          get(".art").innerHTML = icon(type);
          if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
            for (const el of [get(".art"), get("strong"), get(".caption")]) {
              el.getAnimations().forEach((a) => a.cancel());
              el.animate(
                [
                  {
                    opacity: 0.1,
                    transform:
                      el === get(".art")
                        ? "scale(.65) rotate(-15deg)"
                        : "translateY(8px)",
                  },
                  { opacity: 1, transform: "none" },
                ],
                { duration: 360, easing: "cubic-bezier(.18,.86,.29,1.12)" },
              );
            }
          }
        }
        get(".ring").hidden = type !== "task";

        get(".row span").textContent =
          type === "task"
            ? job.paused
              ? zh
                ? "已暂停"
                : "Paused"
              : zh
                ? "进行中"
                : "In progress"
            : zh
              ? "通知"
              : "Notification";
        get(".close").setAttribute("aria-label", zh ? "关闭" : "Dismiss");
        get(".pause").hidden = type !== "task" || job.pausable === false;
        get(".pause").setAttribute(
          "aria-label",
          job.paused ? (zh ? "继续" : "Resume") : zh ? "暂停" : "Pause",
        );
        const pause = get(".pause"),
          glyph = job.paused ? "play" : "pause";
        if (pause.dataset.glyph !== glyph) {
          pause.dataset.glyph = glyph;
          pause.innerHTML = icon(glyph);
        }
        if (this.#current !== job.id || get(".sr").textContent !== title) {
          get(".sr").textContent = title;
          this.#current = job.id;
        }
      }
    },
  );
})();
