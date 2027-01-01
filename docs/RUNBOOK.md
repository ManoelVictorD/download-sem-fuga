# Runbook de operação: Download sem Fuga

Guarda local sem servidor: a operação é publicar a vitrine, manter a
CLI honesta e garantir que nome hostil nunca vire caminho fora da
pasta de destino.

## Subida
`npm run build` monta `dist/` e o workflow de Pages publica. Antes:
`npm test`, `npm run lint`, `npm run fuzz` e `npm run gate-visual`.
CLI de conferência rápida: `node bin/cli.mjs` com um nome de travessia
como `../../documentos/relatorio.pdf` tem de devolver fuga bloqueada e
caminho final dentro da pasta. Se a CLI aceitar o nome bruto, não
suba: é o produto inteiro que falhou.

## Saúde e sinais
Uptime horário confere a página e o security.txt. Frescor da fonte em
`data/fonte.json` reprova ao vencer, porque o caso CVE-2026-160119 tem
data e recorte. Sinal de regressão: nome com barra invertida, unidade
do Windows ou ponto inicial passando sem ajuste; a suíte de
travessia em `tests/` cobre essas famílias e qualquer família nova
entra como teste antes da correção.

## Diagnóstico
Download escapando na prática: reproduza o nome exato no simulador,
confira `limparNome` e `analisar` em `src/core.js` e veja se quem
chama gravou pelo caminho final conferido ou pelo nome bruto, que é o
erro de integração clássico. Página quebrada: gate visual aponta
viewport, axe e console; não corrija no escuro. Link morto na vitrine
reprova em `scripts/check-links.py`.

## Rollback
Versão ruim no ar: reverta o commit na main e o Pages republica a
árvore anterior; confira o título servido e um caso de fuga no
simulador depois da reversão. Se a regressão afrouxou a validação,
trate como incidente de segurança: reverta primeiro, investigue
depois, e registre a família de nome que escapou como teste novo.

## Escalação
Relato privado do GitHub para bypass da guarda, com o nome de arquivo
que escapou e a pasta de destino usada. Mantenedor responde com
correção e teste da família nova; issue de uptime cobre queda da
vitrine. Nenhum dado de usuário é coletado, então diagnóstico é sempre
reprodução local com o nome relatado.
