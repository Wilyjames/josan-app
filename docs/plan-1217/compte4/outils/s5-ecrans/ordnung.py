import json,sys
for f in sys.argv[1:]:
    d=json.load(open(f)); print("==",f,d["h"]); last=None
    for y,h,a,t in d["aus"]:
        if (h>=60 and a and a!=last) or t: print(f"{y:6} {h:6}  {a:42} {t}"); last=a
