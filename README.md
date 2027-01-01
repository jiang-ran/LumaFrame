# LumaFrame · 流光工作台

React 工作台模板与八个独立动效组件。**点击动图**，在线调参、复制代码或导出离线 HTML。

**[在线工作台 ↗](https://jiang-ran.github.io/LumaFrame/)** · [Luma Motion](https://jiang-ran.github.io/LumaFrame/motion/) · [单文件离线合集](https://jiang-ran.github.io/LumaFrame/LumaMotion.html) · [组件 API / English](public/motion/README.md) · [MIT](LICENSE)

<table>
  <tr>
    <td width="50%" align="center">
      <a href="https://jiang-ran.github.io/LumaFrame/motion/#deck"><img src="docs/motion/deck.gif" width="440" alt="LumaDeck · 滑动切换风景卡片 / Swipe deck"></a><br>
      <strong>LumaDeck</strong> · 滑动切换风景卡片
    </td>
    <td width="50%" align="center">
      <a href="https://jiang-ran.github.io/LumaFrame/motion/#gradient"><img src="docs/motion/gradient.gif" width="440" alt="LumaGradient · 调色并复制 CSS / Gradient editor"></a><br>
      <strong>LumaGradient</strong> · 调色并复制 CSS
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <a href="https://jiang-ran.github.io/LumaFrame/motion/#flip"><img src="docs/motion/flip.gif" width="440" alt="LumaFlip · 机械翻页倒计时 / Flip countdown"></a><br>
      <strong>LumaFlip</strong> · 机械翻页倒计时
    </td>
    <td width="50%" align="center">
      <a href="https://jiang-ran.github.io/LumaFrame/motion/#trend"><img src="docs/motion/trend.gif" width="440" alt="LumaTrend · 切换周期，滑动读数 / Interactive trends"></a><br>
      <strong>LumaTrend</strong> · 切换周期，滑动读数
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <a href="https://jiang-ran.github.io/LumaFrame/motion/#dock"><img src="docs/motion/dock.gif" width="440" alt="LumaDock · 图标随指针放大、回弹 / Spring dock"></a><br>
      <strong>LumaDock</strong> · 图标随指针放大、回弹
    </td>
    <td width="50%" align="center">
      <a href="https://jiang-ran.github.io/LumaFrame/motion/#island"><img src="docs/motion/island.gif" width="440" alt="LumaIsland · 任务展开、进度与完成提醒 / Live progress"></a><br>
      <strong>LumaIsland</strong> · 任务展开、进度与完成提醒
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <a href="https://jiang-ran.github.io/LumaFrame/motion/#flow"><img src="docs/motion/flow.gif" width="440" alt="LumaFlow · 流光粒子跟随指针、泛起涟漪 / Interactive waves"></a><br>
      <strong>LumaFlow</strong> · 流光粒子跟随指针、泛起涟漪
    </td>
    <td width="50%" align="center">
      <a href="https://jiang-ran.github.io/LumaFrame/motion/#glass"><img src="docs/motion/glass.gif" width="440" alt="LumaGlass · 玻璃高光、灯光开关与调光 / Glass controls"></a><br>
      <strong>LumaGlass</strong> · 玻璃高光、灯光开关与调光
    </td>
  </tr>
</table>

八个组件均为零运行时依赖的 Web Components，可单独下载 JS。Trend 使用示例数据，Island 演示使用模拟任务，Glass 只调节场景亮度。[静态预览](docs/motion.png) · [手机预览](docs/motion-mobile.png)

## 工作台

可直接改成应用后台、数据看板或桌面软件 Web 界面的 React 模板。TypeScript + Vite，图表使用 SVG，流光由 Canvas 绘制，运行时无需外部图片、字体或数据服务。

A React dashboard starter with an offline exporter, 18 HTML widgets, [eight interactive Web Components](public/motion/README.md) and [LumaLens](public/lens/README.md), a standalone image comparison Web Component.

[用模板创建项目](https://github.com/jiang-ran/LumaFrame/generate) · [浅色预览](docs/light.png) · [手机预览](docs/mobile.png) · [LumaLens 图像对比](https://jiang-ran.github.io/LumaFrame/lens/)

[![桌面工作台](docs/dashboard.png)](https://jiang-ran.github.io/LumaFrame/)

## LumaLens · 独立图像对比插件

[在线试用](https://jiang-ran.github.io/LumaFrame/lens/) · [English / 中文文档](public/lens/README.md) · [完整单文件版](https://jiang-ran.github.io/LumaFrame/LumaLens.html) · [插件源码](public/lens/luma-lens.js) · [手机预览](docs/lens-mobile.png)

滑动对比设计稿与实装截图，放大检查局部，或按阈值统计变化像素。浏览器本地处理，支持导出带两张原图的离线交互网页。组件不依赖 React。

[![LumaLens 图像对比实验室](docs/lens.png)](https://jiang-ran.github.io/LumaFrame/lens/)

```html
<script src="./luma-lens.js"></script>
<luma-lens before="design.png" after="build.png"></luma-lens>
```

工作台的「导出整页」只打包原有五页。需要独立使用整套图像工具时，运行 `npm run lens:offline` 生成 `dist/LumaLens.html`。

## 一键导出与复用

| 想要的结果 | 在哪里操作 | 文件内容 |
| --- | --- | --- |
| 可离线运行的完整工作台 | 任意页顶部「导出整页」，手机上点搜索旁的下载图标 | 单个 HTML，保留五个页面、导航、可交互图表、项目管理和组件工坊 |
| 自己搭的网页 | [组件工坊](https://jiang-ran.github.io/LumaFrame/#组件库) → 加入页面 → 导出组合页 | 响应式 HTML，包含编排好的组件和标题，可直接编辑源码 |
| 单个组件 | 工坊中选择「复制 HTML」或「下载」 | 带内联样式的片段或独立 HTML |

**完整应用**首次在线导出需要加载打包资源。下载后可断网双击打开，也可再次导出。离线文件默认从当前页面启动，保留主题、侧栏、紧凑模式、项目视图和统计周期。项目采用示例数据，不打包本地项目、筛选条件或工坊草稿。要保存自己的组合，请单独导出组合页。文件开头的 `lf-settings` 可以调整初始配置。修改 React 逻辑请使用仓库源码。

**组合页**可从「载入示例布局」开始，也可以逐个加入组件。点击铅笔修改已有项，使用上下箭头排序，预览后下载。编排保存在当前浏览器。表单控件和折叠面板支持原生交互，搜索逻辑、按钮业务和数据接口由接入项目提供。

### 18 个常用组件

- 数据展示 · 指标卡、进度条、环形图、柱状图、数据表
- 表单输入 · 输入框、搜索框、下拉选择、日期选择、复选框、滑动条、多行文本
- 操作反馈 · 操作按钮、状态标签、提示条
- 内容布局 · 折叠面板、用户卡片、横幅

[手机工坊预览](docs/compact.png)

[![组件工坊](docs/studio.png)](https://jiang-ran.github.io/LumaFrame/#组件库)

## 开始使用

在 GitHub 点 **Use this template → Create a new repository**，给新项目单独的提交历史。也可下载 ZIP 解压后启动。建议 Node.js 24 或 26。

```sh
npm ci
npm run dev
```

Windows 可双击 `start.cmd`，首次自动安装依赖。生产环境运行 `npm run build`，将 `dist/` 放到静态服务器。通过 `npm run preview` 本地预览生产构建。相对资源路径和 hash 导航可用于子目录部署。

## 先试这几个交互

- **工作台** · 用 Ctrl / ⌘ + K 搜索页面或项目。桌面端可折叠侧栏，小屏使用抽屉导航。
- **项目管理** · 点击行编辑，支持创建、删除确认、名称搜索和状态筛选。切换到[看板视图](docs/board.png)可按状态分组，使用卡片下拉框直接移动项目。视图选择和项目状态保存在本地。
- **数据分析** · 切换 7、30、90 天。点击「上期」切换对比线，点按、悬停或聚焦后按方向键逐日查看。点选环形图或图例查看各渠道访问量。每日明细可分页查看变化率，CSV 包含整个周期。
- **组件库** · 试用按钮、状态标签、输入校验和配色。
- **偏好设置** · 切换明暗、四种强调色和紧凑列表。

## 改成你的产品

| 想改什么 | 从这里开始 |
| --- | --- |
| 名字、用户、空间、初始项目 | [data.ts](src/data.ts) 中的 site 和 seed |
| 导航、页面内容、项目表单 | [main.tsx](src/main.tsx) 中的 pages、icons 和 article。页面索引要与导航顺序一致 |
| 色板、弹窗、本地存储 | [ui.tsx](src/ui.tsx) 中的 tones、Modal、useSaved |
| 字号、卡片、断点、明暗配色 | [style.css](src/style.css) 中的 .shell、.light 和媒体查询 |
| 统计卡、折线、环形图 | [Analytics.tsx](src/Analytics.tsx) 中的 Analytics、Trend、Sources |
| 组件目录与 HTML 模板 | [widgets.ts](src/widgets.ts) |
| 工坊预览、组合与排序 | [Studio.tsx](src/Studio.tsx) |
| 离线应用和打包逻辑 | [export.ts](src/export.ts) 和 [vite.config.ts](vite.config.ts)，部署时包含 portable.json |
| 项目看板 | [Board.tsx](src/Board.tsx) |
| 流光图案 | [Wave.tsx](src/Wave.tsx) 中的色标、曲线和颗粒密度 |

只要看板时，可以保留样式、数据、Wave 和 Analytics，在新页面中组合组件。

```tsx
import { Analytics } from "./Analytics";
import { reports } from "./data";
import "./style.css";

export function Board() {
  return (
    <div className="shell" style={{ "--accent": "#5996ff" } as React.CSSProperties}>
      <article><Analytics report={reports[1]} /></article>
    </div>
  );
}
```

**数据边界** · 数字均为演示值，固定截至 2026-06-30。接 API 时替换 reports、series 和 day，并同步修改明细日期。series 返回本期与对照期两个等长数组，按日期升序排列。shares 是四个来源的百分比，合计 100。项目和外观保存在当前浏览器的 localStorage，已有记录优先于 seed。多项目共用同一域名时，修改 useSaved 的键前缀以隔离数据。接入多人协作时需自行提供后端、鉴权和持久化。

## 更新在线预览

本仓库的 GitHub Pages 从 `gh-pages` 分支根目录发布。更新 `main` 后，在本地运行 `npm run deploy` 重新构建并发布。发布前确认 `git remote -v` 中的 origin 是目标仓库，且已配置 Git 提交身份并具有推送权限。发布会替换该分支上的站点文件。

从模板创建新仓库后，将本页预览链接改为自己的地址。首次发布后在 Settings → Pages 核对分支和根目录。演示站点使用浏览器本地存储，请勿填写敏感信息。

## 检查与贡献

`npm test` 用独立的无头 Edge 运行交互测试。其他 Chromium 浏览器可通过 BROWSER_PATH 指定可执行文件。运行 `npm test -- --shots` 会更新预览图。提交改动前请运行构建和测试，界面调整请附桌面和手机效果。

布局参考 [shadcn/ui Dashboard](https://ui.shadcn.com/examples/dashboard)，图标来自 [Lucide](https://lucide.dev/)。同系列 [LumaDrop](https://github.com/jiang-ran/LumaDrop) 是独立的 Flutter 水滴组件。

[MIT License](LICENSE) · jiang-ran
