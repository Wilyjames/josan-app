import sys
P = '/tmp/claude-0/s/431028195639/scratchpad/sinn/bau-eins/'
def ers(datei, paare):
    t = open(P + datei, encoding='utf-8').read()
    for a, b in paare:
        n = t.count(a)
        if n != 1:
            sys.exit(f'{datei}: {n}x gefunden: {a[:140]}')
        t = t.replace(a, b)
    open(P + datei, 'w', encoding='utf-8').write(t)
    print(datei, 'ok', len(paare))

ers('reihenfolge.txt', [("umlaute.js\necht.js\n", "umlaute.js\nstau.js\necht.js\n")])

ers('echt.js', [
    # eine Abteilung, die als Ding statt als Name ankommt
    ("OBJ.forEach(o => { if (/ · ok$/.test(o.k)) o.k = o.k.replace(/ · ok$/, ', in Ordnung').replace(/^(\\d+),/, '$1 Stück,'); });",
     "OBJ.forEach(o => { if (/ · ok$/.test(o.k)) o.k = o.k.replace(/ · ok$/, ', in Ordnung').replace(/^(\\d+),/, '$1 Stück,'); });\n"
     "/* Nennt die App eine Abteilung ohne ihren Namen („an [object Object]“), steht das Wort dafür da, nie ein Stück Programm */\n"
     "OBJ.forEach(o => { if (/\\[object \\w+\\]/.test(o.n)) o.n = o.n.replace(/\\[object \\w+\\]/g, 'die Abteilung'); if (/^\\[object/.test(o.v)) o.v = 'die Abteilung'; });"),
    # jede Sache liegt in einem Raum einmal ; wie oft, merkt STAU
    ("r: d.r.map(([n, m], i) => { const q = H.r[i]; return [n, m, q.t, q.d, 0, rot(q.d), q.n, q.l, q.i]; }) }; }",
     "r: d.r.map(([n, m], i) => { const q = H.r[i]; return [n, m, q.t, STAU.raumMal(h, i, q.d), 0, rot(q.d), q.n, q.l, q.i]; }) }; }   /* eine Sache liegt in einem Raum einmal ; wie oft die App sie nennt, merkt STAU (stau.js) */"),
    # der Satz eines Gebäudes, das nur zählt, entsteht erst, wenn alle Räume fertig sind
    ("for (const h in HAUS) if (!HAUS[h].a) { const l = HAUS[h].r.flatMap(r => r[3]).map(d => OBJ[d].z), x = l.filter(z => z === 'x').length, w = l.filter(z => z === 'w').length; HAUS[h].a = x ? 'An ' + zahl(x, 'Stelle', 'Stellen') + ' geht es nicht weiter' + (w ? ', ' + w + (w === 1 ? ' wartet.' : ' warten.') : '.') : w ? zahl(w, 'Sache wartet.', 'Sachen warten.') : l.length ? (HALB(HAUS[h]) ? 'Was gelesen ist, ist in Ordnung.' : 'Alles in Ordnung.') : (HAUS[h].r.find(r => r[9]) || [])[7] || 'Heute liegt hier nichts.'; }",
     "/* Der Satz eines Gebäudes: Hat die App keinen oder nur einen mit Zahlen („An 13 Stellen geht es nicht weiter“), schreibt STAU ihn: was, warum, bei wem. Das geht erst, wenn alle Räume fertig sind ; bis dahin steht ZSATZ da. */\n"
     "const ZSATZ = '§.'; for (const h in HAUS) { const l = HAUS[h].r.flatMap(r => r[3]).map(d => OBJ[d].z), da = l.some(z => z === 'x' || z === 'w'); if (HAUS[h].a && !(da && STAU.nurZahl(HAUS[h].a))) continue; HAUS[h].a = da ? ZSATZ : l.length ? (HALB(HAUS[h]) ? 'Was gelesen ist, ist in Ordnung.' : 'Alles in Ordnung.') : (HAUS[h].r.find(r => r[9]) || [])[7] || 'Heute liegt hier nichts.'; }"),
    ("r: DATEN.achseBs.map(([n, t, l], k) => [n, MBS[k], t, b.r[k] || [], 0, rot(b.r[k] || []), '', l, null]) }; });",
     "r: DATEN.achseBs.map(([n, t, l], k) => [n, MBS[k], t, STAU.raumMal('bs.' + i, k, b.r[k]), 0, rot(b.r[k] || []), '', l, null]) }; });"),
    ("r: DATEN.achseMa.map(([n, t, l], k) => [n, MMA[k], t, m.r[k] || [], 0, rot(m.r[k] || []), '', l, null]) }; });",
     "r: DATEN.achseMa.map(([n, t, l], k) => [n, MMA[k], t, STAU.raumMal('ma.' + i, k, m.r[k]), 0, rot(m.r[k] || []), '', l, null]) }; });"),
    # Module: dieselbe Regel
    ("a: zu ? 'Bleibt außen: nur sichtbar.' : l.length ? zahl(l.length, 'echte Sache', 'echte Sachen') + ' in diesem Modul.' : 'Heute liegt hier nichts.',",
     "a: zu ? 'Bleibt außen: nur sichtbar.' : l.some(i => /^[xw]$/.test(OBJ[i].z)) ? ZSATZ : l.length ? zahl(l.length, 'Sache', 'Sachen') + ' in diesem Modul. Keine davon wartet.' : 'Heute liegt hier nichts.',"),
    # nach dem Zusammenlegen der Personen stehen die Räume fest
    ("if (weg.size) r[3] = r[3].filter(d => !weg.has(d)); }); }",
     "if (weg.size) r[3] = r[3].filter(d => !weg.has(d)); }); }\n"
     "/* Jetzt stehen alle Räume fest: der Satz jedes Gebäudes, das zählt (stau.js). zs = der gezählte Teil, danach steht, was nicht gelesen ist. */\n"
     "for (const h in HAUS) if (HAUS[h].a.startsWith(ZSATZ)) { HAUS[h].zs = STAU.satz(h) || 'Heute wartet hier nichts.'; HAUS[h].a = HAUS[h].zs + HAUS[h].a.slice(ZSATZ.length); }"),
])

