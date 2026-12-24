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

ers('stau.js', [
    # Ursachen: Worte, die auch nach „Überall …“ und „Hier …“ stimmen
    ("'fehlt einem Fahrzeug Versicherung, TÜV oder ein Eintrag', 'Das neue Datum eintragen oder ein anderes Fahrzeug nehmen.'],",
     "'fehlt bei einem Fahrzeug Versicherung, TÜV oder ein Eintrag', 'Das neue Datum eintragen oder ein anderes Fahrzeug nehmen.'],"),
    ("    ja: ['Wartet auf ein Ja',", "    antwort: ['Antwort fehlt, der Beginn war schon', 'fehlt die Antwort, und der Beginn war schon', 'Jetzt entscheiden: annehmen oder ablehnen.'],\n    ja: ['Wartet auf ein Ja',"),
    ("    doppelt: ['Doppelt eingeteilt',", "    abwesend: ['Abwesenheit ist nicht geklärt', 'ist eine Abwesenheit nicht geklärt', 'Entscheiden, ob die Person fehlt, und wenn nötig Ersatz einteilen.'],\n    bett: ['Unterkunft fehlt', 'fehlt eine Unterkunft', 'Ein Bett suchen und in der App eintragen.'],\n    doppelt: ['Doppelt eingeteilt',"),
    ("['Zugang fehlt oder ist doppelt', 'fehlt ein Zugang oder ist doppelt',", "['Zugang fehlt oder ist doppelt', 'fehlt ein Zugang, oder er ist doppelt',"),
    # Regeln
    ("  const REGEL = [\n", "  const REGEL = [\n    ['antwort', (o, t) => o.a === 'brief' && o.z === 'x'],\n"),
    ("/noch nicht geprüft|Prüfung (fehlt|unklar|durch)|Rücklauf liegt vor|Zu klären|nachgereicht|Auffälligkeit|Erhalten, Prüfung/.test(t)],",
     "/[Nn]och nicht geprüft|Prüfung (fehlt|unklar|durch)|warten? auf (die )?Prüfung|Rücklauf liegt vor|Zu klären|nachgereicht|Auffälligkeit|Erhalten, Prüfung/.test(t)],"),
    ("    ['zuordnung', o => o.a === 'rechnung'],", "    ['bett', (o, t) => /Unterkunft ist noch nicht gefunden|ohne Unterkunft/.test(t)],\n    ['abwesend', (o, t) => /Abwesenheit .*nicht geklärt|Abwesenheit ungeklärt/.test(t)],\n    ['zuordnung', o => o.a === 'rechnung'],"),
    ("    ['absage', (o, t) => /abgelehnt/.test(t)],", "    ['absage', (o, t) => /^(schicht|mensch|helm|bau|signal)$/.test(o.a) && /abgelehnt/.test(t)],"),
    ("    ['konto', (o, t) => /Konto/.test(t)],", "    ['konto', (o, t) => /Kont(o|en)/.test(t)],"),
    # Meldungen: rot heißt, die Frist ist vorbei ; ohne Frist zählt das Alter
    ("    if (istMeldung(o)) u = tageVon(o) > TAGE_ALT ? 'alt' : o.z === 'x' ? 'spaet' : 'offen'; else {", "    if (istMeldung(o)) u = o.z === 'x' ? 'spaet' : tageVon(o) > TAGE_ALT ? 'alt' : 'offen'; else {"),
    # Katalog der Signale und Empfänger: Einträge eines Verzeichnisses, keine Sachen
    ("if (!o || (o.z !== 'x' && o.z !== 'w')) return null;", "if (!o || (o.z !== 'x' && o.z !== 'w') || o.si != null || o.prc) return null;"),
    ("  /** Klasse und Ursache einer Sache ; null: Sie ist in Ordnung, ruht oder ist eine Probe */", "  /** Klasse und Ursache einer Sache ; null: Sie ist in Ordnung, ruht, ist eine Probe oder nur ein Eintrag im Verzeichnis */"),
    # nach Häufigkeit ordnen: wie oft die App es nennt, nicht wie viele Zeilen es sind
    ("  /** { n, kl: { steht: [Sachen] … }, u: [{ kl, u, l }] } ; u: die größte Ursache einer Klasse zuerst, „Anderer Grund“ zuletzt */",
     "  /** { n, kl: { steht: [Sachen] … }, u: [{ kl, u, l, m }] } ; l: jede Sache einmal, m: wie oft die App sie zusammen nennt ; u: die häufigste Ursache einer Klasse zuerst, „Anderer Grund“ zuletzt */"),
    ("if (!m.has(k)) m.set(k, { kl: q.kl, u: q.u, l: [] }); m.get(k).l.push(d); });", "if (!m.has(k)) m.set(k, { kl: q.kl, u: q.u, l: [], m: 0 }); m.get(k).l.push(d); m.get(k).m += mal(h, d); });"),
    ("|| g(a) - g(b) || b.l.length - a.l.length ||", "|| g(a) - g(b) || b.m - a.m || b.l.length - a.l.length ||"),
])

