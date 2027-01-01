const $ = (s) => document.querySelector(s);
const all = (s) => [...document.querySelectorAll(s)];
let en = navigator.language.slice(0, 2) !== "zh";
const t = (cn, us) => (en ? us : cn);
const dialog = $("dialog");
if (
  $("script#source-dock") ||
  ["localhost", "127.0.0.1"].includes(location.hostname)
)
  $(".pack").remove();
const names = [
  "deck",
  "gradient",
  "flip",
  "trend",
  "dock",
  "island",
  "flow",
  "glass",
];
const nameOf = (id) => "Luma" + id[0].toUpperCase() + id.slice(1);
const definitions = {
  deck: [
    ["spread", "卡片间距", "Spread", 35, 90, 1, 68],
    ["index", "起始卡片", "Start at", 0, 2, 1, 0],
  ],
  gradient: [
    ["angle", "渐变角度", "Angle", 0, 360, 1, 120],
    ["midpoint", "色标位置", "Stop (%)", 5, 95, 1, 50],
  ],
  flip: [
    ["seconds", "时长（秒）", "Seconds", 1, 5999, 1, 1500],
    [
      "accent",
      "强调色",
      "Accent",
      ["#ff8052", "#ffcf64", "#83e5ff"],
      0,
      0,
      "#ff8052",
    ],
  ],
  trend: [
    ["days", "时间范围", "Days", ["7", "14", "30"], 0, 0, "7"],
    [
      "accent",
      "曲线颜色",
      "Line",
      ["#b8fc78", "#83e5ff", "#ff8052"],
      0,
      0,
      "#b8fc78",
    ],
  ],

  dock: [
    ["size", "图标尺寸", "Icon size", 32, 68, 1, 52],
    ["magnification", "放大倍数", "Scale", 1, 2, 0.05, 1.6],
  ],
  island: [
    ["progress", "初始进度", "Progress", 0, 98, 1, 64],
    ["expanded", "初始状态", "Start", ["compact", "expanded"], 0, 0, "compact"],
    [
      "accent",
      "环形指示器",
      "Ring",
      ["#83e5ff", "#a6ffab", "#ffc27a"],
      0,
      0,
      "#83e5ff",
    ],
  ],
  flow: [
    [
      "palette",
      "配色",
      "Palette",
      ["aurora", "ember", "ice", "iris"],
      0,
      0,
      "aurora",
    ],
    ["speed", "流速", "Speed", 0.1, 2.5, 0.1, 0.75],
    ["density", "粒子密度", "Density", 0.2, 1.5, 0.1, 1],
  ],
  glass: [
    ["blur", "模糊半径", "Blur", 0, 36, 1, 12],
    ["radius", "面板圆角", "Radius", 0, 50, 1, 28],
    ["tint", "白色叠加", "Tint", 0, 0.7, 0.01, 0.14],
  ],
};
const defaults = (id) =>
  Object.fromEntries(definitions[id].map(([k, , , , , , v]) => [k, v]));
