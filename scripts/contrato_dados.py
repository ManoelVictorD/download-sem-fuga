"""Contrato de dados da fonte: forma, datas e recorte de data/fonte.json.

Equivalente executavel e sem dependencia nova de um contrato de dados:
cada expectativa reprova alto no CI. Campo obrigatorio ausente, data
fora do ISO, validade vencida ou recorte vazio reprovam.
"""
import json
import pathlib
import sys
from datetime import date

RAIZ = pathlib.Path(__file__).resolve().parent.parent

def validar():
    problemas = []
    fonte = json.loads((RAIZ / "data/fonte.json").read_text(encoding="utf-8"))
    for campo in ("projeto", "tipo", "dor", "atualizado_em", "valido_ate", "recorte"):
        if not fonte.get(campo):
            problemas.append(f"fonte.json sem campo obrigatorio: {campo}")
    if fonte.get("projeto") != "download-sem-fuga":
        problemas.append("fonte.json projeto divergente")
    try:
        atualizado = date.fromisoformat(fonte["atualizado_em"])
        valido = date.fromisoformat(fonte["valido_ate"])
        if not (1 <= (valido - atualizado).days <= 90):
            problemas.append("validade do dado fora de 1 a 90 dias")
        if valido < date.today():
            problemas.append(f"dado vencido em {valido}")
    except (KeyError, ValueError):
        problemas.append("datas da fonte fora do ISO")
    return problemas

def main():
    problemas = validar()
    if problemas:
        print("contrato de dados REPROVADO: " + "; ".join(problemas))
        return 1
    print("contrato de dados OK: forma, datas e recorte de data/fonte.json")
    return 0

if __name__ == "__main__":
    sys.exit(main())
