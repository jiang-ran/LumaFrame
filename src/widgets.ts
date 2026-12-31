import { escapeText } from "./export";
import { tones } from "./ui";
import {
  ChartNoAxesColumn,
  ChartNoAxesCombined,
  ChartPie,
  Gauge,
  Table2,
  MousePointerClick,
  Tag,
  Info,
  ChevronDown,
  TextCursorInput,
  ListFilter,
  CalendarDays,
  SquareCheckBig,
  SlidersHorizontal,
  MessageSquare,
  Search,
  UserRound,
  PanelTop,
} from "lucide-react";

export const catalog = [
  {
    id: "metric",
    name: "指标卡",
    icon: Gauge,
    title: "总访问量",
    hint: "指标值",
    detail: "128,640",
  },
  {
    id: "progress",
    name: "进度条",
    icon: ChartNoAxesCombined,
    title: "项目进度",
    hint: "完成比例",
    detail: "72",
  },
  {
    id: "ring",
    name: "环形图",
    icon: ChartPie,
    title: "空间用量",
    hint: "使用比例",
    detail: "64",
  },
  {
    id: "bars",
    name: "柱状图",
    icon: ChartNoAxesColumn,
    title: "本周访问",
    hint: "数值（逗号分隔）",
    detail: "42,68,51,85,63,90,75",
  },
  {
    id: "table",
    name: "数据表",
    icon: Table2,
    title: "访问来源",
    hint: "名称:数值，用逗号分隔",
    detail: "直接访问:42%,自然搜索:28%,社交媒体:18%,其他:12%",
  },
  {
    id: "input",
    name: "输入框",
    icon: TextCursorInput,
    title: "项目名称",
    hint: "占位文字",
    detail: "请输入项目名称",
  },
  {
    id: "search",
    name: "搜索框",
    icon: Search,
    title: "搜索",
    hint: "占位文字",
    detail: "按关键字查找",
  },
  {
    id: "select",
    name: "下拉选择",
    icon: ListFilter,
    title: "项目类型",
    hint: "选项（逗号分隔）",
    detail: "网站,应用,可视化",
  },
  { id: "date", name: "日期选择", icon: CalendarDays, title: "截止日期" },
  { id: "check", name: "复选框", icon: SquareCheckBig, title: "接收更新通知" },
  {
    id: "slider",
    name: "滑动条",
    icon: SlidersHorizontal,
    title: "亮度",
    hint: "初始值",
    detail: "60",
  },
  {
    id: "textarea",
    name: "多行文本",
    icon: MessageSquare,
    title: "备注",
    hint: "占位文字",
    detail: "补充项目说明…",
  },
  {
    id: "button",
    name: "操作按钮",
    icon: MousePointerClick,
    title: "新建项目",
  },
  { id: "badge", name: "状态标签", icon: Tag, title: "运行中" },
  {
    id: "notice",
    name: "提示条",
    icon: Info,
    title: "保存成功",
    hint: "提示内容",
    detail: "更改已保存到此设备。",
  },
  {
    id: "details",
    name: "折叠面板",
    icon: ChevronDown,
    title: "如何使用模板？",
    hint: "展开内容",
    detail: "下载 HTML 后可直接打开，或用文本编辑器修改。",
  },
  {
    id: "profile",
    name: "用户卡片",
    icon: UserRound,
    title: "Jiang Ran",
    hint: "说明",
    detail: "产品设计 · 个人空间",
  },
  {
    id: "hero",
    name: "横幅",
    icon: PanelTop,
    title: "欢迎回来",
    hint: "副标题",
    detail: "在这里查看今天的工作进度。",
  },
];
export const groups = ["数据展示", "表单输入", "操作反馈", "内容布局"];
export function groupOf(i: number) {
  return i < 5 ? 0 : i < 12 ? 1 : i < 15 ? 2 : 3;
}
export type Block = {
  index: number;
  title: string;
  detail: string;
  radius: number;
  tone: number;
};
export function initial(index: number, tone: number): Block {
  const c = catalog[index];
  return { index, title: c.title, detail: c.detail ?? "", radius: 16, tone };
}
export const percent = (i: number) =>
  ["ring", "progress", "slider"].includes(catalog[i].id);
