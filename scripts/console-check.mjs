// Console silencioso: abre a vitrine, analisa um nome de fuga e
// reprova qualquer console error/warning ou pageerror.
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { existsSync, readFileSync } from "node:fs";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const requireVisual = createRequire(join(raiz, "tools-visual", "package.json"));
const { chromium } = requireVisual("playwright-core");
const TIPOS = {".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",
 ".js":"text/javascript; charset=utf-8",".json":"application/json; charset=utf-8",
 ".webmanifest":"application/manifest+json; charset=utf-8",".svg":"image/svg+xml",".txt":"text/plain; charset=utf-8"};
const servidor = createServer((req, res) => {
  const caminho = decodeURIComponent(new URL(req.url, "http://127.0.0.1").pathname);
  const relativo = normalize(caminho === "/" ? "index.html" : caminho.slice(1));
  try {
    const corpo = readFileSync(join(raiz, relativo));
    res.writeHead(200, {"content-type": TIPOS[extname(relativo)] || "application/octet-stream"});
    res.end(corpo);
  } catch { res.writeHead(404).end(); }
});
await new Promise((r) => servidor.listen(0, "127.0.0.1", r));
const porta = servidor.address().port;
const exe = [process.env.CHROMIUM_EXECUTABLE, "/usr/bin/google-chrome", "/usr/bin/chromium"]
  .filter(Boolean).find((c) => existsSync(c));
if (!exe) throw new Error("Chrome/Chromium nao encontrado");
const navegador = await chromium.launch({executablePath: exe, args: ["--no-sandbox"]});
const mensagens = [];
try {
  const pagina = await navegador.newPage();
  pagina.on("console", (m) => mensagens.push([m.type(), m.text()]));
  pagina.on("pageerror", (e) => mensagens.push(["pageerror", String(e)]));
  await pagina.goto(`http://127.0.0.1:${porta}/`, {waitUntil: "networkidle"});
  await pagina.click('button[type="submit"]');
  await pagina.waitForSelector("#resultado table");
} finally {
  await navegador.close();
  servidor.close();
}
const ruins = mensagens.filter(([t]) => ["error", "warning", "pageerror"].includes(t));
if (ruins.length) { console.error("console nao silencioso:", ruins); process.exit(1); }
console.log("console-check ok: console silencioso ao abrir e analisar");
