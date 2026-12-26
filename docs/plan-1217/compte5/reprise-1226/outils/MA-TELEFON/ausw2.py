import json,glob,collections,sys
for b in sys.argv[1:]:
  c=collections.defaultdict(collections.OrderedDict); err=set(); n=0
  for f in sorted(glob.glob(f"tour/{b}/liste-*.json")):
    d=json.load(open(f)); err|=set(d["fehler"])
    for e in d["erg"]:
      n+=1
      if e.get("ueber"): c["UEBER"].setdefault(str(e["ueber"]),[]).append(e["name"])
      for k in ("roh","raus","cut","klein","schrift"):
        for x in e.get(k,[]): c[k].setdefault(x,[]).append(e["name"])
  print("=====",b,n,"Fehler",err)
  for k,v in c.items():
    print("--",k,len(v))
    for x,l in list(v.items())[:45]: print("  ",x[:105],"|",len(l),l[0])
