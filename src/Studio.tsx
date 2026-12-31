import { useState } from "react";
import { Code2, Copy, Download, Eye } from "lucide-react";
import { tones } from "./ui";

const variants = ["指标卡", "操作按钮", "状态标签"] as const;
const defaults = ["总访问量", "新建项目", "运行中"];

// Only escaped text and bounded style values enter the exported markup.
function escapeText(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}
export function Studio({
  tone,
  light,
  say,
}: {
  tone: number;
  light: boolean;
  say: (message: string) => void;
}) {
  const [kind, choose] = useState(0),
    [titles, rename] = useState(defaults),
    [value, change] = useState("128,640");
  const [radius, round] = useState(16),
    [code, show] = useState(false);
  const accent = tones[tone],
    fg = light ? "#172437" : "#f1f5ff",
    bg = light ? "#fff" : "#111723";
  const base =
    "box-sizing:border-box;font:500 14px/1.5 system-ui,sans-serif;overflow-wrap:anywhere;max-width:100%;border-radius:" +
    radius +
    "px;";
  const title = escapeText(titles[kind].trim() || defaults[kind]);
  const markup = [
    `<div style="${base}width:320px;padding:24px;color:${fg};border:1px solid ${accent}55;background:linear-gradient(125deg,${bg} 28%,${accent}33),${bg}">
  <span style="display:flex;align-items:center;gap:9px"><span style="width:9px;height:9px;flex:none;border-radius:50%;background:${accent}"></span>${title}</span>
  <strong style="display:block;font-size:34px;line-height:1.3;margin-top:12px;letter-spacing:-1px">${escapeText(value.trim() || "0")}</strong>
</div>`,
    `<button type="button" style="${base}cursor:pointer;border:0;padding:12px 24px;background:linear-gradient(#10184655,#10184677),${accent};color:white">${title}</button>`,
    `<span style="${base}display:inline-block;padding:6px 14px;border:1px solid ${accent}66;color:${fg};background:linear-gradient(${accent}22,${accent}22),${bg}">${title}</span>`,
  ][kind];
  async function copy() {
    try {
      await navigator.clipboard.writeText(markup);
      say("已复制 HTML");
    } catch {
      show(true);
      say("请在代码框内全选复制");
    }
  }
  function download() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(
        [
          `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:${light ? "#f2f5fa" : "#090d16"}">${markup}</body></html>`,
        ],
        { type: "text/html" },
      ),
    );
    a.download = ["metric", "button", "badge"][kind] + ".html";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  return (
    <section className="studio">
      <header>
        <h2>组件工坊</h2>
        <div className="switcher">
          {variants.map((s, i) => (
            <button key={s} aria-pressed={kind === i} onClick={() => choose(i)}>
              {s}
            </button>
          ))}
        </div>
      </header>
      <div className="workbench">
        <div className="stage">
          {code ? (
            <textarea
              aria-label="HTML 代码"
              readOnly
              value={markup}
              onFocus={(e) => e.target.select()}
            />
          ) : (
            <div inert dangerouslySetInnerHTML={{ __html: markup }} />
          )}
        </div>
        <div className="controls">
          <label>
            显示文字
            <input
              value={titles[kind]}
              maxLength={32}
              onChange={(e) =>
                rename(titles.map((s, i) => (i === kind ? e.target.value : s)))
              }
            />
          </label>
          {kind === 0 && (
            <label>
              指标值
              <input
                value={value}
                maxLength={20}
                onChange={(e) => change(e.target.value)}
              />
            </label>
          )}
          <label>
            圆角 <b>{radius} px</b>
            <input
              type="range"
              min="0"
              max="32"
              value={radius}
              onChange={(e) => round(+e.target.value)}
            />
          </label>
        </div>
      </div>
      <header>
        <small>跟随当前主题 · 纯 HTML 与内联样式</small>
        <div className="flex">
          <button onClick={() => show(!code)}>
            {code ? (
              <>
                <Eye />
                预览
              </>
            ) : (
              <>
                <Code2 />
                代码
              </>
            )}
          </button>
          <button className="outline" onClick={download}>
            <Download />
            下载
          </button>
          <button className="primary" onClick={copy}>
            <Copy />
            复制 HTML
          </button>
        </div>
      </header>
    </section>
  );
}
