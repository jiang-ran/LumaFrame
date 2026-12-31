import { states, type Project } from "./data";
import { ProjectIcon } from "./ui";
import { ArrowUpRight } from "lucide-react";

export function Board({
  rows,
  filter,
  edit,
  move,
}: {
  rows: Project[];
  filter: string;
  edit: (p: Project) => void;
  move: (p: Project) => void;
}) {
  return (
    <div className="lanes">
      {states.map((state, i) => {
        if (filter !== "全部状态" && filter !== state) return null;
        const group = rows.filter((p) => p.status === state);
        return (
          <div className="lane" key={state}>
            <div className="laneTitle">
              <span className={"badge s" + i}>
                <i />
                {state}
              </span>
              <small>{group.length}</small>
            </div>
            {group.map((p) => (
              <div key={p.id} className="task">
                <button onClick={() => edit(p)}>
                  <ProjectIcon type={p.type} />
                  <b>{p.name}</b>
                  <ArrowUpRight />
                </button>
                <small>
                  {p.type} · {p.date}
                </small>
                <select
                  aria-label={"更改状态 " + p.name}
                  value={p.status}
                  onChange={(e) =>
                    move({ ...p, status: e.target.value as Project["status"] })
                  }
                >
                  {states.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
            ))}
            {!group.length && <p>暂无项目</p>}
          </div>
        );
      })}
    </div>
  );
}
