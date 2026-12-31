import { useState, type ReactNode } from "react";
import {
  Code2,
  Copy,
  Download,
  Eye,
  Plus,
  ArrowUp,
  ArrowDown,
  Trash2,
  Pencil,
  RotateCcw,
} from "lucide-react";
import {
  catalog,
  initial,
  renderBlock,
  percent,
  groups,
  groupOf,
  type Block,
} from "./widgets";
import { downloadHtml, escapeText } from "./export";
import { useSaved } from "./ui";

function html(title: string, body: string, light: boolean, preview = false) {
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeText(title)}</title>
<style>
html {color-scheme:${light ? "light" : "dark"}}body {margin:0;display:grid;grid-template-columns:minmax(0,1fr);min-height:100vh;place-items:center;font:14px system-ui,sans-serif;background:${preview ? "transparent" : light ? "#f2f5fa" : "#090d16"};color:${light ? "#172437" : "#f1f5ff"}}
</style>
</head>
<body>
${body}
</body>
</html>`;
}
export function Studio({
  tone,
  light,
  say,
  palette,
  accent,
}: {
  tone: number;
  light: boolean;
  say: (s: string) => void;
  palette: ReactNode;
  accent: (tone: number) => void;
}) {
  const [index, pick] = useState(0);
  const [editing, edit] = useState<number | null>(null);
  function choose(i: number) {
    pick(i);
    edit(null);
  }
  function revise(p: Block, i: number) {
    pick(p.index);
    accent(p.tone);
    show(false);
    edit(i);
    set(blocks.map((old, j) => (j === p.index ? p : old)));
    document.querySelector(".designer")?.scrollIntoView({ block: "start" });
  }
  const [blocks, set] = useState(() => catalog.map((_, i) => initial(i, tone)));
  const [code, show] = useState(false);
  const [parts, save] = useSaved<Block[]>("composition", []);
  const [name, rename] = useSaved("composition-name", "我的工作台");
  const [view, preview] = useState(false);
  const block = { ...blocks[index], tone },
    config = catalog[index];
  function update(changes: Partial<Block>) {
    set(blocks.map((b, i) => (i === index ? { ...b, ...changes } : b)));
  }
  const markup = renderBlock(block, light);
  const pageTitle = name.trim() || "我的工作台";
  const assembled = `<main style="width:min(1160px,92vw);margin:36px auto">
<h1 style="overflow-wrap:anywhere">${escapeText(pageTitle)}</h1>
<div style="display:grid;gap:18px;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));align-items:start">
${parts
  .map(
    (
      p,
    ) => `<div style="min-width:0;display:grid;justify-items:center;${catalog[p.index].id === "hero" ? "grid-column:1/-1" : ""}">
${renderBlock(p, light)}
</div>`,
  )
  .join("\n")}