export function renderBlock(b: Block, light: boolean) {
  const config = catalog[b.index];
  const title = escapeText(b.title.trim() || config.title),
    text = escapeText(b.detail);
  const radius = Math.max(0, Math.min(32, Number(b.radius) || 0));
  const accent = tones[b.tone] || tones[0],
    fg = light ? "#172437" : "#f1f5ff",
    bg = light ? "#fff" : "#111723",
    muted = light ? "#516381" : "#a5b6d2";
  const base = `box-sizing:border-box;color-scheme:${light ? "light" : "dark"};font:500 14px/1.5 system-ui,sans-serif;overflow-wrap:anywhere;max-width:100%;border-radius:${radius}px;color:${fg};accent-color:${accent};`;
  const frame =
    base +
    `display:block;width:340px;padding:20px;background:${bg};border:1px solid ${accent}45;`;
  const field =
    base +
    `display:block;width:100%;min-width:0;padding:10px 12px;margin-top:8px;background:${bg};border:1px solid ${accent}80;`;
  const list = b.detail
    .split(/[,，]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 12);
  const n = Math.max(0, Math.min(100, Number(b.detail) || 0));
  const card = (body: string, extra = "") =>
    `<div style="${frame}${extra}">\n  ${body}\n</div>`;
  const label = (body: string) =>
    `<label style="${base}display:block;width:320px">${title}\n  ${body}\n</label>`;
  switch (config.id) {
    case "metric":
      return card(
        `<span style="display:flex;align-items:center;gap:9px"><span style="width:9px;height:9px;flex:none;border-radius:50%;background:${accent}"></span>${title}</span>
  <strong style="display:block;font-size:34px;line-height:1.3;margin-top:12px;letter-spacing:-1px">${text || "0"}</strong>`,
        `background:linear-gradient(125deg,${bg} 28%,${accent}33),${bg};`,
      );
    case "button":
      return `<button type="button" style="${base}cursor:pointer;border:0;padding:12px 24px;background:linear-gradient(#10184666,#10184688),${accent};color:white">${title}</button>`;
    case "badge":
      return `<span style="${base}display:inline-block;padding:6px 14px;border:1px solid ${accent}66;background:linear-gradient(${accent}22,${accent}22),${bg}">${title}</span>`;
    case "progress":
      return card(
        `<b style="float:right">${n}%</b>${title}<div role="progressbar" aria-label="${title}" aria-valuenow="${n}" style="margin-top:14px;background:${accent}24;border-radius:6px;height:10px"><div style="height:100%;border-radius:inherit;width:${n}%;background:${accent}"></div></div>`,
      );
    case "ring":
      return card(
        `<div style="display:grid;place-items:center;width:96px;max-width:100%;aspect-ratio:1;border-radius:50%;background:conic-gradient(${accent} ${n}%,${accent}24 0)"><b style="display:grid;place-items:center;width:80%;height:80%;border-radius:50%;background:${bg};font-size:20px">${n}%</b></div>${title}`,
        "display:flex;align-items:center;gap:20px;flex-wrap:wrap",
      );
    case "bars": {
      const points = list
        .map(Number)
        .filter((v) => Number.isFinite(v) && v >= 0);
      return card(
        `${title}<div style="display:flex;align-items:end;gap:3%;height:104px;margin-top:14px">${points.map((v) => `<div title="${v}" aria-label="${v}" style="flex:1;border-radius:5px 5px 0 0;height:${(v / Math.max(1, ...points)) * 100}%;background:linear-gradient(${accent},${accent}44)"></div>`).join("")}</div>`,
      );
    }
    case "table":
      return card(
        `<table style="width:100%;table-layout:fixed;border-collapse:collapse;color:inherit;font:inherit"><caption style="text-align:left;font-weight:700;padding-bottom:9px">${title}</caption><tbody>${list
          .map((s) => {
            const [name, ...val] = s.split(/[:：]/);
            return `<tr style="border-top:1px solid ${accent}33"><th scope="row" style="text-align:left;font-weight:400;padding:7px 0">${escapeText(name)}</th><td style="text-align:right">${escapeText(val.join(":"))}</td></tr>`;
          })
          .join("")}</tbody></table>`,
      );
    case "input":
    case "search":
    case "date":
      return label(
        `<input type="${config.id === "input" ? "text" : config.id}" placeholder="${text}" style="${field}">`,
      );
    case "select":
      return label(
        `<select style="${field}">${list.map((v) => `<option>${escapeText(v)}</option>`).join("")}</select>`,
      );
    case "check":
      return `<label style="${base}display:inline-flex;gap:8px;align-items:center;background:${bg};border:1px solid ${accent}45;padding:12px"><input type="checkbox" style="accent-color:${accent};width:18px;height:18px">${title}</label>`;
    case "slider":
      return label(
        `<input type="range" min="0" max="100" value="${n}" style="${field}padding:0">`,
      );
    case "textarea":
      return label(
        `<textarea rows="3" placeholder="${text}" style="${field}resize:vertical"></textarea>`,
      );
    case "notice":
      return card(
        `<b>${title}</b><div style="margin-top:4px;color:${muted}">${text}</div>`,
        `border-left:4px solid ${accent};`,
      );
    case "details":
      return `<details style="${frame}"><summary style="cursor:pointer">${title}</summary><div style="margin-top:12px;color:${muted}">${text}</div></details>`;
    case "profile":
      return card(
        `<span style="display:grid;place-items:center;width:46px;height:46px;flex:none;border-radius:50%;background:${accent}33;font-size:22px">${escapeText(Array.from(b.title.trim() || config.title)[0])}</span><div><b>${title}</b><div style="color:${muted}">${text}</div></div>`,
        "display:flex;align-items:center;gap:12px",
      );
    default:
      return card(
        `<strong style="font-size:24px">${title}</strong><div style="margin-top:6px">${text}</div>`,
        `width:100%;padding:28px;background:radial-gradient(circle at 90% 10%,${accent}55,transparent 65%),${bg};`,
      );
  }
}
