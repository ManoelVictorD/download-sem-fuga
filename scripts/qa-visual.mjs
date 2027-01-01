// Gate visual do Download sem Fuga: console silencioso, axe,
// regressao visual pixel a pixel com baseline e matriz de larguras.
// Ferramentas em tools-visual/ (npm ci la dentro); navegador de
// CHROMIUM_EXECUTABLE ou google-chrome/chromium no PATH.
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const requireVisual = createRequire(join(raiz, "tools-visual", "package.json"));
const { chromium } = requireVisual("playwright-core");
const pixelmatch = requireVisual("pixelmatch").default;
const { PNG } = requireVisual("pngjs");
const caminhoAxe = requireVisual.resolve("axe-core/axe.min.js");
const atualizar = process.argv.includes("--atualizar-baseline");
const LIMITE_DIFF = 0.005;
const TIPOS = {".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",
 ".js":"text/javascript; charset=utf-8",".mjs":"text/javascript; charset=utf-8",
 ".json":"application/json; charset=utf-8",".webmanifest":"application/manifest+json; charset=utf-8",
 ".png":"image/png",".svg":"image/svg+xml",".txt":"text/plain; charset=utf-8",".xml":"application/xml"};
function servir() {
  return new Promise((resolve) => {
    const servidor = createServer((req, res) => {
      const caminho = decodeURIComponent(new URL(req.url, "http://127.0.0.1").pathname);
      const relativo = normalize(caminho === "/" ? "index.html" : caminho.slice(1));
      if (relativo.startsWith("..")) { res.writeHead(403).end(); return; }
      try {
        const corpo = readFileSync(join(raiz, relativo));
        res.writeHead(200, {"content-type": TIPOS[extname(relativo)] || "application/octet-stream"});
        res.end(corpo);
      } catch { res.writeHead(404).end("nao encontrado"); }
    });
    servidor.listen(0, "127.0.0.1", () => resolve({servidor, porta: servidor.address().port}));
  });
}
function acharNavegador() {
  const candidatos = [process.env.CHROMIUM_EXECUTABLE, "/usr/bin/google-chrome",
    "/usr/bin/chromium", "/usr/bin/chromium-browser"].filter(Boolean);
  const achado = candidatos.find((c) => existsSync(c));
  if (!achado) throw new Error("Chrome/Chromium nao encontrado: defina CHROMIUM_EXECUTABLE");
  return achado;
}
let falhas = 0;
const ok = (cond, msg) => { console.log(`${cond ? "ok" : "FALHA"} - ${msg}`); if (!cond) falhas += 1; };
const VIEWPORTS = [
  {nome: "desktop", width: 1440, height: 900},
  {nome: "tablet", width: 768, height: 1024},
  {nome: "mobile", width: 390, height: 844},
];
const MATRIZ = [320, 390, 430, 768, 1024, 1280, 1440, 1920].map((w) => ({nome: String(w), width: w, height: 900}));
async function preparar(navegador, viewport, erros) {
  const contexto = await navegador.newContext({viewport, reducedMotion: "reduce", bypassCSP: true});
  const pagina = await contexto.newPage();
  pagina.on("console", (m) => { if (["error", "warning"].includes(m.type())) erros.push(m.text()); });
  pagina.on("pageerror", (e) => erros.push(String(e)));
  return {contexto, pagina};
}
async function axe(pagina, rotulo) {
  await pagina.addScriptTag({path: caminhoAxe});
  const resultado = await pagina.evaluate(async () => window.axe.run(document, {resultTypes: ["violations"]}));
  const graves = resultado.violations.filter((v) => ["critical", "serious"].includes(v.impact));
  ok(graves.length === 0, `axe ${rotulo}: 0 critical/serious (total ${resultado.violations.length})`);
}
function comparar(nome, buffer) {
  mkdirSync(join(raiz, "tests", "visual"), {recursive: true});
  const baseline = join(raiz, "tests", "visual", `baseline-${nome}.png`);
  if (atualizar || !existsSync(baseline)) {
    writeFileSync(baseline, buffer);
    console.log(`ok - baseline visual ${nome} gravada (${buffer.length} bytes)`);
    return;
  }
  const base = PNG.sync.read(readFileSync(baseline));
  const atual = PNG.sync.read(buffer);
  if (base.width !== atual.width || base.height !== atual.height) {
    writeFileSync(join(raiz, "tests", "visual", `atual-${nome}.png`), buffer);
    ok(false, `regressao visual ${nome}: dimensao mudou`);
    return;
  }
  const diff = new PNG({width: base.width, height: base.height});
  const diferentes = pixelmatch(base.data, atual.data, diff.data, base.width, base.height, {threshold: 0.2});
  const fracao = diferentes / (base.width * base.height);
  if (fracao > LIMITE_DIFF) writeFileSync(join(raiz, "tests", "visual", `diff-${nome}.png`), PNG.sync.write(diff));
  ok(fracao <= LIMITE_DIFF, `regressao visual ${nome}: ${(fracao * 100).toFixed(3)}% diferentes (limite 0,5%)`);
}
const {servidor, porta} = await servir();
const url = `http://127.0.0.1:${porta}/`;
const navegador = await chromium.launch({executablePath: acharNavegador(), args: ["--no-sandbox"]});
try {
  for (const vp of VIEWPORTS) {
    const erros = [];
    const {contexto, pagina} = await preparar(navegador, vp, erros);
    await pagina.goto(url, {waitUntil: "networkidle"});
    await pagina.addStyleTag({content: "*{animation:none!important;transition:none!important}"});
    await axe(pagina, `${vp.nome} inicial`);
    comparar(vp.nome, await pagina.screenshot({fullPage: true}));
    await pagina.click('button[type="submit"]');
    await pagina.waitForSelector("#resultado table");
    await axe(pagina, `${vp.nome} com resultado`);
    comparar(`${vp.nome}-resultado`, await pagina.screenshot({fullPage: true}));
    ok(erros.length === 0, `console silencioso ${vp.nome}${erros.length ? ": " + erros.join(" | ") : ""}`);
    await contexto.close();
  }
  for (const vp of MATRIZ) {
    const erros = [];
    const {contexto, pagina} = await preparar(navegador, vp, erros);
    await pagina.goto(url, {waitUntil: "networkidle"});
    const medida = await pagina.evaluate(async () => {
      window.scrollTo(0, document.documentElement.scrollHeight);
      await new Promise((r) => setTimeout(r, 60));
      return {scrollWidth: document.documentElement.scrollWidth, largura: window.innerWidth};
    });
    ok(medida.scrollWidth <= medida.largura + 1, `matriz ${vp.nome}: sem rolagem horizontal`);
    ok(erros.length === 0, `matriz ${vp.nome}: console silencioso`);
    await contexto.close();
  }
} finally {
  await navegador.close();
  servidor.close();
}
console.log(falhas ? `gate visual: ${falhas} falha(s)` : "gate visual: tudo verde (axe, regressao visual, matriz, console)");
process.exit(falhas ? 1 : 0);
