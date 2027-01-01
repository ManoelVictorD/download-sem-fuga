import {test} from "node:test"; import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const app = readFileSync("src/app.js", "utf8");
const html = readFileSync("index.html", "utf8");
test("estados carregando, vazio e erro", () => {
  assert.match(app, /Carregando a análise/);
  assert.match(app, /aria-busy/);
  assert.match(app, /Erro ao analisar\. Confira os campos e tente de novo/);
  assert.match(html, /A análise aparece aqui/);
});
