import json,sys,glob,re
S="/tmp/claude-0/s/241824184706/scratchpad/"
for f in sorted(glob.glob(S+"inv-vor-*.json")):
  n=f.replace("inv-vor","inv-neu")
  try: A,B=json.load(open(f)),json.load(open(n))
  except Exception as e: print("—",n,e); continue
  br=re.search(r"-(\d+)-",f)[1]
  for r in A:
    for g in A[r]:
      a,b=A[r][g],(B.get(r) or {}).get(g)
      if a is None: continue
      if b is None: print(br,r,g,"FEHLT ganz"); continue
      o=[]
      for k in ("titel","knoepfe","felder"):
        w=[f"{t}×{c}→{b[k].get(t,0)}" for t,c in a[k].items() if b[k].get(t,0)<c]
        if w: o.append(k+": "+" | ".join(w[:14]))
      if b["raus"]: o.append("hors écran: "+", ".join(b["raus"][:6])+(" (avant aussi)" if a["raus"] else ""))
      if b["breit"]>1: o.append(f"page trop large {b['breit']} (avant {a['breit']})")
      nb=[x for x in b["boxen"] if x.split(" ")[0] not in [y.split(" ")[0] for y in a["boxen"]]]
      if nb: o.append("boîtes neuves: "+", ".join(nb[:4]))
      if o or abs(a["hoehe"]-b["hoehe"])>400: print(f"{br} {r} · {g} · {a['hoehe']}→{b['hoehe']}\n    "+"\n    ".join(o))
