if (["localhost", "127.0.0.1"].includes(location.hostname))
  document.querySelector(".portable")?.remove();
const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
const paths = {
  star: "M12 2 15 8.6 22 9.4 17 14.6 18.3 22 12 18.4 5.7 22 7 14.6 2 9.4 9 8.6Z",
  code: "M7 7 2 12 7 17M17 7 22 12 17 17M14 4 10 20",
  download: "M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5",
  upload: "M12 16V3M6 9l6-6 6 6M3 16v5h18v-5",
  split: "M12 2v20M8 5H3v14h5m8-14h5v14h-5",
  zoom: "M16 16l6 6M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM6 10h8M10 6v8",
  diff: "M3 3h13v13H3ZM8 8h13v13H8ZM8 12l4-4m-2 8 6-6",
  plus: "M12 4v16M4 12h16",
  minus: "M4 12h16",
  hand: "M6 12V6a1.6 1.6 0 0 1 3.2 0v5-7a1.6 1.6 0 0 1 3.2 0v7-6a1.6 1.6 0 0 1 3.2 0v6-3a1.6 1.6 0 0 1 3.2 0v7a7 7 0 0 1-12.5 4l-4-6q0-3 3.7-1Z",
  full: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
  reset: "M3 4v6h6M3 10a9 9 0 1 1 2 8",
  swap: "M7 20V4l-4 4m4-4 4 4M17 4v16l-4-4m4 4 4-4",
  export: "M4 7v14h16V7M9 8l3-4 3 4m-3-4v12",
};
for (const i of all("[data-i]"))
  i.outerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
    paths[i.dataset.i] +
    '"/></svg>';
let en = navigator.language.toLowerCase().indexOf("zh") !== 0;
const tr = (z, e) => (en ? e : z);
const lens = $("luma-lens"),
  control = $("#control"),
  slots = all(".slot");
const defaults = ["mesh.png", "prism.png"].map((name, i) => ({
  src: slots[i].querySelector("img").getAttribute("src"),
  name,
}));
let sources = defaults.slice(),
  target = 0,
  version = 0,
  stats,
  timer;
const state = { split: 50, lens: 110, diff: 16 };
const param = { split: "position", lens: "radius", diff: "threshold" };
const notify = (z, e) => {
  const toast = $("#toast");
  toast.textContent = tr(z, e);
  toast.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => (toast.hidden = true), 2900);
};
function mode(m) {
  lens.setAttribute("mode", m);
  togglePan(false);
  for (const btn of all("[data-mode]"))
    btn.setAttribute("aria-pressed", btn.dataset.mode === m);
  for (const chip of all(".chip")) chip.hidden = m !== "split";
  control.min = m === "lens" ? 32 : 0;
  control.max = m === "diff" ? 255 : m === "split" ? 100 : 210;
  control.value = state[m];
  lens.setAttribute(param[m], state[m]);
  update();
}
function update() {
  const m = lens.mode;
  $("#controlName").textContent = {
    split: tr("分界位置", "Divider"),
    lens: tr("镜片半径", "Radius"),
    diff: tr("差异阈值", "Threshold"),
  }[m];
  $("#value").textContent =
    state[m] + (m === "split" ? "%" : m === "lens" ? " px" : " / 255");
  $("#hint").textContent = lens.hasAttribute("pan")
    ? tr("拖动平移 · 再按手形按钮退出", "Drag to pan · Tap hand to exit")
    : {
        split: tr("拖动分界线，或按 ← → 微调", "Drag the divider or use ← →"),
        lens: tr("移动查看 B 图的 2× 细节", "Move to magnify B at 2×"),
        diff: tr("亮色区域表示差异", "Bright pixels indicate changes"),
      }[m];
  $("#detail").textContent = {
    split: tr(
      "向左拖动显示更多 B 图，向右显示更多 A 图。",
      "Drag left to reveal more of B or right to reveal A.",
    ),
    lens: tr(
      "底图为 A，镜内为 B。放大后可用手形工具平移。",
      "A is the base. The lens shows B. Zoom and use the hand to pan.",
    ),
    diff: stats
      ? tr("变化像素 ", "Changed pixels ") +
        stats.count.toLocaleString() +
        " / " +
        stats.total.toLocaleString() +
        " · " +
        ((100 * stats.count) / stats.total).toFixed(2) +
        "%"
      : tr(
          "按原始尺寸居中比较 RGBA 通道。",
          "Comparing centered RGBA pixels at original size.",
        ),
  }[m];
  $("#scale").textContent = Math.round(lens.zoom * 100) + "%";
  $("#pan").disabled = lens.zoom === 1;
  $("#minus").disabled = lens.zoom === 1;
  $("#plus").disabled = lens.zoom === 8;
  $("code").textContent =
    '<script src="./luma-lens.js"></script>\n<luma-lens before="before.png" after="after.png"\n  mode="' +
    m +
    '" ' +
    param[m] +
    '="' +
    state[m] +
    '" zoom="' +
    lens.zoom +
    '"></luma-lens>';
}
for (const btn of all("[data-mode]"))
  btn.onclick = () => mode(btn.dataset.mode);
