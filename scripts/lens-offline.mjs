import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const read = (name) => readFileSync("public/lens/" + name, "utf8");
const embed = (file, type) =>
  "data:" +
  type +
  ";base64," +
  readFileSync("public/lens/" + file).toString("base64");
const page = read("index.html")
  .replace(/<a class="portable"[\s\S]*?<\/a>/, "")
  .replaceAll('"mesh.png"', JSON.stringify(embed("mesh.png", "image/png")))
  .replaceAll('"prism.png"', JSON.stringify(embed("prism.png", "image/png")))
  .replaceAll("icon.svg", embed("icon.svg", "image/svg+xml"))
  .replace('href="../"', 'href="https://jiang-ran.github.io/LumaFrame/"')
  .replace(
    /<link rel="stylesheet"[^>]*>/,
    () => "<style>" + read("style.css") + "</style>",
  )
  .replace(/<script defer src="[^"]+"><\/script>/g, "")
  .replace(
    "</body>",
    () =>
      '<script id="plugin">' +
      read("luma-lens.js") +
      "</script><script>" +
      read("demo.js").replace(/<\/script/gi, "<\\/script") +
      "</script></body>",
  );
mkdirSync("dist", { recursive: true });
writeFileSync("dist/LumaLens.html", page);
