# Metodologia

Dor e fonte: CVE-2026-160119, divulgada em 26/12/2026: nome de arquivo de página web faz agente de navegador escrever fora da pasta de downloads (nota do painel).

Regras de negócio ficam em `src/core.js`, testáveis sem navegador. A tela só coleta, mostra e exporta. Número que a fonte não pública é null ou não publicado. Validade dos dados até 30/01/2027, com gate de frescor.
