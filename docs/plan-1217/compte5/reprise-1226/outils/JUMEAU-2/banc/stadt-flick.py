import glob,shutil,os
B='/tmp/claude-0/s/419036702540/scratchpad/seite-w/docs/plan-1217/planspiel-direkt-1223/seite/'
q=[f for f in glob.glob('/home/user/josan-app/public/planspiel-fassung/direkt-*.js')][0]
s=open(q).read(); d=open(B+'teile/d1-fenster.js').read()
i=d.index('/* JUMEAU-2 25.12'); j=d.index('function bahnhoefe() {')
def t(s,a,b): assert s.count(a)==1,(a[:50],s.count(a)); return s.replace(a,b)
s=t(s,'function bahnhoefe() {',d[i:j]+'function bahnhoefe() {')
s=t(s,'Die ganze Woche hat ${std(RE.sh.wo.stunden)}</p>`);','Die ganze Woche hat ${std(RE.sh.wo.stunden)}</p>${verlorenBild()}`);')
a=open(B+'achse.js').read(); k=a.index('const vl ='); n=a.index("${tr.length ? `<p>${tr.length === 1",k)
s=t(s,"return `${tr.length ? `<p>${tr.length === 1",a[k:n]+"${tr.length ? `<p>${tr.length === 1")
open('/home/user/josan-app/dist-karte/planspiel-fassung/'+os.path.basename(q),'w').write(s); print('ok')
