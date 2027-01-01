# Luma Motion

Four independent Web Components. Each one ships as a single JavaScript file with its own styles, no external assets and no runtime dependencies. Use HTML, or import a file once in the client entry of your app.

**[Playground](https://jiang-ran.github.io/LumaFrame/motion/) · [Offline playground](https://jiang-ran.github.io/LumaFrame/LumaMotion.html) · [Mobile preview](../../docs/motion-mobile.png) · [MIT](../../LICENSE)**

<table>
  <tr>
    <td width="50%" align="center">
      <a href="https://jiang-ran.github.io/LumaFrame/motion/#dock"><img src="../../docs/motion/dock.gif" width="440" alt="LumaDock · 图标随指针放大、回弹 / Spring dock"></a><br>
      <strong>LumaDock</strong> · Spring dock
    </td>
    <td width="50%" align="center">
      <a href="https://jiang-ran.github.io/LumaFrame/motion/#island"><img src="../../docs/motion/island.gif" width="440" alt="LumaIsland · 任务展开、进度与完成提醒 / Live progress"></a><br>
      <strong>LumaIsland</strong> · Live progress
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <a href="https://jiang-ran.github.io/LumaFrame/motion/#flow"><img src="../../docs/motion/flow.gif" width="440" alt="LumaFlow · 流光粒子跟随指针、泛起涟漪 / Interactive waves"></a><br>
      <strong>LumaFlow</strong> · Interactive waves
    </td>
    <td width="50%" align="center">
      <a href="https://jiang-ran.github.io/LumaFrame/motion/#glass"><img src="../../docs/motion/glass.gif" width="440" alt="LumaGlass · 玻璃高光、灯光开关与调光 / Glass controls"></a><br>
      <strong>LumaGlass</strong> · Glass controls
    </td>
  </tr>
</table>

## 使用方法 · Getting started

打开任意下方链接，在调试窗口调整参数。「下载 JS」保存组件，「复制代码」给出最小接入示例，放在同一目录即可运行。要保留背景、控件和示例逻辑，使用「导出 HTML」。合集与独立示例下载后均可离线打开。

Open a playground link, tune the controls, download the JS and paste the snippet into a neighboring HTML file. Export HTML to keep the entire scene. No bundler needed. All components use Shadow DOM. The hosted demos support English and Chinese.

## [LumaDock](https://jiang-ran.github.io/LumaFrame/motion/#dock)

[Source](./luma-dock.js) · Mouse proximity, touch selection and keyboard navigation. 图标按与指针的距离放大。方向键、Home 和 End 移动焦点，Enter 选择。

```html
<script src="./luma-dock.js"></script>
<luma-dock size="52" magnification="1.6" active="0"></luma-dock>
<script>
  const dock = document.querySelector("luma-dock")
  dock.items = [
    { id: "overview", label: "Overview", icon: "home", href: "#overview" },
    { id: "work", label: "Work", icon: "folder", from: "#ffc776", to: "#ed675a" },
    { id: "preferences", label: "Settings", icon: "settings" }
  ]
  dock.addEventListener("dock-select", event => console.log(event.detail.item.id))
</script>
```

- The zero-based active index is reflected in `active`. Call `event.preventDefault()` to cancel selection and link navigation.
- Icon names are `home`, `compass`, `photos`, `chat`, `folder`, `terminal`, `settings`, `star` and `mail`. Omit items to use the demo set.
- 横向空间不足时会降低图标尺寸及放大幅度。建议移动端保留 3 至 6 个入口。使用可信的站内地址或 HTTP(S) 链接。

## [LumaIsland](https://jiang-ran.github.io/LumaFrame/motion/#island)

[Source](./luma-island.js) · A first-in, first-out notification and task queue. Click the capsule to expand. The component is empty until you call `notify`.

```html
<script src="./luma-island.js"></script>
<luma-island lang="zh" expanded></luma-island>
<script>
  const island = document.querySelector("luma-island")
  const id = island.notify({ title: "正在保存", detail: "demo.json", progress: 0 })
  island.addEventListener("island-toggle", ({detail}) => console.log(detail.paused))
  island.update(id, {progress: 60})
  // When your application confirms completion
  // island.update(id, {type: "success", title: "已保存", paused: false, timeout: 2500})
</script>
```

- Types are `task`, `info`, `success` and `error`. Progress is 0–100. Optional `timeout` is in milliseconds and starts at the front of the queue. Resume restarts the timer. Set `pausable: false` for operations that cannot be paused.
- Read `.length` and `.current`. Reuse an ID to update a queued item. Call `.dismiss(id)` or listen for `island-dismiss`. Customize the ring with `--island-accent`.
- 演示进度由计时器模拟。组件只管理展示状态，请在自己的任务逻辑中响应暂停、继续和关闭事件。不要把模拟进度作为后端任务结果。

## [LumaFlow](https://jiang-ran.github.io/LumaFrame/motion/#flow)

[Source](./luma-flow.js) · Interactive Canvas light ribbons. Move the pointer to bend the field, then tap to create ripples. Put content inside the element to overlay it.

```html
<script src="./luma-flow.js"></script>
<luma-flow palette="aurora" speed="0.75" density="1" style="height:300px">
  <h2 style="color:white;padding:32px">Hello, Aurora</h2>
</luma-flow>
```

- Palettes: `aurora`, `ember`, `ice`, `iris`. Speed 0.1–3, density 0.2–1.5. Toggle the `paused` attribute or call `.pulse(0.4, 0.5)` with normalized coordinates.
- 离屏或页面隐藏时自动停止。系统启用减少动画时显示静态画面，Dock 也会停止放大，Island 和 Glass 减少过渡动画。

## [LumaGlass](https://jiang-ran.github.io/LumaFrame/motion/#glass)

[Source](./luma-glass.js) · A translucent panel, button, switch and range control with pointer-following highlights. Place the panel over a colorful background.

```html
<script src="./luma-glass.js"></script>
<luma-glass blur="14" radius="28" tint="0.15"
            style="--glass-accent:#6de8ae;--glass-padding:24px">
  <luma-glass-button>Reset</luma-glass-button>
  <luma-glass-switch checked label="Light"></luma-glass-switch>
  <luma-glass-range label="Brightness" min="0" max="100" value="70"></luma-glass-range>
</luma-glass>
```

Listen for `click` on the button and `input` or `change` on the switch and range. Read `.checked` or `.value`. Set the `disabled` attribute to disable interaction. These custom controls do not submit values to a form automatically.

玻璃效果使用 CSS 背景模糊、渐变和边缘高光，浏览器不支持背景模糊时会使用半透明底色。示例中的灯光只改变页面背景亮度。

## Development

From the repository root, run `npm ci`, `npm run dev`, then open `/motion/index.html`. Run `npm run test:motion` with Microsoft Edge or set BROWSER_PATH to a Chromium executable. Run `node scripts/motion-offline.mjs` to generate `dist/LumaMotion.html`. Keep the MIT notices when redistributing the files.

To regenerate the four README GIFs, run `npm run previews:motion` with Edge and FFmpeg installed. Set `BROWSER_PATH` or `FFMPEG_PATH` to override their executable paths. The script drives the offline examples at 25 fps and writes 4.4-second loops to `docs/motion/`.
