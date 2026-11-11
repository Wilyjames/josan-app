# usage : python3 -I g7up.py  — applique des retouches directes à l'état (têtes, notes), puis appeler g7.py
import json,os,sys
D=os.path.dirname(os.path.abspath(__file__)); sp=D+'/groupe-7-state.json'; S=json.load(open(sp))
exec(open(sys.argv[1]).read())
json.dump(S,open(sp,'w'),ensure_ascii=False)
