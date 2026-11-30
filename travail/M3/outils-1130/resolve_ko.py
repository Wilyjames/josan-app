# train55 : coexistence des couches App.jsx AUDITA1 → F2FLOTTE → KRANKOFFEN (ours = train54, theirs = m9/krankoffen-couche)
import re,sys
R=sys.argv[1].rstrip("/")+"/"
pat=re.compile(r"<<<<<<< HEAD\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n",re.S)
def resolve(path,fns):
    t=open(R+path,encoding="utf8").read()
    bl=pat.findall(t); assert len(bl)==len(fns),(path,len(bl))
    it=iter(fns)
    t=pat.sub(lambda m: next(it)(m.group(1),m.group(2)),t)
    assert "<<<<<<<" not in t and ">>>>>>>" not in t; open(R+path,"w",encoding="utf8").write(t); print(path,"ok",len(fns))
def sub(s,a,b,n=None):
    c=s.count(a); assert c>=1 and (n is None or c==n),(a[:80],c); return s.replace(a,b)
KOS=" M9 (30.11) : KRANKOFFEN (KRANKOFFEN-APP-PATCH.md, extrait, l.404 et l.10845 : l'import en fin de l'import existant de luSchalter.js, la marque « Krankmeldung offen » dans la cellule du plan, C21) — après F2FLOTTE (lignes disjointes ; 22520 lignes gardées)."
def theirs_line(th,key):
    l=[x for x in th.split("\n") if key in x]; assert len(l)==1,(key,l); return l[0]
P="src/modules/tagesbericht/__tests__/_patchStand.js"
resolve(P,[
 lambda o,th: o.rstrip("\n")+"\n//"+KOS+"\n",
 lambda o,th: o.rstrip("\n")+"\n"+theirs_line(th,'wer: "KRANKOFFEN"')+"\n",
 lambda o,th: o.rstrip("\n")+"\n"+theirs_line(th,'KRANKOFFEN: { app:')+"\n",
 lambda o,th: sub(o,"AUDITA1 puis F2FLOTTE","AUDITA1, F2FLOTTE puis KRANKOFFEN"),
 lambda o,th: sub(o,"+ AUDITA1 + F2FLOTTE","+ AUDITA1 + F2FLOTTE + KRANKOFFEN"),
 lambda o,th: sub(sub(o,"AUDITA1 puis F2FLOTTE","AUDITA1, F2FLOTTE puis KRANKOFFEN"),"F2FLOTTE: B.F2FLOTTE,","F2FLOTTE: B.F2FLOTTE, KRANKOFFEN: B.KRANKOFFEN,"),
])
resolve("src/modules/tagesbericht/__tests__/app-kopplung.test.js",[
 lambda o,th: sub(sub(sub(o,"d.audita1, d.f2flotte || []]","d.audita1, d.f2flotte || [], d.krankoffen]",1),"...(d.f2flotte || [])]","...(d.f2flotte || []), ...d.krankoffen]",1),"+ AUDITA1 + F2FLOTTE","+ AUDITA1 + F2FLOTTE + KRANKOFFEN"),
])
F2M='.map((z, i) => { const b = (app.f2flotte || []).find((x) => x.n === i + 1); return b && z === b.vorher ? b.nachher : z; })'
KOM='.map((z, i) => { const b = app.krankoffen.find((x) => x.n === i + 1); return b && z === b.vorher ? b.nachher : z; })'
resolve("src/modules/tagesbericht/__tests__/erfassungs-stand.test.jsx",[
 lambda o,th: sub(sub(sub(o,F2M,F2M+KOM,1),"+ AUDITA1 + F2FLOTTE\"","+ AUDITA1 + F2FLOTTE + KRANKOFFEN\""),"expect(em.audita1).toEqual([]);","expect(em.audita1).toEqual([]); expect(em.krankoffen).toEqual([]);",1),
])
def tb0(o,th):
    ko=re.search(r"const KO = .*?(?= const posen = |$)",theirs_line(th,"const KO =")).group(0)
    return o.rstrip("\n")+" "+ko+"\n"
def tb1(o,th):
    o=sub(o,"expect(posen(","expect(posen(posen(",1)
    o=sub(o,"F2F(app.basisZeilen)).join","F2F(app.basisZeilen)), KO(app.basisZeilen)).join",1)
    return sub(o,"+ AUDITA1 + F2FLOTTE\"","+ AUDITA1 + F2FLOTTE + KRANKOFFEN\"")
resolve("src/modules/todo/__tests__/tb-ersatz-bericht-tag.test.jsx",[tb0,tb1])