t = open(P + 'stau.js', encoding='utf-8').read()
a = t.index("  const malT = n =>"); b = t.index("  /* Ein Satz der App, der nur Zahlen nennt:")
t = t[:a] + '''  /** kurz, für einen Satz: „Fuhrpark“, „vor allem Fuhrpark“, „6 Personen“ */
  function werKurz(l) {
    const m = new Map(), P = new Set(); let p = 0, du = 0; l.forEach(d => { const o = OBJ[d], v = String(o.v || '').trim(); if (!v) { if (/[Bb]raucht deine? /.test(o.g || '')) du++; return; } if (v === 'Du') return du++; if (ABT.test(v) || /^(wer die|das ganze)/.test(v)) return m.set(werT(v), (m.get(werT(v)) || 0) + 1); p++; v.split(/, | und /).forEach(x => P.add(x)); });
    const t = [...m].sort((a, b) => b[1] - a[1])[0], arten = m.size + (p ? 1 : 0) + (du ? 1 : 0); if (!arten) return ''; const best = du && du >= p && (!t || du >= t[1]) ? 'du' : t && t[1] >= p ? t[0] : P.size === 1 ? [...P][0] : P.size + ' Personen'; return (arten > 1 ? 'vor allem ' : '') + best;
  }
  const malT = n => (n === 1 ? 'einmal' : tsd(n) + '-mal'), gross = t => t.charAt(0).toUpperCase() + t.slice(1), sache = (n, k, wort = '') => `${tsd(n)} ${/^(meldung|hinweis)$/.test(k) ? KL[k][n === 1 ? 0 : 1] : (n === 1 ? 'Sache ' : `${wort}Sachen `) + KL[k][n === 1 ? 0 : 1]}`;
  /* „29 verschiedene Sachen stehen still, zusammen 57-mal: 30-mal ist ein Ablauf über der Frist (vor allem Fuhrpark), 24-mal fehlt ein gültiger Nachweis (Verwaltung) und 3-mal etwas anderes.“ */
  function grundT(H, k, max) {
    const g = H.u.filter(q => q.kl === k), n = H.kl[k].length, m = g.reduce((s, q) => s + q.m, 0), wer1 = q => { const w = werKurz(q.l); return w ? ` (${w})` : ''; }; if (g.length === 1) return `${sache(n, k, m > n ? 'verschiedene ' : '')}${m > n ? `, zusammen ${malT(m)}` : ''}. ${n === 1 ? 'Hier' : 'Überall'} ${U[g[0].u][1]}${wer1(g[0])}.`;
    const l = g.slice(0, max), rest = m - l.reduce((s, q) => s + q.m, 0); return `${sache(n, k, m > n ? 'verschiedene ' : '')}${m > n ? `, zusammen ${malT(m)}` : ''}: ${l.map(q => `${malT(q.m)} ${U[q.u][1]}${wer1(q)}`).join(', ')}${rest ? ` und ${malT(rest)} etwas anderes` : ''}.`;
  }
  /** Der Satz eines Gebäudes: was steht, warum, bei wem. '' = nichts steht und nichts wartet */
  function satz(h) {
    const H = haus(h), k = ['steht', 'wartet', 'termin'].find(q => H.kl[q].length), M = H.kl.meldung.length, sp = (H.u.find(q => q.u === 'spaet') || { l: [] }).l.length; if (!H.n) return '';
    const mt = M ? `${tsd(M)} ${M === 1 ? 'Meldung hat' : 'Meldungen hat'} niemand bestätigt${sp && sp < M ? `, bei ${tsd(sp)} ist die Frist vorbei` : sp ? `, und die Frist ist vorbei` : ''}.` : '', ruht = M === 1 ? ' Sie hält keine Arbeit auf.' : ' Sie halten keine Arbeit auf.';
    if (!k) return M ? mt + ruht : `${sache(H.kl.hinweis.length, 'hinweis')}: ${H.u.map(q => U[q.u][0]).join(', ')}. Nichts steht still.`;
    return grundT(H, k, 2) + (M ? (k === 'steht' ? ` Dazu ${M === 1 ? 'kommt 1 Meldung' : `kommen ${tsd(M)} Meldungen`}, die niemand bestätigt hat.` : ' ' + mt) : '');
  }
''' + t[b:]
open(P + 'stau.js', 'w', encoding='utf-8').write(t); print('stau.js Satz neu')

