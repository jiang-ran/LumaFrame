export const preset = JSON.parse(
  document.getElementById("lf-settings")?.textContent || "{}",
);
export function downloadHtml(name: string, html: string) {
  const url = URL.createObjectURL(
    new Blob([html], { type: "text/html;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name + ".html";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
export function escapeText(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
type Bundle = { css: string; js: string; notices: string };
async function getBundle(): Promise<Bundle> {
  const script = document.getElementById("lf-app");
  if (script)
    return {
      js: script.textContent!,
      css: document.getElementById("lf-style")!.textContent!,
      notices: document.getElementById("lf-license")!.textContent!,
    };
  const res = await fetch("./portable.json", { cache: "no-cache" });
  if (!res.ok) throw Error("Offline bundle unavailable");
  return res.json();
}
export async function exportApp(settings: {
  page: string;
  range: number;
  tone: number;
  light: boolean;
  board: boolean;
  mini: boolean;
  dense: boolean;
}) {
  const { css, js, notices } = await getBundle();
  if (!css || !js || !notices) throw Error("Missing assets");
  const data = JSON.stringify(
    { ...settings, instance: crypto.randomUUID?.() || String(Date.now()) },
    null,
    2,
  ).replaceAll("<", "\\u003c");
  downloadHtml(
    "LumaFrame-" + settings.page,
    `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>LumaFrame</title>
<!-- 初始页面和主题可直接修改。项目为示例数据。 -->
<script id="lf-settings" type="application/json">${data}</script>
<style id="lf-style">${css.replace(/<\/style/gi, "<\\/style")}</style>
</head>
<body style="margin:0">
<div id="root"></div>
<div hidden id="lf-license">${escapeText(notices)}</div>
<script id="lf-app" type="module">${js.replace(/<\/script/gi, "<\\/script")}</script>
</body></html>`,
  );
}
