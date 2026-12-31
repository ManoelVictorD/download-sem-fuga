import {test} from "node:test"; import assert from "node:assert/strict";

import {analisar,limparNome} from "../src/core.js";
test("travessia e risco",()=>assert.equal(analisar({nome:"../../etc/passwd",pasta:"downloads"}).nível,"risco"));
test("nome limpo ok",()=>assert.equal(analisar({nome:"relatorio.pdf",pasta:"downloads"}).nível,"ok"));
test("limpeza tira caminho",()=>assert.equal(limparNome("a/b/c.txt"),"c.txt"));
test("barra invertida detectada",()=>assert.equal(analisar({nome:"..\\segredo.txt"}).nível,"risco"));
test("vazio vira nome seguro",()=>assert.equal(limparNome(""),"arquivo-sem-nome"));
test("caminho final dentro da pasta",()=>assert.match(analisar({nome:"../x.pdf",pasta:"downloads"}).itens[2].valor,/^downloads\//));
