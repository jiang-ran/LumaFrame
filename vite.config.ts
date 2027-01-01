import { build, defineConfig } from "vite";
import { readFileSync } from "node:fs";

// Keep the offline bundle out of the initial page download.
function portable(files) {
  const js = files.filter((f) => f.type === "chunk");
  const css = files.filter((f) => f.fileName.endsWith(".css"));
  if (
    js.length !== 1 ||
    js[0].imports.length ||
    js[0].dynamicImports.length ||
    !css.length
  )
    throw Error("Offline export requires a self-contained entry and CSS");
  const notices = [
    ".",
    "node_modules/react",
    "node_modules/react-dom",
    "node_modules/scheduler",
    "node_modules/lucide-react",
  ]
    .map((dir) => readFileSync(dir + "/LICENSE", "utf8"))
    .join("\n");
  return JSON.stringify({
    js: js[0].code,
    css: css.map((f) => f.source.toString()).join("\n"),
    notices,
  });
}
export default defineConfig({
  base: "./",
  plugins: [
    {
      name: "lumaframe-portable",
      enforce: "post",
      generateBundle(_, bundle) {
        this.emitFile({
          type: "asset",
          fileName: "portable.json",
          source: portable(Object.values(bundle)),
        });
      },
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.url === "/motion/") req.url = "/motion/index.html";
          if (req.url === "/lens/") req.url = "/lens/index.html";

          next();
        });

        server.middlewares.use("/portable.json", async (_, res, next) => {
          try {
            const result = await build({
              configFile: false,
              base: "./",
              build: { write: false },
              logLevel: "error",
            });
            res.setHeader("Content-Type", "application/json");
            res.end(
              portable((Array.isArray(result) ? result[0] : result).output),
            );
          } catch (error) {
            next(error);
          }
        });
      },
    },
  ],
});
