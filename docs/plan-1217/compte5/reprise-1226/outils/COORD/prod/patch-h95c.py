import sys
F='/tmp/claude-0/s/982755148180/scratchpad/final/'
L=[
('echt.js',"'Dieser Entwurf zeigt, wie das Planspiel werden soll.'","'Das neue Planspiel steht seit dem 23.12.2026 in der App. Ob es gut ist, entscheidest du.'",1),
('teile/b1-kopf.js','Der Entwurf ist nicht verbunden.','Diese Seite ist nicht verbunden.',2),
('abnahme/test-13-zeit.mjs','/Der Entwurf speichert nichts/','/Das Planspiel speichert nichts/',1),
('teile/b6-live.js','<span>Der Entwurf ist nicht verbunden: Kopie vom','<span>Diese Seite ist nicht verbunden: Kopie vom',1),
('teile/b10-voraus.js','in diesem Entwurf gerechnet, mit dem Rechenkern der App','hier gerechnet, mit dem Rechenkern der App',1),
('teile/b10-voraus.js','Der Entwurf speichert nichts: Diese Zeilen','Das Planspiel speichert nichts: Diese Zeilen',1),
('teile/b10-voraus.js','Schätzung des Entwurfs, gleiche Fahrt','Schätzung des Planspiels, gleiche Fahrt',1),
('kommt.js','<p>Dieser Entwurf ist <b>nicht verbunden</b>. Er zeigt eine Kopie','<p>Diese Seite ist <b>nicht verbunden</b>. Sie zeigt eine Kopie',1),
('kommt.js','sagt die Regel jetzt an: Der Entwurf speichert nichts, diese Zeile','sagt die Regel jetzt an: Das Planspiel speichert nichts, diese Zeile',1),
('kommt.js','Das sagt die Regel jetzt. Der Entwurf speichert nichts: Die App','Das sagt die Regel jetzt. Das Planspiel speichert nichts: Die App',1),
('betrieb.js','Im Entwurf wird nichts gespeichert.','Im Planspiel wird nichts gespeichert.',1),
('einstell.js','`<dt>Im Entwurf</dt><dd><b>${esc(v[3])}','`<dt>Im Planspiel</dt><dd><b>${esc(v[3])}',1),
('einstell.js','davon füllt der Entwurf mit dem Standard','davon füllt das Planspiel mit dem Standard',1),
('einstell.js','Der Entwurf setzt deshalb den Standard ein.','Das Planspiel setzt deshalb den Standard ein.',1),
('einstell.js','lässt sich zurücknehmen. Im Entwurf wird nichts gespeichert.','lässt sich zurücknehmen. Im Planspiel wird nichts gespeichert.',1),
('einstell.js','<dt>Im Entwurf</dt><dd>Die Uhr des Entwurfs steht: Er ist nicht verbunden','<dt>Im Planspiel</dt><dd>Die Uhr des Planspiels steht: Es ist nicht verbunden',1),
('einstell.js','Es gilt wieder der Entwurf: die Werte der App, was leer ist mit dem Standard.','Es gelten wieder die Werte der App, was leer ist mit dem Standard.',1),
('einstell.js','was sich ändert. Im Entwurf wird nichts in die App geschrieben.','was sich ändert. Im Planspiel wird nichts in die App geschrieben.',1),
('einstell.js','toast(`Im Entwurf übernommen. ${ENTW}`','toast(`Im Planspiel übernommen. ${ENTW}`',1),
('legende-mehr.js',"'Im Entwurf geändert, um die Wirkung zu sehen.'","'Im Planspiel geändert, um die Wirkung zu sehen.'",1),
('teile/c4-fenster.js',"'In diesem Entwurf wird nichts gespeichert.'","'Im Planspiel wird nichts gespeichert.'",1),
('teile/d1-fenster.js','In diesem Entwurf wird nichts gespeichert.','Im Planspiel wird nichts gespeichert.',1),
('teile/d3-act.js',"return toast('Das Menü gehört zur App. Dieser Entwurf zeigt nur das Planspiel.');","return toast('Das Menü gehört zur App. Hier siehst du nur das Planspiel.', $('zurApp') ? ['zurApp', 'Zur App'] : null); case 'zurApp': { const a = $('zurApp'); if (a) a.click(); return; }",1),
('teile/d3-act.js',"toast('Im Entwurf übernommen. ' + ENTW","toast('Im Planspiel übernommen. ' + ENTW",1),
('bauen.py','Dieser Browser ist zu alt für den Entwurf. Bitte öffne die Datei in einem','Dieser Browser ist zu alt für das Planspiel. Bitte öffne es in einem',1),
('abnahme/test-08.mjs','/In diesem Entwurf wird nichts gespeichert','/Im Planspiel wird nichts gespeichert',1),
('abnahme/test-10-einst.mjs',"await T.hat('#tafelR', 'Im Entwurf')","await T.hat('#tafelR', 'Im Planspiel')",1),
('abnahme/test-10-einst.mjs',"await T.hat('#toast', 'Im Entwurf übernommen')","await T.hat('#toast', 'Im Planspiel übernommen')",1),
]
T={}
for f,a,n,c in L:
    t=T.get(f) or open(F+f,encoding='utf-8').read()
    if t.count(a)!=c: sys.exit(f'{f}: {t.count(a)}-mal statt {c}: {a[:80]}')
    T[f]=t.replace(a,n)
for f,t in T.items(): open(F+f,'w',encoding='utf-8').write(t)
print('ok',len(L),'Stellen in',len(T),'Dateien')
