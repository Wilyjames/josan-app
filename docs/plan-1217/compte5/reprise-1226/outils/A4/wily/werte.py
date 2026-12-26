import re,sys,collections
P="alba arvid bruno cleo dario elif enno ida joris linus max oda piet sverre tilda smilla levin mira oskar".split()
O={"hanau":"hanau","testdorf":"testdorf","probeheim":"probeheim","übungstal":"übungstal","musterstadt":"musterstadt","modellingen":"modellingen","beispielhausen":"beispielhausen","lindenau":"lindenau"}
H=["haus muster","pension probe","wohnung modell","haus übungsblick"]
c=collections.Counter()
for l in open(sys.argv[1]):
    f=l.rstrip("\n").split("\t")
    if len(f)<6 or f[0]!="1": continue
    s,z=f[4].lower(),f[5].lower()
    if not z or z.startswith("⇢") : continue
    m=[p for p in P if re.search(r"\b"+p,s) and p not in z and not(p=="max" and "maxi" in s)]
    m+=[o for o in O if o in s and o not in z]+[h for h in H if h in s and h not in z]
    for a,b in re.findall(r"\b(bus|kombi|kasten\w*|kleinwagen)\s+(\d+)",s):
        if not re.search(r"\b"+b+r"\b",z): m.append(a+" "+b)
    for u in re.findall(r"\b(\d{1,2})[ :.](\d\d)\b(?!\.)",s):
        if not re.search(u[0].zfill(2)+":"+u[1],z) : m.append("zeit "+":".join(u))
    for n in re.findall(r"\b(?:a|p|n)-\d+",s):
        if n not in z: m.append(n)
    if re.search(r"\b(morgen|übermorgen|montag|dienstag|mittwoch|donnerstag|freitag|mo|di|mi|do|fr)\b",s) and not re.search(r"\d\d\.\d\d|montag|dienstag|mittwoch|donnerstag|freitag|morgen|heute|woche",z): m.append("TAG")
    if m: c[f[2]]+=1; print(f[2],"|",",".join(m),"|",f[4],"=>",f[5])
print(sum(c.values()),c.most_common(60),file=sys.stderr)