</div>
</main>`;
  const page = html(pageTitle, assembled, light);
  function move(i: number, j: number) {
    edit(null);
    const next = [...parts];
    [next[i], next[j]] = [next[j], next[i]];
    save(next);
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(markup);
      say("已复制 HTML");
    } catch {
      show(true);
      say("请在代码框内全选复制");
    }
  }
  return (
    <>
      <section className="studio">
        <header>
          <h2>
            组件工坊 <small>{catalog.length} 个组件</small>
          </h2>
          {palette}
        </header>
        <div className="designer">
          <select
            className="picker"
            aria-label="选择组件"
            value={index}
            onChange={(e) => choose(+e.target.value)}
          >
            {groups.map((g, j) => (
              <optgroup key={g} label={g}>
                {catalog.map(
                  (c, i) =>
                    groupOf(i) === j && (
                      <option key={i} value={i}>
                        {c.name}
                      </option>
                    ),
                )}
              </optgroup>
            ))}
          </select>
          <div className="catalog">
            {groups.map((g, j) => (
              <div key={g}>
                <small>{g}</small>
                <div>
                  {catalog.map(
                    ({ name, icon: Icon }, i) =>
                      groupOf(i) === j && (
                        <button
                          key={i}
                          aria-pressed={index === i}
                          onClick={() => choose(i)}
                        >
                          <Icon />
                          {name}
                        </button>
                      ),
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="editor">
            <header>
              <h2>{config.name}</h2>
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
            </header>
            <div className="stage">
              {code ? (
                <textarea
                  aria-label="HTML 代码"
                  readOnly
                  value={markup}
                  onFocus={(e) => e.target.select()}
                />
              ) : (
                <iframe
                  sandbox=""
                  title="单个组件预览"
                  srcDoc={html(config.name, markup, light, true)}
                />
              )}
            </div>
            <div className="controls">
              <label>
                显示文字
                <input
                  value={block.title}
                  maxLength={36}
                  onChange={(e) => update({ title: e.target.value })}
                />
              </label>
              {config.hint && (
                <label>
                  {config.hint}
                  {percent(index) && <b>{block.detail}%</b>}
                  <input
                    type={percent(index) ? "range" : "text"}
                    min={0}
                    max={100}
                    value={block.detail}
                    maxLength={180}
                    onChange={(e) => update({ detail: e.target.value })}
                  />
                </label>
              )}
              <label>
                圆角 <b>{block.radius} px</b>
                <input
                  type="range"
                  min="0"
                  max="32"
                  value={block.radius}
                  onChange={(e) => update({ radius: +e.target.value })}
                />
              </label>
            </div>
            <div className="actions">
              {editing !== null && (
                <button onClick={() => edit(null)}>取消编辑</button>
              )}
              <button
                aria-label="重置当前组件"
                title="重置当前组件"
                onClick={() => update(initial(index, tone))}
              >
                <RotateCcw />
              </button>
              <button
                className="outline"
                onClick={() =>
                  downloadHtml(config.id, html(config.name, markup, light))
                }
              >
                <Download />
                下载
              </button>
              <button className="outline" onClick={copy}>
                <Copy />
                复制 HTML
              </button>
              <button
                className="primary"
                onClick={() => {
                  if (editing !== null) {
                    save(parts.map((p, j) => (j === editing ? block : p)));
                    edit(null);
                    say("组件已更新");
                    return;
                  }
                  save([...parts, block]);
                  preview(false);
                  say("已添加至下方页面 · " + (parts.length + 1) + " 个组件");
                }}
              >
                {editing === null ? (
                  <>
                    <Plus />
                    加入页面
                  </>
                ) : (
                  "更新第" + (editing + 1) + "项"
                )}
              </button>
            </div>
          </div>
        </div>
      </section>
      <section className="studio composer">
        <header>
          <h2>
            页面组合 <small>{parts.length} 个组件</small>
          </h2>
          <div className="flex">
            <button disabled={!parts.length} onClick={() => preview(!view)}>
              {view ? "返回编排" : "预览页面"}
            </button>
            <button
              className="primary"
              disabled={!parts.length}
              onClick={() => downloadHtml("LumaFrame-layout", page)}
            >
              <Download />
              导出组合页
            </button>
          </div>
        </header>
        {!parts.length ? (
          <div className="empty">
            <p>点击「加入页面」收集组件，调整顺序后导出独立 HTML。</p>
            <button
              className="outline"
              onClick={() => save([17, 0, 1, 2].map((i) => initial(i, tone)))}
            >
              载入示例布局
            </button>
          </div>
        ) : view ? (
          <iframe title="组合页面预览" sandbox="" srcDoc={page} />
        ) : (
          <>
            <label>
              页面标题
              <input
                maxLength={48}
                value={name}
                onChange={(e) => rename(e.target.value)}
              />
            </label>
            {parts.map((p, i) => (
              <div className="part" key={i}>
                <small>
                  {i + 1} · {catalog[p.index].name}
                </small>
                <b>{p.title || catalog[p.index].title}</b>
                <button
                  aria-label={"编辑第" + (i + 1) + "项"}
                  onClick={() => revise(p, i)}
                >
                  <Pencil />
                </button>
                <button
                  aria-label={"上移第" + (i + 1) + "项"}
                  disabled={!i}
                  onClick={() => move(i, i - 1)}
                >
                  <ArrowUp />
                </button>
                <button
                  aria-label={"下移第" + (i + 1) + "项"}
                  disabled={i === parts.length - 1}
                  onClick={() => move(i, i + 1)}
                >
                  <ArrowDown />
                </button>
                <button
                  aria-label={"移除第" + (i + 1) + "项"}
                  onClick={() => {
                    edit(null);
                    save(parts.filter((_, j) => i !== j));
                  }}
                >
                  <Trash2 />
                </button>
              </div>
            ))}
          </>
        )}
      </section>
    </>
  );
}
