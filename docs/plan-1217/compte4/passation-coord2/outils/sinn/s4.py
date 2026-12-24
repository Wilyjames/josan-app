# SEITE 4: Form des Blocks „was steht, warum, bei wem“, A5 (ein Tag nennt jede Schicht einmal), „ohne Vorschuss“, Probe 23 A7
import sys, io
B = '/tmp/claude-0/s/431028195639/scratchpad/sinn/bau-eins/'
def ersetze(datei, paare):
    t = open(B + datei, encoding='utf-8').read()
    for a, b in paare:
        n = t.count(a)
        if n != 1:
            print('NICHT EINDEUTIG', datei, n, a[:90]); sys.exit(1)
        t = t.replace(a, b)
    open(B + datei, 'w', encoding='utf-8').write(t)
    print('ok', datei, len(paare))

ersetze('stau.js', [
    # „57-mal“ brach mitten im Wort um ; „57 Mal“ mit festem Abstand bleibt zusammen
    ("const malT = n => (n === 1 ? 'einmal' : tsd(n) + '-mal')", "const malT = n => (n === 1 ? 'einmal' : tsd(n) + '\\u00a0Mal')"),
    # Wer ist dran: die Zahl in Klammern, sonst liest man „Projektmanager 1 und 2 Personen“ falsch
    ("/** „Kraftstoff 37, Einsatzleitung 17 und 5 weitere“ ; Personen zählen zusammen: „21 Personen“ */", "/** „Kraftstoff (37), Einsatzleitung (17) und 5 weitere Profile (9)“ ; Personen zählen zusammen: „21 Personen (30)“ */"),
    ("const m = new Map(), P = new Set(); let du = 0, ohne = 0; l.forEach(d => { const o = OBJ[d], v = String(o.v || '').trim(); if (!v) return /[Bb]raucht deine? /.test(o.g || '') ? du++ : ohne++; if (v === 'Du') return du++; if (ABT.test(v) || /^(wer die|das ganze)/.test(v)) return m.set(werT(v), (m.get(werT(v)) || 0) + 1); v.split(/, | und /).forEach(p => P.add(p)); });",
     "const m = new Map(), P = new Set(); let du = 0, ohne = 0, p = 0; l.forEach(d => { const o = OBJ[d], v = werV(o); if (!v) return /[Bb]raucht deine? /.test(o.g || '') ? du++ : ohne++; if (v === 'Du') return du++; if (ABT.test(v) || /^(wer die|das ganze)/.test(v)) return m.set(werT(v), (m.get(werT(v)) || 0) + 1); p++; v.split(/, | und /).forEach(x => P.add(x)); });"),
    ("q = t.slice(0, max).map(([v, n]) => (eins ? v : `${v} ${n}`)); if (du) q.unshift(eins ? 'du' : `du ${du}`); if (P.size) q.push(P.size === 1 ? [...P][0] : P.size + ' Personen'); if (t.length > max) q.push(zahl(t.length - max, 'weiteres Profil', 'weitere Profile')); if (ohne && !eins) q.push(`niemand genannt ${ohne}`);",
     "in1 = (v, n) => (eins ? v : `${v} (${tsd(n)})`), q = t.slice(0, max).map(([v, n]) => in1(v, n)); if (du) q.unshift(in1('du', du)); if (P.size) q.push(in1(P.size === 1 ? [...P][0] : P.size + ' Personen', p)); if (t.length > max) q.push(in1(zahl(t.length - max, 'weiteres Profil', 'weitere Profile'), t.slice(max).reduce((s, x) => s + x[1], 0))); if (ohne && !eins) q.push(in1('niemand genannt', ohne));"),
    ("let p = 0, du = 0; l.forEach(d => { const o = OBJ[d], v = String(o.v || '').trim(); if (!v)", "let p = 0, du = 0; l.forEach(d => { const o = OBJ[d], v = werV(o); if (!v)"),
    ("werT = v => (v === 'wer die Meldung bekommen hat' ? 'Empfänger der Meldung' : v);", "werT = v => (v === 'wer die Meldung bekommen hat' ? 'Empfänger der Meldung' : v), werV = o => String(o.v || '').trim().replace(/, (heute niemand da|Besetzung nicht gelesen)$/, '');"),
    ("const wort = d =>", "/** „Dran: Fuhrpark“, „Dran: du“, „Niemand ist genannt“ */\n  const dran = o => (o.v ? 'Dran: ' + (o.v === 'Du' ? 'du' : o.v) : /[Bb]raucht deine? /.test(o.g || '') ? 'Dran: du' : 'Niemand ist genannt');\n  const wort = d =>"),
    ("alle, einmal, raumMal, mal, wer, satz,", "alle, einmal, raumMal, mal, malT, wer, dran, satz,"),
])

