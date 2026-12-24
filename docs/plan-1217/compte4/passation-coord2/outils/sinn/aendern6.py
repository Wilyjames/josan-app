import sys
D='/tmp/claude-0/s/431028195639/scratchpad/sinn/bau-jetzt/'
def r(f): return open(D+f,encoding='utf-8').read()
def w(f,t): open(D+f,'w',encoding='utf-8').write(t)
def ers(f,a,b,n=1):
    t=r(f)
    if t.count(a)!=n: print('FEHLT',f,t.count(a),a[:110]); sys.exit(1)
    w(f,t.replace(a,b))
B='teile/b5-jetzt.js'; Z='teile/b2-werte.js'
ers(B,"""sk = cl => kn('modus:2', auto ? 'Lösung prüfen' : 'Ersatz prüfen', 'sim', cl || 'haupt')""","""sk = cl => kn('modus:2', v.stand === 'handgriff' ? 'Lösung ansehen' : auto ? 'Lösung prüfen' : 'Ersatz prüfen', 'sim', cl || 'haupt')""")
ers(Z,"""m = RE.pr.l[S.profil].z.slice(0, 3).map(([n, v, r, x]) => [n, v, r ? C.rot : C.ink, r ? r + ' rot' : S.profil === 'mi' && x && /ohne/.test(x) ? x : '']);""","""m = profilWerte(S.profil);""")
ers(Z,"""function werte() {""","""/* Die Zahlen eines Profils: zuerst seine offenen Fälle (dieselbe Liste wie rechts), dann zwei Zahlen aus seinem Haus, mit einem Wort, das man nicht erst lernen muss. */
const PWORT = { 'Geplant bis jetzt': 'Geplant seit Montag', 'Bestätigt bis jetzt': 'Zugesagt seit Montag', 'Beauftragt bis jetzt': 'Beauftragt seit Montag', 'Bilanz bis jetzt': 'Berechnet seit Montag', 'Offen: Fahrzeug, Fahrer': 'Ohne Auto oder Fahrer', 'Offen: Material': 'Ohne Material', 'Offen: Person in Regel': 'Ohne gültigen Nachweis', Fahrt: 'Ohne geklärte Fahrt', Eingewiesen: 'Ohne Einweisung', 'Noch unterwegs': 'Noch nicht fertig', 'Nicht planbar': 'Nicht einplanbar', 'LN-Rücklauf zu prüfen': 'LN zu prüfen', 'Rechnung zur Woche fehlt': 'Rechnung fehlt', 'Anfrage offen': 'Tankanfragen offen', 'Stunden ohne LV-Position': 'Stunden ohne Auftrag' };
function profilWerte(p) { const l = faelleVon(p), rot = l.filter(f => f.z === 'x').length, z = RE.pr.l[p].z.filter(q => !/^(Offen in der Liste|Aktionen im Katalog)$/.test(q[0])).slice(0, p === 'lo' ? 3 : 2).map(([n, v, r, x]) => [PWORT[n] || n, v, r ? C.rot : C.ink, r ? r + ' rot' : p === 'mi' && x && /ohne/.test(x) ? x : '']); return p === 'lo' ? z : [['Deine Fälle', UNGELESEN.has('faelle') ? NGW : l.length, UNGELESEN.has('faelle') ? C.gelb : rot ? C.rot : l.length ? C.ink : C.mint, rot ? rot + (rot === 1 ? ' dringend' : ' dringend') : l.length ? 'offen' : 'alles ruhig', 'faelle'], ...z]; }
function werte() {""")
t=r(Z).replace("rot + (rot === 1 ? ' dringend' : ' dringend')","rot + ' dringend'"); w(Z,t)
print('gut')
