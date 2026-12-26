# zl.py <journal> [filtre] : je Frage die Antwort, die Zahlen, was dem Schirm fehlt
import json,sys,re
S="/tmp/claude-0/s/123241729032/scratchpad/ex/"
for l in open(S+sys.argv[1]+".jsonl"):
    d=json.loads(l)
    if len(sys.argv)>2 and not re.search(sys.argv[2],d["id"]): continue
    t=re.sub(r"^.*?Wily\s+(?:\d\d:\d\d)?","",d.get("t",""));t=re.split(r"War das hilfreich",t)[0]
    print(f"{d['id']} · {d['satz']}\n   → {t[:330]}\n   {d.get('pfad') or ('OHNE SCHIRM' if d.get('ohneSchirm') else '')} FEHLT {d.get('zahlFehlt')} {d.get('fehler','')}")
