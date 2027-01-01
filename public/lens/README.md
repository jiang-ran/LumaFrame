# LumaLens

A zero-dependency Web Component for screenshot review. Drag to compare, inspect a detail at 2× or count changed pixels. Export a comparison as one interactive HTML file.

**[Try the studio](https://jiang-ran.github.io/LumaFrame/lens/) · [Offline studio](https://jiang-ran.github.io/LumaFrame/LumaLens.html) · [JavaScript](./luma-lens.js) · [Mobile](../../docs/lens-mobile.png) · [中文](#中文使用说明) · [MIT](../../LICENSE)**

[![Wireframe and polished trefoil, rendered from one 3D mesh](../../docs/lens.png)](https://jiang-ran.github.io/LumaFrame/lens/)

## Quick start

Save `luma-lens.js` next to your HTML. Serve both images from the same origin, or enable CORS on the image server. The component uses Shadow DOM and has no external styles or runtime dependencies.

```html
<script src="./luma-lens.js"></script>
<luma-lens before="./design.png" after="./build.png" position="42"
  style="--lens-accent:#90f4d5; aspect-ratio:16/9"></luma-lens>
```

```js
const compare = document.querySelector('luma-lens')
compare.addEventListener('lens-diff', ({detail: {count, total}}) => {
  console.log((100 * count / total).toFixed(2) + '% changed')
})
compare.setAttribute('threshold', '16')
compare.setAttribute('mode', 'diff')
```

| Attribute | Values |
| --- | --- |
| before, after | A and B URLs, including blob or data URLs |
| mode | split (default), lens, diff |
| position, height-position | 0–100, initial X and Y percentages |
| radius | Lens radius in CSS pixels, 20–500, capped to fit |
| threshold | Integer 0–255, default 0 in the component, 16 in the studio |
| zoom | 1–8 relative to fit |
| pan | Boolean attribute, drag to move the zoomed image |
| lang | zh or en |

Listen for `lens-ready` (two width/height pairs), `lens-error`, `lens-change` (position, y and threshold), or `lens-diff` (count and total on recomputation). Read the current X via `.position`. Call `.reset()` to center and reset zoom. Use arrow keys, Shift for larger steps, Home and End for endpoints.

**What counts as a change?** Images are centered at native pixel size in a transparent frame using the larger width and height. Odd margins put the extra pixel on the right or bottom. For each Canvas-decoded pixel, the largest absolute RGBA channel change must exceed the threshold. The denominator includes the entire frame. Zoom never affects the result. Color conversion and alpha rounding can affect the decoded pixels. No automatic registration or perceptual scoring. Diff is capped at 12 million frame pixels.

**Privacy** · The studio compares local images in your browser. The web version fetches the plugin and example assets when needed. An exported comparison embeds both source files, potentially including metadata. Share it only with people who may see the originals.

## 中文使用说明

- 打开[演示页](https://jiang-ran.github.io/LumaFrame/lens/)，将两张图片一起拖入画布，或单击 A、B 分别替换。支持静态 PNG、JPEG、WebP 和 AVIF，每张不超过 24 MiB、3200 万像素。
- 滑动分界线查看前后变化。放大镜以 A 为底图，镜内显示 B 的两倍细节。点击加号后可切换到手形工具平移。
- 差异模式对齐两图中心，保留原始比例，透明填充空白。RGBA 任一通道的绝对变化超过阈值即计入。对比画布上限 1200 万像素，结果受浏览器解码影响。检查设计稿时建议先统一截图尺寸和缩放比例。
- 「复制代码」获取当前参数的嵌入示例，替换文件名即可使用。「下载插件」只保存独立组件。「导出交互网页」保存当前对比和两张原始图片，可能包含元数据。请注意分享范围。
- 整套工具离线使用时，在仓库根目录运行 `npm run lens:offline`，用浏览器打开 `dist/LumaLens.html`。开发时使用 `npm run dev` 后访问 `/lens/index.html`。

## Development

From the repository root run `npm ci`, then `npm run test:lens` with Edge installed or BROWSER_PATH set. Rebuild the two original demo images from the [procedural trefoil renderer](../../scripts/lens-art.mjs) with Node 24+ using `node scripts/lens-art.mjs`. No stock photos or external rendering service required.
