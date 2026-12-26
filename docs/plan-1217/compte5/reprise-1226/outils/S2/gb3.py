import json,re
S="/tmp/claude-0/s/642908017482/scratchpad/ex/"
L=lambda f:{(d:=json.loads(l))["id"]:d for l in open(S+f)}
a,b=L("geldS.jsonl"),L("geldT.jsonl")
g=lambda t:sorted(set(re.findall(r"-?[\d.]+,\d\d €",t.split("☆",1)[-1])))
n=0
for i,d in b.items():
    x=a.get(i,{}).get("t","");t=d.get("t","")
    if g(x)!=g(t) : print("≠",i,d["drole"],d["satz"],"\n   ALT",g(x),"\n   NEU",g(t),"\n   ",t.split("☆",1)[-1][:420])
    if d.get("fehlt"): n+=1; print("FEHLT",i,d["drole"],d["satz"],d["fehlt"],"|",t.split("☆",1)[-1][:300])
print(n)
for i,d in b.items():
    if re.search("Löhne|Lohn",d["satz"]) : print(i,d["drole"],d["satz"],"→",d["t"].split("☆",1)[-1][:360])
