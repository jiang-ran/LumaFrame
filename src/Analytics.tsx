import { useState, type PointerEvent } from "react";
import {
  ArrowUpRight,
  ChartNoAxesCombined,
  Users,
  Clock3,
  MousePointerClick,
} from "lucide-react";
import { day, fmt, channels, series, type Report } from "./data";
import { Wave } from "./Wave";
function curve(data: number[], max: number) {
  const xs = 600 / (data.length - 1),
    y = (i: number) => 180 - (180 * data[i]) / max;
  return (
    "M0 " +
    y(0) +
    data
      .slice(1)
      .map((_, i) => {
        const mid = xs * (i + 0.5);
        return (
          " C" +
          mid +
          " " +
          y(i) +
          " " +
          mid +
          " " +
          y(i + 1) +
          " " +
          xs * (i + 1) +
          " " +
          y(i + 1)
        );
      })
      .join("")
  );
}
export function Trend({ report: r }: { report: Report }) {
  const [index, set] = useState<number | null>(null);
  function pick(e: PointerEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    set(
      Math.round(
        n * Math.min(1, Math.max(0, (e.clientX - box.left) / box.width)),
      ),
    );
  }
  const [compare, toggle] = useState(true);
  const data = series(r),
    max = Math.ceil(Math.max(...data.flat()) / 2000) * 2000;
  const n = r.days - 1,
    i = index === null ? null : Math.min(index, n);
  return (
    <section className="trend">
      <header>
        <h2>访问趋势</h2>
        <div className="flex tiny">
          <span>
            <i />
            本期
          </span>
          <button
            className={"legend " + (!compare ? "muted" : "")}
            aria-pressed={compare}
            onClick={() => toggle(!compare)}
          >
            <i />
            上期
          </button>
        </div>
      </header>
      <div
        className="plot"
        tabIndex={0}
        role="slider"
        aria-label="按左右键逐日查看访问量"
        aria-valuemin={1}
        aria-valuemax={n + 1}
        aria-valuenow={(i ?? 0) + 1}
        aria-valuetext={day(i ?? 0, r.days) + " " + data[0][i ?? 0]}
        onFocus={() => set((old) => old ?? 0)}
        onBlur={() => set(null)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.currentTarget.blur();
            return;
          }
          if (e.key === "Home" || e.key === "End") {
            e.preventDefault();
            set(e.key === "Home" ? 0 : n);
            return;
          }
          if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
            e.preventDefault();
            set(
              Math.max(
                0,
                Math.min(n, (i ?? 0) + (e.key === "ArrowLeft" ? -1 : 1)),
              ),
            );
          }
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") set(null);
        }}
        onPointerDown={(e) => {
          e.currentTarget.focus({ preventScroll: true });
          pick(e);
        }}
        onPointerMove={pick}
        onPointerCancel={() => set(null)}
      >
        {[0, 1, 2, 3, 4].map((k) => (
          <div key={k} className="gridline" style={{ top: k * 25 + "%" }}>
            <small>{k === 4 ? 0 : (max * (4 - k)) / 4000 + "k"}</small>
          </div>
        ))}
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 600 180"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="area" x2="0" y2="1">
              <stop stopColor="var(--accent)" stopOpacity=".38" />
              <stop offset="1" stopColor="var(--accent)" stopOpacity=".01" />
            </linearGradient>
          </defs>
          <path d={curve(data[0], max) + " L600 180 H0Z"} fill="url(#area)" />
          {data.map(
            (s, k) =>
              (!k || compare) && (
                <path
                  key={k}
                  d={curve(s, max)}
                  stroke={k ? "#ae8bff" : "var(--accent)"}
                  strokeDasharray={k ? "5 5" : ""}
                  strokeWidth={k ? 2 : 2.8}
                  vectorEffect="non-scaling-stroke"
                  fill="none"
                />
              ),
          )}
        </svg>
        <div className="dates">
          {Array.from({ length: 7 }, (_, k) => (
            <small key={k}>{day(Math.round((k * n) / 6), r.days)}</small>
          ))}
        </div>
        {i !== null && (
          <div className="marker" style={{ left: (100 * i) / n + "%" }}>
            <i style={{ top: (1 - data[0][i] / max) * 100 + "%" }} />
            <div style={i / n > 0.5 ? { right: 8 } : { left: 8 }}>
              {day(i, r.days)}
              <br />
              本期 {fmt(data[0][i])}
              {compare && (
                <>
                  <br />
                  上期 {fmt(data[1][i])}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
export function Sources({ report: r }: { report: Report }) {
  const [active, select] = useState<number | null>(null);
  const choose = (i: number) => select((prev) => (prev === i ? null : i));
  let sum = 0;
  return (
    <section>
      <h2>流量来源</h2>
      <div className="sources">
        <div className="ring">
          <svg viewBox="0 0 120 120">
            {r.shares.map((v, i) => {
              const offset = sum;
              sum += v;
              return (
                <circle
                  key={i}
                  cx="60"
                  cy="60"
                  r="51"
                  fill="none"
                  stroke={"var(--c" + i + ")"}
                  strokeWidth={active === i ? 16 : 12}
                  opacity={active === null || active === i ? 1 : 0.32}
                  onClick={() => choose(i)}
                  pathLength="100"
                  strokeDasharray={v - 0.65 + " 100"}
                  strokeDashoffset={-offset}
                  transform="rotate(-90 60 60)"
                />
              );
            })}
          </svg>
          <div aria-live="polite">
            <strong>
              {fmt(
                active === null
                  ? r.total
                  : Math.round((r.total * r.shares[active]) / 100),
              )}
            </strong>
            <small>{active === null ? "总访问量" : channels[active]}</small>
          </div>
        </div>
        <div className="keys">
          {channels.map((s, i) => (
            <button
              key={s}
              aria-pressed={active === i}
              onClick={() => choose(i)}
            >
              <i style={{ background: "var(--c" + i + ")" }} />
              {s}
              <b>{r.shares[i]}%</b>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
export function Analytics({ report: r }: { report: Report }) {
  return (
    <>
      <section className="hero">
        <Wave />
        <div className="flex">
          <ChartNoAxesCombined size={18} />
          总访问量 <small className="demo">示例数据</small>
        </div>
        <div className="number">
          {fmt(r.total)}
          <span>
            <ArrowUpRight size={15} />
            {r.delta}%
          </span>
        </div>
        <div className="stats">
          {[<Users />, <Clock3 />, <MousePointerClick />].map((icon, i) => (
            <div key={i}>
              <small>
                {icon}
                {["独立访客", "平均停留", "跳出率"][i]}
              </small>
              <strong>{[fmt(r.users), r.time, r.bounce + "%"][i]}</strong>
            </div>
          ))}
        </div>
      </section>
      <div className="charts">
        <Trend key={r.days} report={r} />
        <Sources report={r} />
      </div>
    </>
  );
}

export function Details({ report: r }: { report: Report }) {
  const [current, previous] = series(r);
  const [page, set] = useState(0);
  const count = Math.ceil(r.days / 10);
  return (
    <section className="details">
      <header>
        <h2>每日明细</h2>
        <small>示例数据 · 截至 2026/06/30</small>
      </header>
      <div className="columns">
        <span>日期</span>
        <span>本期</span>
        <span>上期</span>
        <span>变化</span>
      </div>
      {current.map((_, j) => {
        const i = r.days - j - 1;
        if (Math.floor(j / 10) !== page) return null;
        const diff = (current[i] / previous[i] - 1) * 100;
        return (
          <div key={i} className="row columns">
            <span>{day(i, r.days)}</span>
            <b>{fmt(current[i])}</b>
            <span>{fmt(previous[i])}</span>
            <span className={diff >= 0 ? "up" : "down"}>
              {diff > 0 ? "+" : ""}
              {diff.toFixed(1)}%
            </span>
          </div>
        );
      })}
      {count > 1 && (
        <header>
          <button disabled={!page} onClick={() => set(page - 1)}>
            上一页
          </button>
          <small>
            {page + 1} / {count}
          </small>
          <button disabled={page + 1 === count} onClick={() => set(page + 1)}>
            下一页
          </button>
        </header>
      )}
    </section>
  );
}