function togglePan(value) {
  lens.toggleAttribute("pan", value);
  $("#pan").setAttribute("aria-pressed", value);
  update();
}
function zoom(v) {
  lens.setAttribute("zoom", Math.max(1, Math.min(8, v)));
  if (lens.zoom === 1) togglePan(false);
  update();
}
$("#plus").onclick = () => zoom(lens.zoom + 0.5);
$("#minus").onclick = () => zoom(lens.zoom - 0.5);
$("#scale").onclick = () => zoom(1);
$("#pan").onclick = () => togglePan(!lens.hasAttribute("pan"));
$("#expand").hidden = !document.fullscreenEnabled;
$("#expand").onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : $(".stage").requestFullscreen();
function reset() {
  lens.reset();
  Object.assign(state, { split: 50, lens: 110, diff: 16 });
  mode(lens.mode);
}
$("#reset").onclick = reset;
control.oninput = () => {
  state[lens.mode] = +control.value;
  lens.setAttribute(param[lens.mode], control.value);
  update();
};
lens.addEventListener("lens-change", (e) => {
  state.split = Math.round(e.detail.position);
  if (lens.mode === "diff") state.diff = e.detail.threshold;
  control.value = state[lens.mode];
  update();
});
lens.addEventListener("lens-diff", (e) => {
  stats = e.detail;
  update();
});
lens.addEventListener("lens-ready", (e) => {
  const dims = e.detail.map(([w, h]) => w + " × " + h);
  $("#size").textContent =
    dims[0] === dims[1] ? dims[0] + " px" : dims.join(" / ");
});
lens.addEventListener("lens-error", () => {
  $("#size").textContent = "";
});
function apply(next) {
  version++;
  for (const s of sources)
    if (!next.includes(s) && s.file) URL.revokeObjectURL(s.src);
  sources = next;
  stats = null;
  slots.forEach((slot, i) => {
    slot.querySelector("img").src = next[i].src;
    slot.querySelector("small").textContent = next[i].name;
    lens.setAttribute(i ? "after" : "before", next[i].src);
  });
  reset();
}
$("#swap").onclick = () => apply(sources.slice().reverse());
$("#restore").onclick = () => apply(defaults.slice());
async function load(files, start) {
  if (!files.length) return;
  const id = ++version;
  const next = sources.slice(),
    created = [];
  try {
    if (files.length > 2) throw Error();
    for (const [i, file] of Array.from(files).entries()) {
      if (
        !/^image\/(png|jpeg|webp|avif)$/.test(file.type) ||
        file.size > 24 * 1024 ** 2
      )
        throw Error();
      const img = new Image(),
        src = URL.createObjectURL(file);
      created.push(src);
      img.src = src;
      await img.decode();
      if (img.naturalWidth * img.naturalHeight > 32000000) throw Error();
      next[(start + i) % 2] = { file, src, name: file.name };
    }
    if (version !== id) throw Error();
    apply(next);
  } catch {
    created.forEach((src) => URL.revokeObjectURL(src));
    if (version === id)
      notify(
        "请选择 1–2 张 PNG、JPEG、WebP 或 AVIF，每张 ≤24 MB、3200 万像素。",
        "Use 1–2 PNG, JPEG, WebP or AVIF images up to 24 MB and 32 MP each.",
      );
  }
}
function browse(i) {
  target = i;
  $("#files").click();
}
slots.forEach((slot, i) => (slot.onclick = () => browse(i)));
$("#browse").onclick = () => browse(0);
$("#files").onchange = (e) => {
  load([...e.target.files], target);
  e.target.value = "";
};
for (const zone of [...slots, $(".image")]) {
  zone.ondragover = (e) => {
    e.preventDefault();
    zone.classList.add("over");
  };
  zone.ondragleave = () => zone.classList.remove("over");
  zone.ondrop = (e) => {
    e.preventDefault();
    zone.classList.remove("over");
    load([...e.dataTransfer.files], Number(zone.dataset.slot || 0));
  };
}
$("#copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText($("code").textContent);
    notify("已复制嵌入代码", "Embed copied");
  } catch {
    const r = document.createRange();
    r.selectNodeContents($("code"));
    getSelection().removeAllRanges();
    getSelection().addRange(r);
    $("code").scrollIntoView();
    notify("请手动复制所选代码", "Copy the selected code");
  }
};
async function read(url) {
  if (url === "luma-lens.js" && $("#plugin"))
    return new Response($("#plugin").textContent);
  const res = await fetch(url);
  if (!res.ok) throw Error();
  return res;
}
async function data(s) {
  const blob = s.file || (await (await read(s.src)).blob());
  return new Promise((ok, fail) => {
    const r = new FileReader();
    r.onload = () => ok(r.result);
    r.onerror = fail;
    r.readAsDataURL(blob);
  });
}
$("#export").onclick = async () => {
  const btn = $("#export");
  btn.disabled = true;
  try {
    const [script, a, b] = await Promise.all([
      read("luma-lens.js").then((r) => r.text()),
      ...sources.map(data),
    ]);
    const html = `<!doctype html><html lang="${en ? "en" : "zh-CN"}"><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>LumaLens</title>
 <style>body{margin:0;background:#0a0e18;color:#ecf3ff;font:15px system-ui;display:grid;place-content:center;min-height:100vh}main{width:min(95vw,1300px)}luma-lens{height:min(68vh,65vw);width:100%;aspect-ratio:auto}button,input{cursor:pointer;accent-color:#90f4d5}button{background:#222939;color:inherit;border:none;border-radius:9px;padding:10px 14px}button[aria-pressed=true]{background:#90f4d5;color:#122525}footer{display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;margin-top:18px}</style>
 <main><h2>LumaLens</h2><luma-lens mode="${lens.mode}" position="${state.split}" radius="${state.lens}" threshold="${state.diff}" zoom="${lens.zoom}" before="${a}" after="${b}"></luma-lens>
 <footer><button data-mode="split">${tr("滑动对比", "Split")}</button><button data-mode="lens">${tr("放大镜", "Loupe")}</button><button data-mode="diff">${tr("像素差异", "Diff")}</button><input aria-label="Zoom" type="range" min="1" step=".5" max="8" value="${lens.zoom}"><button id="pan">${tr("平移", "Pan")}</button></footer></main>
 <script>${script.replace(/<\/script/gi, "<\\/script")}</script>
 <script>
 const l=document.querySelector("luma-lens"),buttons=document.querySelectorAll("[data-mode]"),pan=document.getElementById("pan")
 function mode(m){l.setAttribute("mode",m);l.removeAttribute("pan");pan.setAttribute("aria-pressed","false");buttons.forEach(b=>b.setAttribute("aria-pressed",b.dataset.mode===m))}
 mode(l.mode)
 buttons.forEach(b=>b.onclick=()=>mode(b.dataset.mode))
 document.querySelector("input").oninput=e=>l.setAttribute("zoom",e.target.value)
 pan.onclick=()=>pan.setAttribute("aria-pressed",l.toggleAttribute("pan"))
 </script></html>`;
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([html], { type: "text/html;charset=utf-8" }),
    );
    link.download = "LumaLens.html";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  } catch {
    notify("导出失败，请刷新重试", "Export failed. Refresh and retry.");
  } finally {
    btn.disabled = false;
  }
};
function language() {
  document.documentElement.lang = en ? "en" : "zh-CN";
  lens.lang = en ? "en" : "zh";
  $("#language").textContent = en ? "中文" : "EN";
  for (const el of all("[data-en]")) {
    el.dataset.zh ??= el.textContent;
    el.textContent = tr(el.dataset.zh, el.dataset.en);
  }
  for (const el of all("[data-label]")) {
    el.dataset.original ??= el.getAttribute("aria-label");
    el.title = tr(el.dataset.original, el.dataset.label);
    el.setAttribute("aria-label", el.title);
  }
  update();
}
$("#language").onclick = () => {
  en = !en;
  language();
};
if ($("#plugin")) {
  const link = $("a[download]");
  link.href = URL.createObjectURL(
    new Blob([$("#plugin").textContent], { type: "text/javascript" }),
  );
  link.download = "luma-lens.js";
}
mode("split");
language();