ersetze('teile/c7-zahlen.js', [
    ("o.v ? 'Dran: ' + o.v : /[Bb]raucht deine? /.test(o.g || '') ? 'Dran: du' : 'niemand genannt', o.f", "STAU.dran(o), o.f"),
    ("q.m > q.l.length ? `zusammen ${tsd(q.m)}-mal` : ''", "q.m > q.l.length ? `zusammen ${STAU.malT(q.m)}` : ''"),
    # A5: Die Schichten, denen noch die Zusage fehlt, stehen schon darüber
    ("const r = gefahr0(n, v, w, s); if (!v) return r; const { rot, l } = tagVon(v); if (!l.length) return r;",
     "const r = gefahr0(n, v, w, s); if (!v) return r; const { rot, l: ganz } = tagVon(v), schon = new Set(KLAR.wartet().filter(q => q.tag === v).map(q => q.d)), l = ganz.filter(d => !schon.has(d)); if (!l.length) return r;   /* „Zusage fehlt noch“ steht schon darüber: jede Schicht des Tages einmal */"),
    ("${rot.size ? 'Nicht in Gefahr' : 'Alle Schichten'} <small>${l.length}</small>", "${schon.size ? 'Die anderen Schichten' : rot.size ? 'Nicht in Gefahr' : 'Alle Schichten'} <small>${l.length}</small>"),
])

ersetze('echt.js', [
    ("antraege: ['Anträge auf Tausch, Urlaub und Vorschuss kommen hier an.',", "antraege: ['Anträge auf Tausch und Urlaub kommen hier an, ohne Vorschuss.',"),
])
t = open(B + 'echt.js', encoding='utf-8').read()
a = "if (AB) HAUS.zwilling.r.forEach(r => r[3].forEach(d => { const o = OBJ[d]; if (o.a !== 'uhr'"
assert t.count(a) == 1
t = t.replace(a, "/* „Einsatzleitung: besetzt“ sagt nur, dass dort heute jemand da ist: Dran ist die Einsatzleitung */\nOBJ.forEach(o => { if (o.v) o.v = String(o.v).replace(/: besetzt(, ohne Vertretung)?$/, '').replace(/: (Besetzung nicht gelesen|heute niemand da)$/, ', $1'); });\n" + a)
open(B + 'echt.js', 'w', encoding='utf-8').write(t); print('ok echt.js besetzt')

ersetze('stil-w9-stau.css', [
    (".stk,.stu{display:grid;grid-template-columns:auto 1fr auto;align-items:baseline;gap:8px;", ".stk,.stu{display:grid;grid-template-columns:auto 1fr auto;align-items:baseline;align-content:center;gap:8px;"),
    (".stw{margin:0;padding:0 8px 2px;font-size:13.5px;color:#d9e8f2}", ".stw{margin:0;padding:4px 8px 4px 50px;font-size:13.5px;font-weight:560;color:#d9e8f2;border:0}"),
    ("@media(max-width:740px){.stk,.stu{min-height:44px;align-items:center}", "@media(max-width:740px){.stk,.stu{min-height:44px}"),
])

ersetze('abnahme/test-23-stadt.mjs', [
    ("// --- A7 · Gebäude: blockiert, warten, jeder Raum", "// --- A7 · Gebäude: jede Klasse (steht still, wartet, hat noch Zeit, Meldung, Hinweis), jeder Raum"),
    ("for (const z of ['x', 'w']) { const b = document.querySelector(`#tafelR [data-do=\"zahl:h:${h}:${z}\"]`)", "for (const z of STAU.KLR) { const b = document.querySelector(`#tafelR [data-do=\"zahl:h:${h}:${z}\"]`)"),
    ("T.pruefe('A7 Gebäude: „n blockiert“ und „n warten“ öffnen genau diese, jeder Raum nennt so viele, wie in ihm liegen'", "T.pruefe('A7 Gebäude: „n stehen still“, „n warten“ und die anderen Zahlen öffnen genau diese, jeder Raum nennt so viele, wie in ihm liegen'"),
])
