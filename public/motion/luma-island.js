/*! luma-island v1.0.0 · https://github.com/jiang-ran/LumaFrame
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
      #get = (s) => this.#root.querySelector(s);
      constructor() {
        super();
        this.#root.innerHTML = `<style>
 :host{display:block;width:348px;max-width:100%;font:14px/1.4 system-ui,sans-serif;color:white;--tone:var(--island-accent,#83e5ff)}
 *{box-sizing:border-box}
 .shell{width:min(100%,240px);margin:auto;padding:11px;background:linear-gradient(145deg,#191a24,#050508 55%);border:1px solid #ffffff30;border-radius:32px;box-shadow:0 18px 34px -10px #16143460,0 3px 7px #10102025,inset 0 1px 2px #fff2;transition:width .37s cubic-bezier(.2,.88,.36,1.12),border-radius .35s;overflow:hidden}
 :host([expanded]) .shell{width:100%;border-radius:27px}
 button{border:none;font:inherit;color:inherit;background:none;cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center;outline-offset:3px}
 .head{width:100%;gap:10px;border-radius:20px}
 .art{display:grid;place-items:center;color:var(--tone);height:36px;width:36px;border-radius:50%;background:color-mix(in srgb,var(--tone) 16%,transparent);flex:none}
 strong{font-size:14px;text-overflow:ellipsis;white-space:nowrap;overflow:hidden;margin-right:auto;min-width:0}
 .ring{width:32px;height:32px;background:conic-gradient(var(--tone) var(--progress),#ffffff24 0);padding:3px;border-radius:50%;flex:none}
 .ring b{display:grid;place-items:center;background:#08090f;height:100%;border-radius:50%;font-size:10px;color:var(--tone)}
 .extra{display:grid;grid-template-rows:0fr;transition:grid-template-rows .34s ease}
 :host([expanded]) .extra{grid-template-rows:1fr}
 .inside{overflow:hidden;min-height:0}
 .caption{margin:10px 7px;color:#b9bbce;font-size:12px;overflow-wrap:anywhere}
 .bar{height:5px;border-radius:8px;background:#ffffff24;margin:14px 7px}
 .bar div{width:var(--progress);height:100%;border-radius:inherit;background:linear-gradient(90deg,#9472ff,var(--tone));transition:width .2s}
 .row{display:flex;align-items:center;gap:8px;margin:6px 6px 3px}
 .row span{color:#a1a3b6;font-size:12px;margin-right:auto}
 .row button{background:#ffffff1f;border-radius:100px;width:32px;height:32px}
 .row button:hover{background:#fff3}
 .count{font-size:11px;color:var(--tone)}
 [hidden]{display:none!important}
 .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
 @media(prefers-reduced-motion:reduce){*{transition:none!important}}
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
        get(".shell").style.setProperty("--progress", progress + "%");
        get(".head").setAttribute("aria-expanded", expanded);
        get(".extra").inert = !expanded;
        get("strong").textContent = title;
        get(".caption").textContent = job.detail ?? "";
        get(".count").textContent =
          this.length > 1 ? "+" + (this.length - 1) : "";
        get(".count").hidden = this.length < 2;
        get(".art").innerHTML = icon(type);
        get(".ring").hidden = get(".bar").hidden = type !== "task";
        get(".ring b").textContent = progress + "%";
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
        get(".pause").innerHTML = icon(job.paused ? "play" : "pause");
        if (this.#current !== job.id || get(".sr").textContent !== title) {
          get(".sr").textContent = title;
          this.#current = job.id;
        }
      }
    },
  );
})();
