import glob,sys
S='/tmp/claude-0/s/419036702540/scratchpad/'; D=S+'seite-w/docs/plan-1217/planspiel-direkt-1223/seite/'; Z=sys.argv[1]+'/planspiel-fassung/'
j=[f for f in glob.glob(Z+'direkt-*.js')]; assert len(j)==1,j
t=open(j[0],encoding='utf-8').read(); a="leute();$('laden').remove();"; assert t.count(a)==1
if "const TEAMS=" in t or "const TEAMS =" in t:
  i=t.index("const TEAMS ="); i=t.rindex("/* ---------- Team in der Stadt",0,i) if "/* ---------- Team in der Stadt" in t[:i] else i; m="window.BRIEFE = BRIEFE;" if "window.BRIEFE = BRIEFE;" in t else "window.TEAMS = TEAMS;"; e=t.index(m,i)+len(m); t=t[:i]+t[e:]
t=t.replace(a,open(D+"team-stadt.js",encoding="utf-8").read()+"\n"+open(D+"team-brief.js",encoding="utf-8").read()+"\n"+a); A="(KL[p.art] === 'blatt' && NE)"; t=t.replace(A,"(KL[p.art] === 'blatt' && NE && !/^team:/.test(p.id))"); open(j[0],"w",encoding="utf-8").write(t)
n=open(D+'stil-zz9-zz-team-stadt.css',encoding='utf-8').read()
for c in glob.glob(Z+'ps-*.css'):
  u=open(c,encoding='utf-8').read(); m='/*TEAMCSS*/'; u=u.split(m)[0]; open(c,'w',encoding='utf-8').write(u+m+n)
print('dazu')
