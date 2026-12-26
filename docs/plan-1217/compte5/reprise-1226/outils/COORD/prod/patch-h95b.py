import re,sys
F='/tmp/claude-0/s/982755148180/scratchpad/final/'
def patch(f,l):
    t=open(F+f,encoding='utf-8').read()
    for a,n in l:
        c=t.count(a)
        if c!=1: sys.exit(f'{f}: {c}-mal gefunden: {a[:90]}')
        t=t.replace(a,n)
    open(F+f,'w',encoding='utf-8').write(t); print('ok',f,len(l))
# 1 · Telefon und Tablet: Die Tafel lässt sich im Vollbild mit dem Finger schieben ; die kurze Meldung bleibt im Bild
patch('stil-voll.css',[("@keyframes tafelHoch{from{opacity:0;transform:translateY(24px)}}",
"""/* Die Tafel lässt sich auch im Vollbild mit dem Finger schieben (sonst sind die Dinge und Handgriffe unten nicht zu erreichen) ; die kurze Meldung bleibt im Bild, auch wenn die Seite geschoben ist */
@media(max-width:950px){#rahmen.voll.tafel #seite{overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}#rahmen:not(.voll) #toast{position:fixed}}
@keyframes tafelHoch{from{opacity:0;transform:translateY(24px)}}""")])
# 2 · Wiedergabe: Was nicht gelesen ist, ist auch dort keine 0. Nur Bahnhof 3 wird aus den Einträgen gezählt.
patch('teile/a3-karte.js',[("ng = S.live || S.modus === 1 ? 0 : ungelesen(nr - 1);","ng = nr === 3 && (S.live || S.modus === 1) ? 0 : ungelesen(nr - 1);")])
# 3 · Kopfzahlen: „läuft …“ bis die Woche gerechnet ist (vorher stand kurz eine andere Zahl da) ; ein fehlender Wert ist keine 0
patch('teile/b2-werte.js',[
 ("['Verloren', std((HALT.s[S.szen][1][S.sz] || [])[2]).replace('nicht gelesen', '0 Std.'), C.rot]","(v => ['Verloren', v == null ? 'nicht gerechnet' : std(v), v == null ? C.soft : v ? C.rot : C.mint])((HALT.s[S.szen][1][S.sz] || [])[2])"),
 ("m = [['Bestätigt', komma(g3erl[2]), C.mint, '/ ' + komma(RE.sh.wo.stunden) + ' Std.']","m = [['Bestätigt', /* je Person, wie der Kopf des Wochenplans, sobald die Daten es sagen */ RE.sh.wo.bestaetigt === undefined ? komma(g3erl[2]) : RE.sh.wo.bestaetigt === null ? 'nicht gelesen' : komma(RE.sh.wo.bestaetigt), C.mint, '/ ' + komma(RE.sh.wo.stunden) + ' Std.']"),
 (": w0.lage.v.off) : RE.m.geht.g.st.offen)(R.basis({ art: 'woche' }))",": w0.lage.v.off) : w0 ? 'nicht gelesen' : 'läuft …')(R.basis({ art: 'woche' }))"),
])
# 4 · Stornierte Schichten zählen an keinem Bahnhof ; die Bahnhöfe eines Profils messen „bis jetzt“ ; nicht gelesen ist keine 0
patch('echt.js',[
 ("RE = REST, EVT = REST.e, HAUS = {};\n","""RE = REST, EVT = REST.e, HAUS = {};
/* Eine stornierte oder ausgefallene Schicht zählt an keinem Bahnhof (wie im Wochenplan) ; sie steht weiter in der Einsatzleitung. Neuere Daten bringen sie hier gar nicht mehr mit. */
DATEN.bahn.forEach(r => r.forEach((l, i) => { r[i] = l.filter(d => !(OBJ[d].a === 'schicht' && /^(storniert|Ausfall)$/.test((OBJ[d].w[0] || [])[1]))); }));
/* Freigegeben: Hat die App die Freigaben nicht gelesen, steht das da und keine 0 */
const FREIT = (n => !n && RE.sh.b[5].j[5] ? 'nicht gelesen' : n + ' von ' + DATEN.bahn[0].reduce((a, r) => a + r.length, 0))(DATEN.bahn[5][2].length);
"""),
 ("for (const p in RE.pr.l) RE.pr.l[p].z.forEach(q => { q[0] = KURZN[q[0]] || q[0];","""/* Die Bahnhöfe eines Profils messen „Montag bis jetzt“, der Kopf der Stadt die ganze Woche: Der Name sagt es. Neuere Daten sagen es schon selbst. */
if (RE.sh.wo.bestaetigt === undefined) for (const p in RE.pr.l) RE.pr.l[p].z.forEach(q => { if (RE.sh.b.some(b => b.n === q[0])) q[0] += ' bis jetzt'; });
for (const p in RE.pr.l) RE.pr.l[p].z.forEach(q => { q[0] = KURZN[q[0]] || q[0];"""),
 ("[neu('blatt', 'Freigegeben: ' + DATEN.bahn[5][2].length + ' von ' + DATEN.bahn[0].reduce((n, r) => n + r.length, 0) + ' Schichten', 'KW ' + KWH, 'w', { k: DATEN.bahn[5][2].length + ' von ' + DATEN.bahn[0].reduce((n, r) => n + r.length, 0) })]","[neu('blatt', 'Freigegeben: ' + FREIT + (/^nicht/.test(FREIT) ? '' : ' Schichten'), 'KW ' + KWH, 'w', { k: FREIT })]"),
 # M3: Ist nicht alles gelesen, sagt der Satz des Gebäudes das dazu
 ("HAUS[h].a = x ? 'An ' + zahl(x, 'Stelle', 'Stellen') + ' geht es nicht weiter' + (w ? ', ' + w + (w === 1 ? ' wartet.' : ' warten.') : '.') : w ? zahl(w, 'Sache wartet.', 'Sachen warten.') : l.length ?","const nl = HAUS[h].r.filter(r => r[9] === 1).length, dazu = nl ? ' ' + zahl(nl, 'Raum ist', 'Räume sind') + ' nicht gelesen.' : ''; HAUS[h].a = x ? 'An ' + zahl(x, 'Stelle', 'Stellen') + ' geht es nicht weiter' + (w ? ', ' + w + (w === 1 ? ' wartet.' : ' warten.') : '.') + dazu : w ? zahl(w, 'Sache wartet.', 'Sachen warten.') + dazu : l.length ?"),
])
patch('teile/b5-jetzt.js',[("e: DATEN.bahn[5][2].length + ' von ' + GES, a: 'w', k: 'g6'","e: FREIT, a: 'w', k: 'g6'")])
# 5 · Material und Fahrzeug direkt vor der Abfahrt: nur DIESE Schichten zählen, nicht gelesen ist nicht erfüllt, ein stehendes Fahrzeug wird genannt
patch('nehmen.js',[
 ("  function bedingungen(o, g) {\n","""  /* Was die Schichten selbst an Material verlangen, und wie es um die Fahrzeuge steht (aus der Kopie der App) */
  const WELT0 = ZUSATZ.kern.welt, MITMAT = new Set((WELT0.engagements || []).filter(e => (e.material || []).length).map(e => e.engagementId)), MATGELESEN = !!(WELT0.material && Array.isArray(WELT0.material.artikel));
  const FZSTAND = {}; ((WELT0.fahrzeug || {}).fahrzeuge || []).forEach(q => { const o = ZUSATZ.kern.f[+String(q.id).slice(1)]; if (o != null) FZSTAND[o] = (q.eigenschaften || {}).status || ''; });
  function bedingungen(o, g) {
"""),
 ("for (const e of wagen.values()) { const aus = e.f >= 0 && spaeter('fz', e.f), wechselt = [...e.art].some(a => a !== 'bleibt'); if (!aus && !wechselt) continue; fzN++; const ueb = e.art.has('uebergabe');",
  "for (const e of wagen.values()) { const aus = e.f >= 0 && spaeter('fz', e.f), wechselt = [...e.art].some(a => a !== 'bleibt'), st0 = e.f >= 0 ? FZSTAND[e.f] || '' : '', still = st0 === 'stillgelegt', werk = st0 === 'werkstatt'; if (!aus && !wechselt && !still && !werk) continue; fzN++; const ueb = e.art.has('uebergabe');"),
 ("f: e.f, z: aus ? 'x' : e.unsicher ? 'w' : 'ok', ids: e.S.map(s => s.id), sig: [...e.art].sort().join(',') + ':' + e.unsicher, hebel: e.f >= 0 ? ['fz', e.f] : null, grund: 'Fahrzeug fällt aus',",
  "f: e.f, z: aus || still ? 'x' : e.unsicher ? 'w' : 'ok', ids: e.S.map(s => s.id), sig: [...e.art].sort().join(',') + ':' + e.unsicher, hebel: e.f >= 0 ? ['fz', e.f] : null, grund: still ? 'Fahrzeug stillgelegt' : 'Fahrzeug fällt aus',"),
 ("nein: aus ? 'Schichten freigeben (Probe)' : 'Fahrzeug fällt aus (Probe)', los: 'Annahme lösen', kurz: aus ? 'fällt aus' : e.unsicher ? (ueb ? 'Übergabe offen' : 'noch zu bestätigen') : '',",
  "nein: aus || still ? 'Schichten freigeben (Probe)' : 'Fahrzeug fällt aus (Probe)', los: 'Annahme lösen', kurz: aus ? 'fällt aus' : still ? 'stillgelegt' : e.unsicher ? (ueb ? 'Übergabe offen' : 'noch zu bestätigen') : werk ? 'in der Werkstatt' : '',"),
 ("Der übernommene Weg rechnet noch mit ihm.' : ([...e.text].slice(0, 2).join(' · ') || (e.unsicher ? 'Noch zu bestätigen.' : 'Das Fahrzeug steht bereit.'))",
  "Der übernommene Weg rechnet noch mit ihm.' : still ? 'In der App ist das Fahrzeug stillgelegt. Mit ihm fährt niemand ab.' : (werk ? 'Achtung: Laut App steht das Fahrzeug in der Werkstatt. Das sperrt die Abfahrt nicht, prüfe es vorher. ' : '') + ([...e.text].slice(0, 2).join(' · ') || (e.unsicher ? 'Noch zu bestätigen.' : wechselt ? 'Das Fahrzeug steht bereit.' : 'Das Fahrzeug bleibt beim Team.'))"),
 ("const md = B('material').d, MT = { gut: 'in Ordnung', achtung: 'noch zu bestätigen', rot: 'blockiert' };",
  "const eigM = W.filter(s => MITMAT.has(s.id)).map(s => s.id), mdW = B('material').d, MT = { gut: 'in Ordnung', achtung: 'noch zu bestätigen', rot: 'blockiert' };\n    const woM = eigM.length && (mdW === 'rot' || mdW === 'achtung') ? R.woche() : null, fehltM = !!(woM && woM.woche && woM.woche.some(z => eigM.includes(z.id) && (z.gr || []).some(t => /^Material fehlt/.test(t))));\n    /* Der Zustand der ganzen Woche gilt nur, wenn diese Schichten selbst Material brauchen ; ein Artikel einer anderen Baustelle sperrt hier nichts */\n    const md = !MATGELESEN || mdW == null ? null : !eigM.length ? 'keins' : mdW === 'gut' ? 'gut' : fehltM ? 'rot' : 'achtung';"),
 ("z: md === 'rot' ? 'f' : md === 'achtung' ? 'w' : 'ok', ids: alle, sig: String(md),","z: md === 'rot' ? 'f' : md === 'achtung' || md == null ? 'w' : 'ok', ids: alle, sig: String(md),"),
 ("kurz: md === 'rot' ? 'blockiert' : md === 'achtung' ? 'zu bestätigen' : '',\n      text: md ? 'Material für diese Schichten: ' + MT[md] + '.' : 'Für diese Schichten ist kein Material eingetragen.',",
  "kurz: md === 'rot' ? 'blockiert' : md === 'achtung' ? 'zu bestätigen' : md == null ? 'nicht gelesen' : '',\n      text: md == null ? 'Material: nicht gelesen. Ob das Material für diese Schichten da ist, ist nicht bekannt.' : md === 'keins' ? 'Für diese Schichten ist kein Material eingetragen.' : 'Material für diese Schichten: ' + MT[md] + '.',"),
])
# 6 · Bezugsminute: Ist nach der Regel ein Bett nötig und keines vergeben, fährt auch dort niemand ab
patch('bezug.js',[
 ("machbar = N != null, eigen = machbar && h.min != null;",
  "fahrbar = N != null, eigen = fahrbar && h.min != null, bettFehlt = fahrbar && bettNoetig({ N, eigen, wahl }) && ((KA[b] || {}).bett || {}).art !== 'belegt', machbar = fahrbar && !bettFehlt;"),
 ("return { h: Object.assign({}, h), b, p, wahl, S3, v, N, eigen, machbar, zus,","return { h: Object.assign({}, h), b, p, wahl, S3, v, N, eigen, fahrbar, bettFehlt, machbar, zus,"),
 ("  const fahrtWort = L => `${artW(L, 1)} (Probe): ${L.N} Min. (${herkunft(L)}). Abfahrt ${hm(L.abf)} Uhr, Ankunft ${hm(L.ank)} Uhr.`;",
  "  const fahrtWort = L => `${artW(L, 1)} (Probe): ${L.N} Min. (${herkunft(L)}).` + (L.machbar ? ` Abfahrt ${hm(L.abf)} Uhr, Ankunft ${hm(L.ank)} Uhr.` : '');\n  /* Warum niemand abfährt: keine Fahrt, oder für diese Nacht fehlt das Bett */\n  const zuW = L => (L.bettFehlt ? 'Für diese Nacht ist ein Bett nötig, und keines ist vergeben' : 'Für die Schicht ist kein Fahrzeug eingetragen, und eine Fahrt ist nicht bestätigt'), zuK = L => (L.bettFehlt ? 'Bett nötig, keines vergeben' : 'keine Fahrt bestätigt');"),
 ("kmVon(ers), kmVon(ersB)].join('|');","kmVon(ers), kmVon(ersB), typeof KOSTEN !== 'undefined' && KOSTEN.bettRegel ? JSON.stringify(KOSTEN.bettRegel()) : ''].join('|');"),
 ("(!L.machbar ? `Keine Fahrt ist bestätigt, niemand fährt ab.","(!L.machbar ? `${L.bettFehlt ? 'Für diese Nacht fehlt das Bett' : 'Keine Fahrt ist bestätigt'}, niemand fährt ab."),
 (": { n: 'Abfahrt gesperrt', wo: () => O[FP].name, o: FP, p: 'rot', k: '3!' },",": { n: 'Abfahrt gesperrt', wo: () => O[L.bettFehlt ? UK : FP].name, o: L.bettFehlt ? UK : FP, p: 'rot', k: '3!' },"),
 (": ['nein', 'rot', 'keine Fahrt bestätigt'];",": ['nein', 'rot', zuK(L)];"),
 ("tr = L.machbar ? 'okP' : tot ? 'aus' : 'fehlt', nach","tr = L.fahrbar ? 'okP' : tot ? 'aus' : 'fehlt', nach"),
 ("['fahrzeug', LB('fahrzeug'), tr, L.machbar ? 'Probe' : 'App', L.machbar ? (auto","['fahrzeug', LB('fahrzeug'), tr, L.fahrbar ? 'Probe' : 'App', L.fahrbar ? (auto"),
 ("['fahrt', LB('fahrt'), tr, L.machbar ? 'Probe' : 'App', L.machbar ? fahrtWort(L)","['fahrt', LB('fahrt'), tr, L.fahrbar ? 'Probe' : 'App', L.fahrbar ? fahrtWort(L)"),
 ("['unterkunft', LB('unterkunft'), L.machbar ? (bettNoetig(L) ? 'offen' : 'okP') : 'offen', L.machbar ? 'Probe' : 'App',","['unterkunft', LB('unterkunft'), L.bettFehlt ? (tot ? 'aus' : 'fehlt') : L.fahrbar ? 'okP' : 'offen', L.fahrbar ? 'Probe' : 'App',"),
 ("const L = lauf(); if (!L.machbar) return D.bett.stand","const L = lauf(); if (!L.fahrbar) return D.bett.stand"),
 ("Abfahren kann niemand: Für die Schicht ist kein Fahrzeug eingetragen, eine Fahrt ist nicht bestätigt.`","Abfahren kann niemand: ${zuW(L)}.`"),
 ("Abfahren kann niemand: keine Fahrt bestätigt.`) + ` $","Abfahren kann niemand: ${zuK(L)}.`) + ` $"),
 ("Aber abfahren kann niemand: Für die Schicht ist kein Fahrzeug eingetragen, und eine Fahrt ist nicht bestätigt. ${stdA()}","Aber abfahren kann niemand: ${zuW(L)}. ${stdA()}"),
 ("L.machbar ? fahrtKurz(L) : 'Fahrt nicht bestätigt (Stand der App)']","L.machbar ? fahrtKurz(L) : L.bettFehlt ? fahrtKurz(L) + ', Bett nicht vergeben' : 'Fahrt nicht bestätigt (Stand der App)']"),
 ("'Abfahrt gesperrt: Für die Schicht ist kein Fahrzeug eingetragen, eine Fahrt ist nicht bestätigt.');","'Abfahrt gesperrt: ' + zuW(L) + '.');"),
 ("L.machbar ? ['Angenommen in der Probe', fahrtWort(L)] : null])]; }\n    if (h === 'material')","L.fahrbar ? ['Angenommen in der Probe', fahrtWort(L)] : null])]; }\n    if (h === 'material')"),
 ("`${nP} hat zugesagt (Probe), aber eine Fahrt ist nicht bestätigt: Niemand fährt ab.`","`${nP} hat zugesagt (Probe), aber ${L.bettFehlt ? 'das Bett für diese Nacht fehlt' : 'eine Fahrt ist nicht bestätigt'}: Niemand fährt ab.`"),
 ("L.machbar ? ['Angenommen in der Probe', fahrtWort(L)] : ['Angenommen in der Probe', 'keine Fahrt (so steht es in der App)'],","L.fahrbar ? ['Angenommen in der Probe', fahrtWort(L)] : ['Angenommen in der Probe', 'keine Fahrt (so steht es in der App)'],"),
 ("Aber niemand fährt ab: Für die Schicht ist kein Fahrzeug eingetragen, und eine Fahrt ist nicht bestätigt.`; },","Aber niemand fährt ab: ${zuW(L)}.`; },"),
 ("S3 = L.machbar ? L.S3 : strecken(L.p);","S3 = L.fahrbar ? L.S3 : strecken(L.p);"),
 ("${L.machbar ? `${S3.length ? `<small>Strecke, einfach (Probe)</small>","${L.fahrbar ? `${S3.length ? `<small>Strecke, einfach (Probe)</small>"),
])
