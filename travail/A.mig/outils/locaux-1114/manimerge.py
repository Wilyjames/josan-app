# usage: manimerge.py ours.json base.json theirs.json > out  — ajoute à ours ce que theirs ajoute par rapport à base
import json,sys
o,b,t=[json.load(open(p)) for p in sys.argv[1:4]]
def merge(o,b,t,path=""):
    for k,v in t.items():
        if k not in b:
            if k in o and o[k]!=v:
                if isinstance(v,list) and isinstance(o[k],list): o[k]=sorted(set(o[k])|set(v)); continue
                sys.stderr.write(f"CONFLIT {path}/{k}\n")
            o[k]=v
        elif v!=b[k]:
            if isinstance(v,dict) and isinstance(o.get(k),dict): merge(o[k],b[k],v,path+"/"+k)
            elif isinstance(v,str) and isinstance(b[k],str) and v.startswith(b[k]) and isinstance(o.get(k),str):
                add=v[len(b[k]):]
                if add not in o[k]: o[k]=o[k]+add
            elif isinstance(v,list) and isinstance(o.get(k),list):
                o[k]=o[k]+[x for x in v if x not in b[k] and x not in o[k]]
            else: sys.stderr.write(f"CHANGE non fusionnée {path}/{k}\n")
    for k in b:
        if k not in t: sys.stderr.write(f"RETRAIT ignoré {path}/{k}\n")
merge(o,b,t)
json.dump(o,sys.stdout,ensure_ascii=False,indent=2); sys.stdout.write("\n")
