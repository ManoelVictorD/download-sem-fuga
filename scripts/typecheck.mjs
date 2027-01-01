// Typecheck sem dependencia: sintaxe de todo JS/MJS versionado via
// node --check e contrato de exports do nucleo conferido por import.
import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { join } from "node:path";
const arquivos = [];
for (const dir of ["src", "bin", "scripts", "tests"]) {
  for (const nome of readdirSync(dir)) {
    if (/\.(js|mjs)$/.test(nome)) arquivos.push(join(dir, nome));
  }
}
for (const arquivo of arquivos) execFileSync(process.execPath, ["--check", arquivo]);
const core = await import("../src/core.js");
for (const nome of ["analisar", "limparNome", "CONFIG"]) {
  if (!(nome in core)) throw new Error(`export ausente no nucleo: ${nome}`);
}
console.log(`typecheck ok: ${arquivos.length} arquivos, exports do nucleo presentes`);
