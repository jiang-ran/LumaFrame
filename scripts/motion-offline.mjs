import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
const read = (name) => readFileSync("public/motion/" + name, "utf8");
const base = "https://jiang-ran.github.io/LumaFrame/";
const page = read("index.html")
  .replaceAll('href="../"', 'href="' + base + '"')
  .replaceAll('href="../lens/index.html"', 'href="' + base + 'lens/"')
  .replaceAll(
    "mark.svg",
    "data:image/svg+xml;base64," +
      Buffer.from(read("mark.svg")).toString("base64"),
  )
  .replace(
    /<link rel="stylesheet"[^>]*>/,
    () => "<style>" + read("motion.css") + "</style>",
  )
  .replace(
    /<script src="([\w-]+)\.js"><\/script>/g,
    (_, name) =>
      '<script id="source-' +
      name.replace("luma-", "") +
      '">' +
      read(name + ".js").replace(/<\/script/gi, "<\\/script") +
      "</script>",
  );
mkdirSync("dist", { recursive: true });
writeFileSync("dist/LumaMotion.html", page);
