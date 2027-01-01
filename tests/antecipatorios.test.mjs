import {test} from "node:test"; import assert from "node:assert/strict";
import {analisar, limparNome} from "../src/core.js";
// Metamorfico: acrescentar travessia a um nome limpo nunca melhora o nivel.
test("metamorfico: travessia nunca melhora o nivel", () => {
  const ordem = {ok: 0, "atenção": 1, risco: 2};
  for (const nome of ["relatorio.pdf", "foto.png", "dados.csv"]) {
    const limpo = analisar({nome, pasta: "downloads"}).nível;
    const hostil = analisar({nome: "../" + nome, pasta: "downloads"}).nível;
    assert.ok(ordem[hostil] >= ordem[limpo]);
    assert.equal(hostil, "risco");
  }
});
// Golden: caminho final do caso do painel congelado.
test("golden: caso CVE do painel", () => {
  const r = analisar({nome: "../../documentos/relatorio.pdf", pasta: "downloads"});
  assert.equal(r.nível, "risco");
  assert.equal(r.itens[1].valor, "relatorio.pdf");
  assert.equal(r.itens[2].valor, "downloads/relatorio.pdf");
});
// Combinatorial: separadores e prefixos hostis em todas as combinacoes.
test("combinatorial: prefixos hostis sempre risco", () => {
  for (const prefixo of ["../", "..\\", "/", "C:\\", "a/../../"]) {
    assert.equal(analisar({nome: prefixo + "segredo.txt", pasta: "downloads"}).nível, "risco", prefixo);
    assert.ok(!limparNome(prefixo + "segredo.txt").includes("/"));
  }
});
