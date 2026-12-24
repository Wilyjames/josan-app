import re
B='/tmp/claude-0/s/431028195639/scratchpad/sinn/bau-jetzt/'
def ers(f,a,b,n=1):
    p=B+f; t=open(p,encoding='utf-8').read(); c=t.count(a)
    assert c==n,(f,a[:70],c)
    open(p,'w',encoding='utf-8').write(t.replace(a,b))
# 1 eigener Klassenname (die Vorschau hat ihr eigenes .vz)
t=open(B+'teile/b5-jetzt.js',encoding='utf-8').read(); print('vz in b5', len(re.findall(r'\bvz\b',t))); t=re.sub(r'\bvz\b','vzl',t); open(B+'teile/b5-jetzt.js','w',encoding='utf-8').write(t)
t=open(B+'stil-w0-klar.css',encoding='utf-8').read(); t=re.sub(r'\.vz\b','.vzl',t); open(B+'stil-w0-klar.css','w',encoding='utf-8').write(t)
# 2 Zahlen oben: Verlauf und Vorschau kommen aus ihren eigenen Rechnern, die Simulation nennt Vorschlag, Stunden von Stunden, Zusage
ers('teile/b2-werte.js',"  else if (lv >= 0) m = [['Bestätigt', zugesagt(lv)","  else if (lv >= 0 && typeof VERLAUFK !== 'undefined') m = VERLAUFK.kopf().werte;\n  else if (lv >= 0) m = [['Bestätigt', zugesagt(lv)")
ers('teile/b2-werte.js',"  else if (S.modus === 3) { const h","  else if (S.modus === 3 && typeof VORAUSK !== 'undefined') m = VORAUSK.kopf().werte;\n  else if (S.modus === 3) { const h")
ers('teile/b2-werte.js',"""o && o.std == null ? [['Weg', ABC(l.indexOf(o)), C.lila], ['Stunden', 'keine betroffen', C.ink]] : o ? [['Weg', ABC(l.indexOf(o)), C.lila], ['Gerettet', std(o.std), o.std ? C.mint : C.rot], ['Davon sicher', std(o.si), C.ink]] : [['Weg', 'keiner', C.gelb]]);""","""o && o.std == null ? [['Vorschlag', ABC(l.indexOf(o)), C.lila], ['Stunden', 'keine betroffen', C.ink]] : o ? [['Vorschlag', ABC(l.indexOf(o)), C.lila], ['Gerettet', stdZ(o.std, r), o.std ? C.mint : C.rot, stdV(r)], ['Schon zugesagt', std(o.si), o.si ? C.mint : C.ink]] : [['Vorschlag', 'keiner', C.gelb]]);""")
print('ok')
