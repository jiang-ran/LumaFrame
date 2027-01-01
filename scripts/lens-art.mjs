// Procedural trefoil studio. Run with node scripts/lens-art.mjs (Node 24+).
import { writeFileSync } from "node:fs";
import { crc32, deflateSync } from "node:zlib";
const { hypot, sin, cos, PI, exp, min, max, abs, floor, sqrt } = Math;
const S = 2,
  W = 1440 * S,
  H = 900 * S,
  N = H * W;
const depth = new Float32Array(N).fill(-10);
const surface = new Uint8ClampedArray(N * 3),
  mesh = surface.slice();
const norm = (a) => a.map((v) => v / hypot(...a));
const cross = ([a, b, c], [x, y, z]) => [
  b * z - c * y,
  c * x - a * z,
  a * y - b * x,
];
function point(t, u) {
  const p = [sin(t) + 2 * sin(2 * t), cos(t) - 2 * cos(2 * t), sin(3 * t)];
  const tangent = norm([
    cos(t) + 4 * cos(2 * t),
    -sin(t) + 4 * sin(2 * t),
    3 * cos(3 * t),
  ]);
  const right = norm(cross(tangent, [0, 0, 1])),
    up = cross(tangent, right);
  const normal = right.map((v, i) => v * cos(u) + up[i] * sin(u));
  const [x, y, z] = p.map((v, i) => v + 0.76 * normal[i]);
  return [W / 2 + x * 113 * S, H / 2 - (y + 0.46) * 113 * S, z, ...normal];
}
function triangle(a, b, c) {
  const [x, y] = a,
    dx = b[0] - x,
    dy = b[1] - y,
    ex = c[0] - x,
    ey = c[1] - y;
  const d = dx * ey - ex * dy;
  if (abs(d) < 0.001) return;
  const endX = max(x, b[0], c[0]),
    endY = max(y, b[1], c[1]);
  for (let j = floor(min(y, b[1], c[1])); j <= endY; j++)
    for (let i = floor(min(x, b[0], c[0])); i <= endX; i++) {
      let l = ((i - x) * ey - (j - y) * ex) / d,
        r = ((j - y) * dx - (i - x) * dy) / d,
        k = 1 - l - r;
      if (min(l, r, k) < -1e-7) continue;
      const id = i + j * W;
      function mix(n) {
        return a[n] * k + b[n] * l + c[n] * r;
      }
      let z = mix(2);
      if (z <= depth[id]) continue;
      depth[id] = z;
      const [nx, ny, nz] = norm([mix(3), mix(4), mix(5)]);
      const rx = 2 * nz * nx,
        ry = 2 * nz * ny,
        rz = 2 * nz * nz - 1;
      const stripe = ry - 0.33 * rx + 0.26 * sin(4 * rx + z) + 0.2 * rz;
      const fres = (1 - abs(nz)) ** 3;
      const key =
        exp(-((stripe - 0.65) ** 2) * 125) +
        0.7 * exp(-((stripe + 0.95) ** 2) * 300) +
        0.55 * exp(-((rx - 0.75 + 0.1 * ry) ** 2) * 480);
      const sky = 0.18 + 0.82 * max(0, ny * 0.53 + nz * 0.63 + 0.3);
      let t = 0.51 + 0.49 * sin(stripe * 4 + 1.9 * nx + z * 0.8);
      const cyan = max(0, cos(4 * rz + z - ry)) ** 3;
      const glow = 0.35 + 0.65 * max(0, min(1, (z + 1.6) / 1.9));
      const bright = (0.35 + 0.65 * max(0, cos(6 * stripe + 1))) * sky * glow;
      const light = key * glow + 0.67 * fres;
      const q = id * 3;
      surface[q] = 16 + bright * (85 + 169 * t) + light * 239;
      surface[q + 1] = 12 + bright * (53 + 160 * cyan + 30 * t) + light * 245;
      surface[q + 2] = 44 + bright * (255 - 47 * t + 67 * cyan) + light * 225;
      mesh[q] = 18 + 14 * sky;
      mesh[q + 1] = 29 + 35 * sky;
      mesh[q + 2] = 52 + 53 * sky;
    }
}
const A = 360,
  B = 100;
const points = Array.from({ length: A }, (_, i) =>
  Array.from({ length: B }, (_, j) =>
    point((2 * PI * i) / A, (2 * PI * j) / B),
  ),
);
for (let i = 0; i < A; i++)
  for (let j = 0; j < B; j++) {
    const p = points[i],
      q = points[(i + 1) % A],
      k = (j + 1) % B;
    triangle(p[j], p[k], q[j]);
    triangle(p[k], q[k], q[j]);
  }
function line(a, b) {
  const count = Math.ceil(hypot(a[0] - b[0], a[1] - b[1]) * 1.6);
  for (let v = 0; v < count; v++) {
    const t = v / count,
      [x, y, z] = a.map((s, i) => s * (1 - t) + b[i] * t);
    const id = Math.round(y) * W + Math.round(x);
    if (depth[id] > z + 0.055) continue;
    const alpha = 0.53 + (0.4 * (z + 1.8)) / 3.6;
    mesh.set([110 * alpha, 206 * alpha, 255 * alpha], 3 * id);
  }
}
for (let i = 0; i < A; i++)
  for (let j = 0; j < B; j++) {
    if (i % 4 === 0) line(points[i][j], points[i][(j + 1) % B]);
    if (j % 4 === 0) line(points[i][j], points[(i + 1) % A][j]);
  }
let seed = 69;
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    const n = y * W + x;
    if (depth[n] > -10) continue;
    const u = x / W - 0.5,
      v = y / H - 0.5;
    const glow = exp(-u * u * 12 - v * v * 6),
      grid = x % (48 * S) === 0 || y % (48 * S) === 0 ? 10 : 0;
    seed = (seed * 16807) % 2147483647;
    const noise = (seed / 2147483647) * 4;
    mesh.set(
      [
        8 + 10 * glow + noise + grid,
        14 + 21 * glow + noise + grid,
        26 + 41 * glow + noise + grid,
      ],
      3 * n,
    );
    surface.set(
      [11 + 51 * glow + noise, 9 + 22 * glow + noise, 29 + 94 * glow + noise],
      3 * n,
    );
  }
function u32(v) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(v);
  return b;
}
function chunk(type, b) {
  let d = Buffer.concat([Buffer.from(type), b]);
  return Buffer.concat([u32(b.length), d, u32(crc32(d))]);
}
for (const [name, data] of [
  ["mesh", mesh],
  ["prism", surface],
]) {
  const rows = Buffer.alloc((((W / S) * 3 + 1) * H) / S);
  let k = 0;
  for (let y = 0; y < H; y += S) {
    rows[k++] = 1;
    const last = [0, 0, 0];
    for (let x = 0; x < W; x += S)
      for (let i = 0; i < 3; i++) {
        let n = 3 * (x + y * W) + i;
        const value = Math.round(
          (data[n] + data[n + 3] + data[n + W * 3] + data[n + W * 3 + 3]) / 4,
        );
        rows[k++] = value - last[i];
        last[i] = value;
      }
  }
  writeFileSync(
    "public/lens/" + name + ".png",
    Buffer.concat([
      Buffer.from("89504e470d0a1a0a", "hex"),
      chunk(
        "IHDR",
        Buffer.concat([u32(W / S), u32(H / S), Buffer.from([8, 2, 0, 0, 0])]),
      ),
      chunk("IDAT", deflateSync(rows, { level: 9 })),
      chunk("IEND", Buffer.alloc(0)),
    ]),
  );
}
