// Mutacao dirigida do nucleo: cada mutante quebra uma regra da guarda
// e a suite de conferencias precisa matar o mutante. Score abaixo do
// break reprova; mutante sobrevivente vira teste novo.
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
const thresholds = { break: 80 };
const fonte = readFileSync("src/core.js", "utf8");
const mutacoes = [
  ["nivel de fuga vira ok", 'fuga?"risco"', 'fuga?"ok"'],
  ["limpeza nao tira caminho", 'n.split("/").pop()', "n"],
  ["caminho absoluto aceito", 'bruto.startsWith("/")', "false"],
  ["nome sem teto de tamanho", "n.slice(0,180)", "n"],
  ["ponto inicial mantido", "replace(/^\\.", "replace(/^x\\."],
];
function conferir(mod) {
  const falhas = [];
  if (mod.analisar({nome: "../../etc/passwd", pasta: "downloads"}).nível !== "risco") falhas.push("travessia");
  if (mod.analisar({nome: "/etc/passwd", pasta: "downloads"}).nível !== "risco") falhas.push("absoluto");
  if (mod.limparNome("a/b/c.txt") !== "c.txt") falhas.push("limpeza");
  if (mod.limparNome("x".repeat(300)).length > 180) falhas.push("teto");
  if (mod.limparNome("...oculto.txt").startsWith(".")) falhas.push("ponto");
  if (mod.analisar({nome: "relatorio.pdf", pasta: "downloads"}).nível !== "ok") falhas.push("limpo");
  return falhas;
}
const dir = mkdtempSync(join(tmpdir(), "mutacao-download-"));
let mortos = 0;
for (const [indice, [nome, de, para]] of mutacoes.entries()) {
  if (!fonte.includes(de)) { console.log(`mutante nao aplicavel: ${nome}`); continue; }
  const caminho = join(dir, `mutante-${indice}.mjs`);
  writeFileSync(caminho, fonte.replace(de, para));
  const mod = await import(pathToFileURL(caminho).href);
  const falhas = conferir(mod);
  if (falhas.length) { mortos += 1; console.log(`mutante morto: ${nome} (${falhas.join(", ")})`); }
  else console.log(`mutante SOBREVIVEU: ${nome}`);
}
const total = mutacoes.length;
const score = Math.round((mortos / total) * 100);
console.log(`mutacao dirigida: ${mortos}/${total} mutantes mortos, score ${score}, break ${thresholds.break}`);
process.exit(score >= thresholds.break ? 0 : 1);
