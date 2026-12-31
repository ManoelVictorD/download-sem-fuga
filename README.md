# Download sem fuga

Guarda de download para agentes de navegador: valida o nome do arquivo, bloqueia fuga da pasta de destino e devolve o caminho final seguro.

![CI](https://github.com/ManoelVictorD/download-sem-fuga/actions/workflows/ci.yml/badge.svg)

## Dor que resolve

CVE-2026-160119, divulgada em 26/12/2026: nome de arquivo de página web faz agente de navegador escrever fora da pasta de downloads (nota do painel).

## Como usar

Abra a demonstração em https://manoelvictord.github.io/download-sem-fuga/ ou rode localmente:

```bash
npm test
npm run build
```

Tipo do programa diário: Automação/IA. Tudo roda localmente, sem conta e sem enviar dado pessoal para servidor. Ferramenta educativa: não substitui orientação profissional da área.

## Fonte, recorte e frescor

Fatos, fonte e data em `data/fonte.json`, atualizado em 31/12/2026 e válido até 30/01/2027. O script `npm run check:frescor` reprova depois do vencimento. O que a fonte não pública aparece como não publicado ou null, nunca como zero inventado.

## Segurança

Veja `SECURITY.md` e `THREAT-MODEL.md`. Canário de detecção A49 plantado neste repositório: https://canarytokens.com/tags/static/about/fb4gr3balbivscthhsvwtg5f6/index.html (não acesse; é tripwire de detecção de cópia indevida).

## Licença

MIT.