const settings = Object.fromEntries(names.map((id) => [id, defaults(id)]));
function landscape() {
  let seed = 87;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const layers = [
    "#b97799",
    "#866095",
    "#604e89",
    "#3e4079",
    "#232e60",
    "#111e43",
  ];
  let mountains = "",
    water = "",
    stars = "";
  for (let i = 0; i < layers.length; i++) {
    let line = "";
    for (let x = 0; x <= 800; x += 3) {
      const edge = Math.abs(x - 420) / 400;
      const y =
        196 +
        18 * i -
        95 * edge ** 1.6 +
        Math.sin(x * 0.013 + i * 2) * 25 +
        Math.sin(x * 0.034 + i) * 7 +
        Math.cos(0.22 * x) * 2 +
        rand() * 4;
      line += x + "," + y.toFixed(1) + " ";
    }
    mountains +=
      '<polygon fill="' + layers[i] + '" points="0,410 ' + line + '800,410"/>';
  }
  for (let i = 0; i < 130; i++) {
    const y = rand() * 135;
    water +=
      '<rect x="' +
      (468 + (rand() - 0.5) * (y + 35)) +
      '" y="' +
      (266 + y) +
      '" width="' +
      (2 + rand() * 25) +
      '" height="1.2" opacity="' +
      (0.08 + rand() * 0.37) +
      '"/>';
    stars +=
      '<circle cx="' +
      rand() * 800 +
      '" cy="' +
      rand() * 140 +
      '" r="' +
      rand() * 1.4 +
      '" opacity="' +
      (0.15 + rand() * 0.75) +
      '"/>';
  }
  return `<svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;z-index:-1">
 <defs>
 <linearGradient id="sunset" x2="0" y2="1"><stop stop-color="#403b89"/><stop offset=".28" stop-color="#ce79b2"/><stop offset=".52" stop-color="#ffc68c"/></linearGradient>
 <linearGradient id="sea" x2="0" y2="1"><stop stop-color="#fbac98"/><stop offset=".5" stop-color="#8766a9"/><stop offset="1" stop-color="#343778"/></linearGradient>
 <radialGradient id="shine"><stop stop-color="#ffdda0"/><stop offset="1" stop-color="#ffad77" stop-opacity="0"/></radialGradient>
 </defs>
 <rect width="800" height="400" fill="url(#sunset)"/><g fill="#fff">${stars}</g>
 <ellipse cx="470" cy="147" rx="300" ry="190" fill="url(#shine)"/><circle cx="470" cy="144" r="44" fill="#fff5c1"/>
 ${mountains}
 <path fill="url(#sea)" d="M0 265H800V400H0Z"/><g fill="#ffefb8">${water}</g>
 <path fill="#172455" d="M0 230Q140 249 250 272L72 290 314 321 85 390 0 400ZM800 233 680 266 595 274 741 278 650 294 790 303 800 308Z"/>
 <path fill="#0e1537" d="M0 262 120 304 184 324 92 344 238 400H0ZM800 282 706 327 541 373 494 400H800Z"/>
 </svg>`;
}
const css = {
  deck: `.deck{background:radial-gradient(ellipse at 50% 32%,#fff,#e4e0f2 75%,#d4cfe5)}`,
  gradient: `.gradient{background:radial-gradient(ellipse at 2% 1%,#fff2de,transparent 66%),radial-gradient(ellipse at 100% 95%,#b2dafd,transparent 67%),#d6b6fb}`,
  flip: `.flip{background:radial-gradient(#97250635 .75px,transparent 1px) 0 0 / 5px 5px,linear-gradient(135deg,#ffa575,#fa6231 65%,#ee4f2e)}`,
  trend: `.trend{background:radial-gradient(ellipse at top left,#616986,transparent 80%),linear-gradient(130deg,#353747,#181c2d)}`,
  dock: `.dock{background:#543779}.dock luma-dock{margin-top:72px;width:min(100%,540px)}.dock output{position:absolute;top:12px;color:#fff;font-size:13px;font-weight:600;text-shadow:0 1px 7px #37234a}`,
  island: `.island{background:radial-gradient(ellipse at 0 10%,#ffedd9,transparent 60%),radial-gradient(ellipse at 90% 107%,#eab3fd,transparent 72%),linear-gradient(140deg,#ffc1a9,#ffc1d9 45%,#becafa);color:white}
 .island:before,.island:after{content:"";position:absolute;width:140%;height:100%;background:linear-gradient(#fffdff6b,transparent 55%);box-shadow:inset 0 2px 3px white;border-radius:50%;transform:rotate(-26deg);z-index:-1;top:24%;left:-12%}
 .island:after{top:47%;left:-18%;transform:rotate(-12deg);opacity:.67}
 .island luma-island{width:min(88%,334px);margin-bottom:36px}
 .island .demo{position:absolute;bottom:13px;display:flex;align-items:center;gap:8px}
 .island .demo button{border:1px solid #fffb;background:#fffa;color:#312540;border-radius:28px;padding:7px 14px;font:600 12px system-ui;cursor:pointer}
 .island .demo button:hover{background:white}`,
  flow: `.flow luma-flow{position:absolute;inset:0;min-height:0}
 .flow .demo{position:absolute;bottom:14px;right:15px;display:flex;gap:7px}
 .flow button{background:#07071c70;backdrop-filter:blur(12px);border:1px solid #ffffff50;color:white;border-radius:22px;cursor:pointer;height:32px;min-width:32px;display:flex;align-items:center;justify-content:center;gap:5px;padding:0 10px}.flow button:hover{background:#ffffff25}
 .flow i{display:inline-block;width:10px;height:10px;border-radius:50%}`,
  glass: `.glass{background:#130e37;color:white}
 .glass .wall{position:absolute;inset:-16%;background:radial-gradient(circle at 73% 23%,#ffeb9e,#f68b41 9%,#ff6174 18%,transparent 32%),radial-gradient(ellipse at 13% 72%,#9afffc,#2799ef 16%,transparent 40%),radial-gradient(circle at 65% 90%,#dc74ff,#7c4dd8 28%,transparent 52%),#30295f;z-index:-1;filter:brightness(var(--power,1));transition:filter .19s ease-out,transform .42s cubic-bezier(.24,.78,.35,1);transform:scale(var(--bloom,1))}
 @media(prefers-reduced-motion:reduce){.glass .wall{transition:none}}
 .glass .wall:before,.glass .wall:after{content:"";position:absolute;inset:21% 49% -64% 4%;border-radius:47%;transform:rotate(-36deg);background:radial-gradient(ellipse at 20% 70%,#dfdbfc00 28%,#baf7ffb5 48%,#58e1ff 62%,#443bd9 76%,#c6a9ff);box-shadow:0 0 10px #3e86fb,inset 1px 2px 12px #fff}
 .glass .wall:after{inset:28% 2% -60% 50%;transform:rotate(58deg);background:radial-gradient(ellipse at 34% 62%,#691395,#ca32b4 44%,#ff9581 64%,#fbe6ae 79%)}
 .glass luma-glass{width:min(83%,304px);--glass-padding:22px;--glass-accent:#ffffffcc;color:white;text-shadow:0 1px 5px #28134255}
 .glass .line{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:14px}
 .glass strong{margin-right:auto;font-size:17px;letter-spacing:.1px}
 .glass .light{margin:20px 0 9px;font-size:12px;font-weight:600}
 .glass luma-glass-switch{--glass-accent:#62d899}
 .glass luma-glass-button{font-size:17px;font-weight:600;line-height:1}`,
};
const setup = {
  deck: function () {},
  gradient: function () {},
  flip: function () {},
  trend: function () {},
  dock: function (stage) {
    const dock = stage.querySelector("luma-dock"),
      out = stage.querySelector("output");
    dock.addEventListener(
      "dock-select",
      (e) => (out.textContent = e.detail.item.label),
    );
  },
  island: function (stage) {
    const island = stage.querySelector("luma-island"),
      zh = island.lang === "zh";
    const task = () =>
      island.notify({
        id: "export",
        type: "task",
        title: zh ? "正在导出" : "Exporting",
        detail: "Aurora · 3840 × 2160",
        progress: +island.dataset.start,
        paused: false,
        timeout: 0,
      });
    task();
    const tick = setInterval(() => {
      if (!stage.isConnected) {
        clearInterval(tick);
        return;
      }
      const j = island.current;
      if (!j) {
        task();
        return;
      }
      if (j.type !== "task" || j.paused) return;
      if (j.progress >= 99)
        island.update(j.id, {
          title: zh ? "导出完成" : "Exported",
          type: "success",
          timeout: 2400,
        });
      else island.update(j.id, { progress: j.progress + 1 });
    }, 650);
    stage.querySelector(".start").onclick = task;
    stage.querySelector(".message").onclick = () => {
      if (island.length < 5)
        island.notify({
          title: zh ? "收到新消息" : "New message",
          detail: zh ? "设计预览已经准备好。" : "The design preview is ready.",
          type: "info",
          timeout: 4500,
        });
    };
    stage.querySelector(".next").onclick = () => island.dismiss();
  },
  flow: function (stage) {
    const flow = stage.querySelector("luma-flow"),
      play = stage.querySelector(".play");
    play.onclick = () => {
      const stopped = flow.toggleAttribute("paused");
      play.textContent = stopped ? "▶" : "Ⅱ";
      play.setAttribute("aria-pressed", String(stopped));
    };
    stage.querySelector(".color").onclick = () => {
      const colors = ["aurora", "ember", "ice", "iris"];
      flow.setAttribute(
        "palette",
        colors[(colors.indexOf(flow.getAttribute("palette")) + 1) % 4],
      );
    };
  },
  glass: function (stage) {
    const sw = stage.querySelector("luma-glass-switch"),
      slider = stage.querySelector("luma-glass-range");
    function render() {
      const power = sw.checked ? +slider.value : 0;
      stage.style.setProperty("--power", 0.28 + power * 0.011);
      stage.style.setProperty("--bloom", 0.94 + power * 0.0018);
      stage.querySelector("output").textContent = power + "%";
      slider.toggleAttribute("disabled", !sw.checked);
    }
    slider.oninput = sw.onchange = render;
    stage.querySelector("luma-glass-button").onclick = () => {
      sw.checked = true;
      slider.value = 70;
      render();
    };
    render();
  },
};
function body(id) {
  const v = settings[id];
  if (["deck", "gradient", "flip", "trend"].includes(id)) {
    const attrs = Object.entries(v)
      .map(([k, value]) => k + '="' + value + '"')
      .join(" ");
    return (
      "<luma-" +
      id +
      ' lang="' +
      t("zh", "en") +
      '" ' +
      attrs +
      "></luma-" +
      id +
      ">"
    );
  }
  if (id === "dock")
    return (
      landscape() +
      '<output aria-live="polite"></output><luma-dock size="' +
      v.size +
      '" magnification="' +
      v.magnification +
      '"></luma-dock>'
    );
  if (id === "island")
    return `<luma-island lang="${en ? "en" : "zh"}" style="--island-accent:${v.accent}" data-start="${v.progress}" ${v.expanded === "expanded" ? "expanded" : ""}></luma-island>
 <div class="demo"><button class="start">${t("模拟任务", "Task")}</button><button class="message">${t("通知 +", "Notify +")}</button><button class="next">${t("下一条", "Next")}</button></div>`;
  if (id === "flow")
    return `<luma-flow palette="${v.palette}" speed="${v.speed}" density="${v.density}"></luma-flow>
 <div class="demo"><button class="color" aria-label="${t("切换配色", "Cycle palette")}"><i style="background:#65ebff"></i><i style="background:#ac88ff"></i><i style="background:#f69bbb"></i></button><button class="play" aria-label="${t("暂停或继续", "Pause or play")}">Ⅱ</button></div>`;
  return `<div class="wall"></div>
 <luma-glass blur="${v.blur}" radius="${v.radius}" tint="${v.tint}">
 <div class="line"><luma-glass-button label="${t("重置亮度", "Reset brightness")}">☼</luma-glass-button><strong>${t("氛围灯", "Ambient light")}</strong><luma-glass-switch checked label="${t("灯光", "Light")}"></luma-glass-switch></div>
 <div class="line light">${t("亮度", "Brightness")}<output>70%</output></div>
 <luma-glass-range label="${t("亮度", "Brightness")}" value="70"></luma-glass-range>
 </luma-glass>`;
}
const descriptions = {
  deck: ["叠卡轮播 · 左右拖动，点按切换", "Swipe the stack or use the arrows."],
  gradient: [
    "渐变编辑 · 点选颜色，复制 CSS",
    "Edit colors and copy the gradient CSS.",
  ],
  flip: ["翻页计时 · 开始专注，随时加时", "Start a countdown or add a minute."],
  trend: [
    "交互趋势 · 切换周期，滑动读数",
    "Change periods and scrub the curve.",
  ],
  dock: ["磁吸导航 · 悬停放大，点击切换", "Hover to magnify. Select an app."],
  island: [
    "通知队列 · 点击展开，暂停任务",
    "Expand a task or queue notifications.",
  ],
  flow: [
    "流光粒子 · 移动指针，点击泛起涟漪",
    "Move to bend the ribbons. Tap to ripple.",
  ],
  glass: [
    "玻璃控件 · 滑动调光，点击开关",
    "Drag the dimmer or switch off the light.",
  ],
};
function markup(id) {
  return '<div class="stage ' + id + '">' + body(id) + "</div>";
}
function cards() {
  $("#grid").innerHTML = names
    .map(
      (id) => `<article id="card-${id}"><style>${css[id]}</style>${markup(id)}
 <div class="meta"><div><h2>${nameOf(id)}</h2><p>${t(...descriptions[id])}</p></div><button class="btn" data-edit="${id}">${t("调试与代码", "Customize")}</button></div></article>`,
    )
    .join("");
  names.forEach((id) => setup[id]($("#card-" + id + " .stage")));
  all("[data-edit]").forEach(
    (button) => (button.onclick = () => (location.hash = button.dataset.edit)),
  );
}
let current;
function example(id, src) {
  const tag = src
    ? "<script>" + src.replace(/<\/script/gi, "<\\/script") + "</script>"
    : '<script src="./luma-' + id + '.js"></script>';
  return `<!doctype html>
<html lang="${en ? "en" : "zh-CN"}">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${nameOf(id)}</title>
<style>
body{margin:0;display:grid;min-height:100vh;place-items:center;background:#0b0c12;color:white;font:14px system-ui}
.stage{position:relative;display:grid;isolation:isolate;place-items:center;grid-template-columns:minmax(0,1fr);width:min(96vw,840px);height:clamp(280px,50vw,420px);overflow:hidden;border-radius:22px}
${css[id]}
</style>
${tag}
${markup(id)}
<script>
(${setup[id].toString()})(document.querySelector(".stage"))
</script>
</html>`;
}
function code() {
  const v = settings[current];
  const snippet = {
    dock: () => `<luma-dock size="${v.size}" magnification="${v.magnification}"></luma-dock>
<script>
  document.querySelector("luma-dock").addEventListener("dock-select", e => {
    console.log(e.detail.item.id)
  })
</script>`,
    island:
      () => `<luma-island ${v.expanded === "expanded" ? "expanded " : ""}style="--island-accent:${v.accent}"></luma-island>
<script>
  const island = document.querySelector("luma-island")
  const id = island.notify({title:"Export", detail:"Aurora", progress:${v.progress}})
  // island.update(id, {type:"success", title:"Done", timeout:2000})
</script>`,
    flow: () =>
      `<luma-flow style="height:320px" palette="${v.palette}" density="${v.density}" speed="${v.speed}"></luma-flow>`,
    glass:
      () => `<luma-glass blur="${v.blur}" radius="${v.radius}" tint="${v.tint}">
  <luma-glass-button>Reset</luma-glass-button>
  <luma-glass-switch label="Light" checked></luma-glass-switch>
  <luma-glass-range label="Brightness" value="70"></luma-glass-range>
</luma-glass>`,
  };
  $("textarea").value =
    '<script src="./luma-' +
    current +
    '.js"></script>\n' +
    (snippet[current]?.() ?? body(current));
  $("#notice").textContent = "";
}
function apply(id, key, value) {
  const stage = $("#mount .stage"),
    component = stage.querySelector("luma-" + id);
  if (key === "expanded")
    component.toggleAttribute("expanded", value === "expanded");
  else if (key === "progress") {
    component.dataset.start = value;
    stage.querySelector(".start").click();
  } else if (key === "accent" && id === "island")
    component.style.setProperty("--island-accent", value);
  else component.setAttribute(key, value);
  code();
}
function fields() {
  const choiceNames = {
    7: ["7 天", "7 days"],
    14: ["14 天", "14 days"],
    30: ["30 天", "30 days"],
    "#ff8052": ["珊瑚", "Coral"],
    "#b8fc78": ["青柠", "Lime"],
    "#ffcf64": ["琥珀", "Amber"],
    compact: ["收起", "Compact"],
    expanded: ["展开", "Expanded"],
    aurora: ["极光", "Aurora"],
    ember: ["余烬", "Ember"],
    ice: ["冰川", "Ice"],
    iris: ["鸢尾", "Iris"],
    "#83e5ff": ["天蓝", "Sky"],
    "#a6ffab": ["薄荷", "Mint"],
    "#ffc27a": ["杏橙", "Apricot"],
  };
  const v = settings[current];
  $(".fields").innerHTML = definitions[current]
    .map(([key, cn, us, min, max, step]) => {
      const choices = Array.isArray(min);
      return (
        '<label><span class="label">' +
        t(cn, us) +
        "<b>" +
        (choices ? "" : v[key]) +
        "</b></span>" +
        (choices
          ? '<select data-key="' +
            key +
            '">' +
            min
              .map(
                (k) =>
                  '<option value="' +
                  k +
                  '" ' +
                  (k === v[key] ? "selected" : "") +
                  ">" +
                  t(...choiceNames[k]) +
                  "</option>",
              )
              .join("") +
            "</select>"
          : '<input data-key="' +
            key +
            '" type="range" min="' +
            min +
            '" max="' +
            max +
            '" step="' +
            step +
            '" value="' +
            v[key] +
            '">') +
        "</label>"
      );
    })
    .join("");
  all("[data-key]").forEach(
    (input) =>
      (input.oninput = () => {
        const k = input.dataset.key;
        v[k] = input.value;
        if (input.type === "range")
          input.parentElement.querySelector("b").textContent = input.value;
        apply(current, k, input.value);
      }),
  );
  code();
}
function route() {
  const id = location.hash.slice(1);
  if (!names.includes(id)) {
    dialog.close();
    return;
  }
  current = id;
  $(".top h2").textContent = nameOf(id);
  $("#mount").innerHTML = markup(id);
  setup[id]($("#mount .stage"));
  fields();
  const host = $("#mount luma-" + id);
  function sync(keys) {
    for (const key of keys)
      if (host.hasAttribute(key)) settings[id][key] = host.getAttribute(key);
    fields();
  }
  if (id === "gradient")
    host.addEventListener("gradient-change", () =>
      sync(["colors", "angle", "midpoint"]),
    );
  if (id === "trend")
    host.addEventListener("period-change", () => sync(["days"]));
  if (id === "deck")
    host.addEventListener("deck-change", (e) => {
      if (+settings.deck.index === e.detail.index) return;
      settings.deck.index = e.detail.index;
      fields();
    });
  if (id === "flow") {
    const flow = $("#mount luma-flow");
    $("#mount .color").addEventListener("click", () => {
      settings.flow.palette = flow.getAttribute("palette");
      $("select[data-key=palette]").value = settings.flow.palette;
      code();
    });
  }
  $("#tip").textContent = t(
    "接入片段需同目录 JS。导出 HTML 可获得内嵌插件的完整演示。",
    "Copied code needs the JS file next to it. HTML export includes the plugin.",
  );
  if (!dialog.open) dialog.showModal();
}
async function plugin(id) {
  const local = $("#source-" + id);
  if (local) return local.textContent;
  const res = await fetch("./luma-" + id + ".js");
  if (!res.ok) throw Error();
  return res.text();
}
async function save(html) {
  const id = current;
  try {
    const source = await plugin(id);
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([html ? example(id, source) : source], {
        type: html
          ? "text/html;charset=utf-8"
          : "text/javascript;charset=utf-8",
      }),
    );
    link.download = html ? nameOf(id) + ".html" : "luma-" + id + ".js";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  } catch {
    $("#notice").textContent = t(
      "请检查网络，或使用离线合集。",
      "Check your connection or use the offline collection.",
    );
  }
}
$("#copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText($("textarea").value);
    $("#notice").textContent = t("已复制接入代码", "Snippet copied");
  } catch {
    $("textarea").select();
    $("#notice").textContent = t("请手动复制代码", "Copy the selected code");
  }
};
$("#js").onclick = () => save(false);
$("#html").onclick = () => save(true);
$("#reset").onclick = () => {
  settings[current] = defaults(current);
  route();
};
$("#close").onclick = () => dialog.close();
dialog.onclose = () => {
  $("#mount").replaceChildren();
  if (names.includes(location.hash.slice(1)))
    history.replaceState(null, "", location.pathname + location.search);
};
window.addEventListener("hashchange", route);
function language() {
  document.documentElement.lang = en ? "en" : "zh-CN";
  $("#lang").textContent = en ? "中文" : "EN";
  $("#close").setAttribute("aria-label", t("关闭", "Close"));
  for (const el of all("[data-en]")) {
    el.dataset.cn ??= el.textContent;
    el.textContent = t(el.dataset.cn, el.dataset.en);
  }
  cards();
  route();
}
$("#lang").onclick = () => {
  en = !en;
  language();
};
language();
