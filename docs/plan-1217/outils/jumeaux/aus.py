import json,glob,sys
for f in sorted(glob.glob(f"/tmp/claude-0/s/896468818415/scratchpad/vier/{sys.argv[1]}/r-s*.json")):
    for o in json.load(open(f)):
        z=[x for x in o["fr"] if x.get("stadt")]
        if not z: print("##",o["ort"],o["b"],"PAS DE VILLE"); continue
        z=z[-1]; print("##",o["ort"],o["b"],"Kn",z["knoepfe"],"W",z["worte"],"| doppelt",[d for d in z["doppelt"]][:8]); print("   ",z["stadt"]["kopf"][:400]); print("   ",z["stadt"]["gr"])
        for b in z["befunde"]: print("   *",b["art"],b["wer"],b["text"],b["wert"])
        for a in z["stadt"]["aus"]: print("   -",*a,sep=" | ")
