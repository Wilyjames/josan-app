import sys,re
p=sys.argv[1]; s=open(p).read()
if "routeWebSocket" in s: print("déjà"); sys.exit()
G='  await ctx.routeWebSocket((u) => !/^wss?:\\/\\/(127\\.0\\.0\\.1|localhost)([:\\/]|$)/.test(String(u)), (ws) => { console.error("WS hors 127 refusé : " + new URL(String(ws.url())).host); ws.close(); }); // garde réseau (alerte A …mr93)\n'
lines=s.split("\n"); out=[]; done=0
for i,l in enumerate(lines):
    out.append(l)
    if done: continue
    if "const ctx = await browser.newContext(" in l:
        j=i
        while not lines[j].rstrip().endswith(");"): j+=1
        k=j
        done=k+1
for_ins=done
ind=re.match(r"\s*",lines[for_ins-1] if "newContext" in lines[for_ins-1] else lines[for_ins-1]).group(0)
lines.insert(for_ins, ind+G.strip()+"")
open(p,"w").write("\n".join(lines)); print("ok ligne",for_ins+1)
