import { useEffect, useRef } from "react";
// Normalized coordinates keep the ribbon independent of card size.
export function Wave() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current!,
      ctx = el.getContext("2d")!;
    function paint() {
      const w = el.clientWidth,
        h = el.clientHeight;
      if (!w || !h) return;
      el.width = w * 2;
      el.height = h * 2;
      ctx.scale(2, 2);
      let seed = 53;
      const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 1450; i++) {
        const x = rand(),
          y = rand(),
          r = rand() ** 5 * 1.35 + 0.16;
        ctx.fillStyle = "rgba(124,184,255," + rand() * 0.68 * x + ")";
        ctx.beginPath();
        ctx.arc(x * w, y * h, r, 0, 7);
        ctx.fill();
      }
      const grad = ctx.createLinearGradient(0, 0, w, 0);
      [
        "#133075",
        "#1479fe",
        "#30dfff",
        "#2072ff",
        "#7254ff",
        "#ed95ff",
      ].forEach((c, i) => grad.addColorStop(i / 5, c));
      ctx.strokeStyle = grad;
      ctx.fillStyle = grad;
      for (let j = 0; j < 156; j++) {
        const t = j / 155;
        ctx.beginPath();
        for (let i = 0; i <= 500; i++) {
          const x = i / 500;
          const y =
            0.55 +
            0.24 * Math.sin(9 * x - 1.5 + t * 2.6) +
            0.14 * Math.sin(14 * x + 1 - t * 3.1) +
            0.43 * (t - 0.5) +
            0.22 * (1 - x) -
            0.22 * x;
          ctx.lineTo(x * w, y * h);
          if (rand() < 0.036) {
            ctx.globalAlpha = rand() * 0.85;
            const r = rand() * 1.6;
            ctx.fillRect(x * w, (y + (rand() - 0.5) * rand() * 0.38) * h, r, r);
          }
        }
        ctx.globalAlpha = 0.16 + 0.34 * Math.pow(Math.cos(t * 10), 8);
        ctx.lineWidth = 0.58;
        ctx.stroke();
      }
    }
    const ro = new ResizeObserver(paint);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return <canvas aria-hidden ref={ref} />;
}