ers('echt.js', [
    ("/* weg(Raum): Fehlt die Quelle dieses Raums, sagt der leere Raum „nicht gelesen“, nie „hier liegt nichts“ */",
     "/* Im Zwilling nennt die App bei einem Ablauf über der Frist nicht immer, wer dran ist ; der laufende Ablauf selbst weiß es. Ohne diesen Blick hieße es dort „niemand zuständig“. */\n"
     "if (AB) HAUS.zwilling.r.forEach(r => r[3].forEach(d => { const o = OBJ[d]; if (o.a !== 'uhr' || o.v || o.z !== 'x') return; const v = [...new Set(LAUF30.filter((x, i) => AB.l[i][1] >= 0 && o.n.startsWith(AB.m[AB.l[i][1]][0])).map(x => OBJ[x].v).filter(Boolean))]; if (v.length) o.v = v.join(', '); }));\n"
     "/* weg(Raum): Fehlt die Quelle dieses Raums, sagt der leere Raum „nicht gelesen“, nie „hier liegt nichts“ */"),
])

ers('teile/c7-zahlen.js', [
    ("eins = l.length === 1 && k.includes('.'), je = q => q.l.reduce((a, d) => a + STAU.mal(h, d), 0), mehr = l.reduce((a, q) => a + je(q), 0);",
     "eins = l.length === 1 && k.includes('.'), mehr = l.reduce((a, q) => a + q.m, 0);"),
    ("satz: `${eins ? HAUS[h].n + ', ' : ''}${eins ? stand().replace(/^S/, 'S') : stand()}. ${k === 'alle'", "satz: `${eins ? HAUS[h].n + '. ' : ''}${stand()}. ${k === 'alle'"),
    ("${mehr > n ? ` Gleiche stehen in einer Zeile: Zusammen sind es ${tsd(mehr)} Einträge.` : ''}`, fest: 1,", "${mehr > n ? ` Gleiche stehen in einer Zeile, die Zahl daneben sagt, wie oft: zusammen ${tsd(mehr)} Einträge.` : ''}`, fest: 1,"),
    ("${l.length === 1 && l[0].u !== 'anders' ? `<p class=\"stw\">${U[l[0].u][0] === w[0] ? '' : U[l[0].u][0]}${STAU.wer(l[0].l) ? `<small>${STAU.wer(l[0].l)}</small>` : ''}</p>` : zeig.map(q => `<button class=\"stu\" data-do=\"zahl:u:${h}:${k}.${q.u}\"><b>${tsd(q.l.length)}</b><span>${U[q.u][0]}${STAU.wer(q.l) ? `<small>${STAU.wer(q.l)}</small>` : ''}</span></button>`).join('')",
     "${l.length === 1 ? `<p class=\"stw\">${U[l[0].u][0]}${dran(l[0])}</p>` : zeig.map(q => `<button class=\"stu\" data-do=\"zahl:u:${h}:${k}.${q.u}\"><b>${tsd(q.l.length)}</b><span>${U[q.u][0]}${dran(q)}</span></button>`).join('')"),
    ("  const hausZeile = h => {\n", "  const dran = q => { const w = [STAU.wer(q.l), q.m > q.l.length ? `zusammen ${tsd(q.m)}-mal` : ''].filter(Boolean).join(' · '); return w ? `<small>${w}</small>` : ''; };\n  const hausZeile = h => {\n"),
])
