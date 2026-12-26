import json,sys,re
S="/tmp/claude-0/s/642908017482/scratchpad/ex/"
for l in open(S+sys.argv[1]+".jsonl"):
    x=json.loads(l); s=x["satz"] if isinstance(x["satz"],str) else x["satz"][-1]; t=(x.get("t") or "").replace("\n"," "); t=t[t.index(s)+len(s):] if s in t else t
    t=re.sub(r"☆|W Wily \d\d:\d\d|Verstanden (?:Zeit|Person|Baustelle|Fahrzeug|Projekt) ?: \S+(?: \S+)?","",t); print(x["id"][4:],"" if x.get("pfad")=="/assistent" else "!!"+str(x.get("pfad")),s[:60],"=>",re.sub(r"\s+"," ",t).strip()[:int(sys.argv[2])])
