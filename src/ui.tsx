import { preset } from "./export";
import { useState, useEffect, useRef, type ReactNode } from "react";
import { X, Globe, AppWindow, ChartPie, Layers } from "lucide-react";
import { types } from "./data";
export const tones = ["#5996ff", "#a18aff", "#1ec8b6", "#ff9272"];
export function useSaved<T>(key: string, initial: T) {
  const id =
    "lumaframe:v1:" + (preset.instance ? preset.instance + ":" : "") + key;
  const fallback =
    preset.instance && Object.hasOwn(preset, key)
      ? (preset[key] as T)
      : initial;
  const [value, set] = useState<T>(() => {
    try {
      return JSON.parse(localStorage.getItem(id) ?? "null") ?? fallback;
    } catch {
      return fallback;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(id, JSON.stringify(value));
    } catch {
      console.warn("无法保存本地偏好或数据");
    }
  }, [value, id]);
  return [value, set] as const;
}
export function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      aria-label={title}
    >
      <section>
        <header>
          <h2>{title}</h2>
          <button aria-label="关闭" onClick={close}>
            <X />
          </button>
        </header>
        {children}
      </section>
    </dialog>
  );
}
export function ProjectIcon({ type }: { type: string }) {
  const i = types.findIndex((t) => t === type),
    Icon = [Globe, AppWindow, ChartPie][i] ?? Layers;
  return (
    <span className="tile" style={{ color: tones[i] }}>
      <Icon />
    </span>
  );
}
