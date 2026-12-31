export const site = {
  name: "LumaFrame",
  user: "Jiang Ran",
  workspace: "个人空间",
};
export const types = ["网站", "应用", "可视化"] as const;
export const states = ["运行中", "开发中", "已暂停"] as const;
export type Project = {
  id: string;
  name: string;
  type: (typeof types)[number];
  status: (typeof states)[number];
  date: string;
};
export const seed: Project[] = [
  {
    id: "1",
    name: "Aurora Studio",
    type: "网站",
    status: "运行中",
    date: "2026-06-30",
  },
  {
    id: "2",
    name: "LumaDrop",
    type: "应用",
    status: "开发中",
    date: "2026-06-29",
  },
  {
    id: "3",
    name: "Orbit Analytics",
    type: "可视化",
    status: "运行中",
    date: "2026-06-28",
  },
  {
    id: "4",
    name: "Mono Notes",
    type: "应用",
    status: "已暂停",
    date: "2026-06-21",
  },
];
export const channels = ["直接访问", "自然搜索", "社交媒体", "外部链接"];
export const reports = [
  {
    days: 7,
    total: 32680,
    delta: 9.2,
    users: 8460,
    time: "3m 42s",
    bounce: 24.5,
    shares: [38, 32, 18, 12],
  },
  {
    days: 30,
    total: 128640,
    delta: 18.6,
    users: 32486,
    time: "4m 26s",
    bounce: 26.8,
    shares: [42, 28, 18, 12],
  },
  {
    days: 90,
    total: 368920,
    delta: 12.4,
    users: 91450,
    time: "4m 08s",
    bounce: 28.2,
    shares: [36, 31, 22, 11],
  },
];
export type Report = (typeof reports)[number];
// 演示数据按权重拆分，尾数归入最后一天。
export function series(report: Report) {
  const { days, total, delta } = report;
  return [total, Math.round(total / (1 + delta / 100))].map((value, k) => {
    const weights = Array.from(
      { length: days },
      (_, i) =>
        1 +
        (i / days) * 0.82 +
        0.34 * Math.sin(i * 0.85 + k * 2) +
        0.23 * Math.cos(i * 1.46 + k) +
        0.17 * Math.sin(i * 2.26),
    );
    const sum = weights.reduce((a, b) => a + b, 0);
    const points = weights.map((w) => Math.round((value * w) / sum));
    points[days - 1] += value - points.reduce((a, b) => a + b, 0);
    return points;
  });
}
export const fmt = (v: number) => v.toLocaleString("en-US");
export function day(i: number, days: number) {
  const d = new Date(2026, 5, 30 - days + 1 + i);
  return d.getMonth() + 1 + "/" + d.getDate();
}
