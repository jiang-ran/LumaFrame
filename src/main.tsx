import { exportApp, preset } from "./export";
import { Board } from "./Board";
import { Studio } from "./Studio";
import { tones, Modal, ProjectIcon, useSaved } from "./ui";
import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Sparkles,
  ScanLine,
  List,
  Columns3,
  LayoutDashboard,
  FolderKanban,
  ChartSpline,
  Blocks,
  Settings2,
  Search,
  Moon,
  Sun,
  ChevronRight,
  Plus,
  ArrowUpRight,
  CalendarDays,
  Menu,
  PanelLeft,
  Download,
  Check,
  Layers,
  Palette,
  Trash2,
} from "lucide-react";
import {
  site,
  types,
  states,
  seed,
  series,
  reports,
  day,
  type Project,
} from "./data";
import { Analytics, Details } from "./Analytics";
import "./style.css";
const pages = ["工作台", "项目管理", "数据分析", "组件库", "偏好设置"];
const icons = [LayoutDashboard, FolderKanban, ChartSpline, Blocks, Settings2];
function routeIndex() {
  try {
    return Math.max(
      0,
      pages.indexOf(
        decodeURIComponent(location.hash.slice(1)) || preset.page || "",
      ),
    );
  } catch {
    return 0;
  }
}
function App() {
  const [page, setPage] = useState(routeIndex);
  const [board, setBoard] = useSaved("board", false);
  const [items, save] = useSaved("projects", seed);
  const [light, theme] = useSaved("light", false);
  const [tone, accent] = useSaved("accent", 0);
  const [dense, compact] = useSaved("dense", false);
  const [busy, setBusy] = useState(false);
  const [range, period] = useState<number>(preset.range ?? 1),
    r = reports[range];
  const [menu, drawer] = useState(false),
    [mini, collapse] = useSaved("mini", false);
  const [q, query] = useState(""),
    [filter, status] = useState("全部状态");
  const [search, show] = useState(false),
    [term, find] = useState("");
  const [draft, edit] = useState<Project | null>(null),
    [deleting, confirm] = useState(false);
  const [toast, say] = useState("");
  function go(i: number) {
    location.hash = pages[i];
    setPage(i);
    drawer(false);
    show(false);
    window.scrollTo(0, 0);
  }
  function open() {
    find("");
    show(true);
  }
  function updateProject(project: Project) {
    save([
      {
        ...project,
        name: project.name.trim(),
        id: project.id || crypto.randomUUID?.() || Date.now().toString(),
        date: new Date().toLocaleDateString("sv-SE"),
      },
      ...items.filter((p) => p.id !== project.id),
    ]);
  }
  function create() {
    edit({ id: "", name: "", type: "网站", status: "开发中", date: "" });
  }
  function close() {
    edit(null);
    confirm(false);
  }
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (!document.querySelector("dialog")) open();
      }
      if (e.key === "Escape") drawer(false);
    }
    function route() {
      setPage(routeIndex());
    }
    window.addEventListener("keydown", keys);
    window.addEventListener("hashchange", route);
    return () => {
      window.removeEventListener("keydown", keys);
      window.removeEventListener("hashchange", route);
    };
  }, []);
  useEffect(() => {
    document.title = pages[page] + " · " + site.name;
  }, [page]);
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => say(""), 2300);
      return () => clearTimeout(t);
    }
  }, [toast]);
  async function downloadPage() {
    setBusy(true);
    try {
      await exportApp({
        page: pages[page],
        light,
        tone,
        range,
        board,
        mini,
        dense,
      });
      say("已导出离线应用 · 含示例项目");
    } catch {
      say("整页导出失败，请刷新后重试");
    } finally {
      setBusy(false);
    }
  }
  function csv() {
    const [a, b] = series(r);
    const file = new Blob(
      [
        "\uFEFF日期,本期,上期对应日\n" +
          a.map((v, i) => [day(i, r.days), v, b[i]].join(",")).join("\n"),
      ],
      { type: "text/csv" },
    );
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = "LumaFrame-" + r.days + "d.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 2000);
  }
  const rows =
    page === 0
      ? items.slice(0, 4)
      : items.filter(
          (p) =>
            p.name.toLowerCase().includes(q.trim().toLowerCase()) &&
            (filter === "全部状态" || filter === p.status),
        );
  const match = (s: string) =>
    s.toLowerCase().includes(term.trim().toLowerCase());
  const palette = (
    <div className="flex">
      {tones.map((color, i) => (
        <button
          aria-pressed={tone === i}
          className="swatch"
          key={i}
          aria-label={["蓝色", "紫色", "青色", "橙色"][i]}
          style={{ background: color }}
          onClick={() => accent(i)}
        >
          {tone === i && <Check />}
        </button>
      ))}
    </div>
  );
  const mode = (
    <button
      aria-label="切换明暗主题"
      className="square"
      onClick={() => theme(!light)}
    >
      {light ? <Moon /> : <Sun />}
    </button>
  );
  const add = (
    <button className="primary" onClick={create}>
      <Plus />
      新建项目
    </button>
  );
  return (
    <div
      className={[
        "shell",
        light ? "light" : "",
        menu ? "open" : "",
        mini ? "mini" : "",
        dense ? "dense" : "",
      ].join(" ")}
      style={{ "--accent": tones[tone] } as React.CSSProperties}
    >
      {menu && (
        <button
          aria-label="收起菜单"
          className="shade"
          onClick={() => drawer(false)}
        />
      )}
      <aside>
        <div className="brand">
          <span className="logo">
            <Layers />
          </span>
          <strong>{site.name}</strong>
        </div>
        <nav>
          {pages.map((label, i) => {
            const Icon = icons[i];
            return (
              <div key={i}>
                {[0, 3].includes(i) && (
                  <small>{i ? "个性化" : "工作空间"}</small>
                )}
                <button
                  title={label}
                  aria-current={page === i ? "page" : undefined}
                  onClick={() => go(i)}
                >
                  <Icon />
                  <span>{label}</span>
                </button>
              </div>
            );
          })}
          {!preset.instance && (
            <a
              className="lensLink"
              href="./lens/index.html"
              title="LumaLens 图像对比"
            >
              <ScanLine />
              <span>图像对比</span>
            </a>
          )}
          {!preset.instance && (
            <a
              className="lensLink"
              href="./motion/index.html"
              title="Luma Motion"
            >
              <Sparkles />
              <span>动效组件</span>
            </a>
          )}
        </nav>
        <div className="sidefoot">
          <div className="avatar">
            {site.user
              .split(" ")
              .map((w) => w[0])
              .join("")
              .slice(0, 2)}
          </div>
          <div>
            <b>{site.user}</b>
            <small>{site.workspace}</small>
          </div>
        </div>
      </aside>
      <main>
        <div className="top">
          <div className="flex">
            <button
              className="desktop"
              aria-expanded={!mini}
              aria-label={mini ? "展开侧栏" : "折叠导航"}
              onClick={() => collapse(!mini)}
            >
              <PanelLeft />
            </button>
            <button
              className="mobile"
              aria-expanded={menu}
              aria-label="展开导航"
              onClick={() => drawer(true)}
            >
              <Menu />
            </button>
            <span className="crumb">
              {site.workspace}
              <ChevronRight />
            </span>
            {pages[page]}
          </div>
          <div className="flex">
            <button
              className="search"
              aria-label="搜索页面、项目"
              onClick={open}
            >
              <Search />
              <span>搜索页面、项目</span>
              <kbd>Ctrl K</kbd>
            </button>
            <button
              className="exportApp outline"
              aria-label="导出整页"
              title="下载可离线运行的完整应用，使用示例项目"
              onClick={downloadPage}
              disabled={busy}
            >
              <Download />
              <span>{busy ? "打包中" : "导出整页"}</span>
            </button>
            {mode}
            <button
              className="square"
              aria-label="外观设置"
              onClick={() => go(4)}
            >
              <Palette />
            </button>
          </div>
        </div>
        <article>
          <header className="title">
            <h1>{pages[page]}</h1>
            <div className="flex">
              {(page === 0 || page === 2) && (
                <label className="range">
                  <CalendarDays />
                  <select
                    aria-label="统计周期"
                    value={range}
                    onChange={(e) => period(+e.target.value)}
                  >
                    {reports.map((d, i) => (
                      <option key={i} value={i}>
                        近 {d.days} 天
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {page < 2 ? (
                add
              ) : page === 2 ? (
                <button className="primary" onClick={csv}>
                  <Download />
                  导出 CSV
                </button>
              ) : null}
            </div>
          </header>
          {(page === 0 || page === 2) && <Analytics report={r} />}
          {page === 2 && <Details key={r.days} report={r} />}
          {page < 2 && (
            <section className="projects">
              <header className={page === 1 ? "tools" : ""}>
                {page === 0 ? (
                  <>
                    <h2>最近项目</h2>
                    <button onClick={() => go(1)}>
                      查看全部 <ArrowUpRight />
                    </button>
                  </>
                ) : (
                  <>
                    <div className="switcher">
                      <button
                        aria-label="列表视图"
                        aria-pressed={!board}
                        onClick={() => setBoard(false)}
                      >
                        <List />
                        列表
                      </button>
                      <button
                        aria-label="看板视图"
                        aria-pressed={board}
                        onClick={() => setBoard(true)}
                      >
                        <Columns3 />
                        看板
                      </button>
                    </div>
                    <input
                      aria-label="搜索项目"
                      placeholder="搜索项目"
                      value={q}
                      onChange={(e) => query(e.target.value)}
                    />
                    <select
                      aria-label="筛选状态"
                      value={filter}
                      onChange={(e) => status(e.target.value)}
                    >
                      {["全部状态", ...states].map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                    </select>
                  </>
                )}
              </header>
              {board && page === 1 ? (
                rows.length > 0 && (
                  <Board
                    rows={rows}
                    filter={filter}
                    edit={edit}
                    move={(p) => {
                      updateProject(p);
                      say("已移至「" + p.status + "」");
                    }}
                  />
                )
              ) : (
                <>
                  <div className="table labels">
                    <span>项目名称</span>
                    <span>类型</span>
                    <span>状态</span>
                    <span>更新时间</span>
                  </div>
                  {rows.map((p) => (
                    <button
                      key={p.id}
                      className="table"
                      onClick={() => edit(p)}
                    >
                      <b>
                        <ProjectIcon type={p.type} />
                        <span>{p.name}</span>
                      </b>
                      <span>{p.type}</span>
                      <span className={"badge s" + states.indexOf(p.status)}>
                        <i />
                        {p.status}
                      </span>
                      <span>{p.date}</span>
                      <ChevronRight />
                    </button>
                  ))}
                </>
              )}
              {!rows.length && (
                <div className="empty">
                  <FolderKanban />
                  {items.length ? (
                    <>
                      <p>没有符合筛选条件的项目</p>
                      <button
                        className="outline"
                        onClick={() => {
                          query("");
                          status("全部状态");
                        }}
                      >
                        清除筛选
                      </button>
                    </>
                  ) : (
                    <>
                      <p>还没有项目</p>
                      {add}
                    </>
                  )}
                </div>
              )}
            </section>
          )}
          {page === 3 && (
            <>
              <Studio
                tone={tone}
                light={light}
                say={say}
                palette={palette}
                accent={accent}
              />
            </>
          )}
          {page === 4 && (
            <section>
              <h2>外观</h2>
              <header className="row">主题色{palette}</header>
              <header className="row">
                切换到{light ? "深色" : "浅色"}
                {mode}
              </header>
              <header className="row">
                紧凑列表
                <input
                  aria-label="紧凑列表"
                  type="checkbox"
                  checked={dense}
                  onChange={() => compact(!dense)}
                />
              </header>
              <button
                className="outline"
                onClick={() => {
                  theme(false);
                  accent(0);
                  compact(false);
                  collapse(false);
                }}
              >
                恢复默认外观
              </button>
            </section>
          )}
        </article>
      </main>
      {search && (
        <Modal title="快速搜索" close={() => show(false)}>
          <input
            autoFocus
            placeholder="搜索页面、项目"
            value={term}
            onChange={(e) => find(e.target.value)}
          />
          {pages.map(
            (p, i) =>
              match(p) && (
                <button className="result" key={p} onClick={() => go(i)}>
                  <Layers />
                  {p}
                </button>
              ),
          )}
          {items
            .filter((p) => match(p.name))
            .map((p) => (
              <button
                className="result"
                key={p.id}
                onClick={() => {
                  show(false);
                  edit(p);
                }}
              >
                <ProjectIcon type={p.type} />
                {p.name}
              </button>
            ))}
          {!pages.some(match) && !items.some((p) => match(p.name)) && (
            <p>没有找到结果</p>
          )}
        </Modal>
      )}
      {draft && (
        <Modal
          title={deleting ? "删除项目" : draft.id ? "编辑项目" : "新建项目"}
          close={close}
        >
          {deleting ? (
            <>
              <p>确定删除「{draft.name}」？此操作无法撤销。</p>
              <header>
                <button onClick={() => confirm(false)}>取消</button>
                <button
                  className="danger"
                  onClick={() => {
                    save(items.filter((p) => p.id !== draft.id));
                    close();
                    say("已删除");
                  }}
                >
                  确认删除
                </button>
              </header>
            </>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!draft.name.trim()) return;
                updateProject(draft);
                query("");
                status("全部状态");
                close();
                say("项目已保存");
              }}
            >
              <label>
                项目名称
                <input
                  autoFocus
                  required
                  pattern=".*\S.*"
                  maxLength={48}
                  value={draft.name}
                  onChange={(e) => edit({ ...draft, name: e.target.value })}
                />
              </label>
              <label>
                类型
                <select
                  value={draft.type}
                  onChange={(e) =>
                    edit({ ...draft, type: e.target.value as Project["type"] })
                  }
                >
                  {types.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
              <label>
                状态
                <select
                  value={draft.status}
                  onChange={(e) =>
                    edit({
                      ...draft,
                      status: e.target.value as Project["status"],
                    })
                  }
                >
                  {states.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
              <header>
                {draft.id ? (
                  <button
                    type="button"
                    className="danger"
                    onClick={() => confirm(true)}
                  >
                    <Trash2 />
                    删除
                  </button>
                ) : (
                  <button type="button" onClick={close}>
                    取消
                  </button>
                )}
                <button className="primary">保存项目</button>
              </header>
            </form>
          )}
        </Modal>
      )}
      {toast && <div role="status">{toast}</div>}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