ers('teile/a3-karte.js', [
    ("const zahlHaus = {}; for (const h in HAUS) if (HAUSVON[HAUS[h].o] && !/^(bs|ma|g\\d|bed|mod)/.test(h)) zahlHaus[HAUS[h].o] = Math.max(zahlHaus[HAUS[h].o] || 0, h === 'finanzen' && HAUS[h].o === 'prof.chefin' ? 0 : HAUS[h].r.reduce((a, r) => a + r[3].filter(d => OBJ[d].z === 'x').length, 0));",
     "/* Was in einem Gebäude still steht, mit der größten Ursache: jede Sache einmal, Meldungen und Hinweise zählen nicht mit (stau.js) */\n"
     "const zahlHaus = {}; for (const h in HAUS) if (HAUSVON[HAUS[h].o] && !/^(bs|ma|g\\d|bed|mod|ort|netz|kat)/.test(h) && !(h === 'finanzen' && HAUS[h].o === 'prof.chefin')) { const H = STAU.haus(h), n = H.kl.steht.length, k = HAUS[h].o; if (n && n > (zahlHaus[k] ? zahlHaus[k].n : 0)) zahlHaus[k] = { n, t: `${STAU.sache(n, 'steht')}, zuerst: ${STAU.U[H.u[0].u][0]}` }; }"),
    ("{ zus = zahl(zahlHaus[k], 'Ding blockiert', 'Dinge blockiert'); rotp = 1; }", "{ zus = zahlHaus[k].t; rotp = 1; }"),
])

ers('teile/c1-haus.js', [
    ("let h = `<div class=\"split\">${chip(TW[o.z], z)}", "let h = `<div class=\"split\">${chip(STAU.wort(d) || TW[o.z], z)}"),
    ("const kv = [['Dran', o.v],", "const kv = [['Ursache', STAU.name(d)], ['Dran', o.v || (STAU.name(d) ? 'niemand genannt' : '')],"),
    ("${S.nah ? r[3].length ? zahl(r[3].length, 'echte Sache', 'echte Sachen') + ' in diesem Raum. Tippe eine an.' : r[7]",
     "${S.nah ? r[3].length ? zahl(r[3].length, 'echte Sache', 'echte Sachen') + ' in diesem Raum. Tippe eine an.' + (r[3].some(d => STAU.mal(S.haus, d, S.raum) > 1) ? ' Gleiche stehen in einer Zeile, die Zahl davor sagt, wie oft.' : '') : r[7]"),
    ("<span>${o.n}<small>${o.a === 'schicht' ? o.k.replace(/^(Mo|Di|Mi|Do|Fr|Sa|So) · /, '') || o.u : o.k || o.u}</small></span></button>`; }).join('')}</div>${L.length > PAG",
     "<span>${STAU.mal(S.haus, x, i) > 1 ? `<b class=\"mal\">${STAU.mal(S.haus, x, i)} ×</b> ` : ''}${o.n}<small>${o.a === 'schicht' ? o.k.replace(/^(Mo|Di|Mi|Do|Fr|Sa|So) · /, '') || o.u : o.k || o.u || o.g}</small></span></button>`; }).join('')}</div>${L.length > PAG"),
])
