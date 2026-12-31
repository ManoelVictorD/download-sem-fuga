# Arsenal aplicado em download-sem-fuga

Cadeia referência, decisão e evidência (A105 e reforço do Manoel em 31/12/2026 10:14). Arsenal é para aplicar, não para colecionar.

## n8n-io/n8n (arsenal, Automação)
- Decisão sustentada: automação com guarda na borda, não confiança no fluxo.
- Evidência no produto: bin/cli.mjs sai com código 2 quando detecta fuga.

## hashicorp/vault (arsenal, Cybersecurity)
- Decisão sustentada: segredo e caminho sensível fora do alcance do agente.
- Evidência no produto: caminho final sempre dentro da pasta de destino, provado em teste.

## imputnet/helium (A108, 31/12)
- Decisão sustentada: navegador e agente com superfície mínima.
- Evidência no produto: nome bruto nunca vira caminho; só o nome limpo é gravado.
