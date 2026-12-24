import json,glob,sys
for l in sys.argv[1:]:
    E=[e for t in "abc" for e in (json.load(open(f"app-{l}-{t}.json"))["erg"] if glob.glob(f"app-{l}-{t}.json") else [])]
    json.dump(E,open(f"A-app-{l}.json","w"),ensure_ascii=False); n=sorted(e["nachSprechen"] for e in E); g=sorted(e["ms"] for e in E); print(l,len(E),"après la fin de la voix : médiane",n[len(n)//2],"max",n[-1],"; total médiane",g[len(g)//2])
