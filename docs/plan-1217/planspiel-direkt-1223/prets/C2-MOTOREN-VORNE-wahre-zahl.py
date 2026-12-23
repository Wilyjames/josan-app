#!/usr/bin/env python3
"""Leitwerk: eine wahre Stundenzahl im besten Plan, kein falsches „Ja“ in „Geht es auf?“ (C2-MOTOREN-VORNE, 23.12.2026)
   Aufruf: python3 C2-MOTOREN-VORNE-wahre-zahl.py <Ordner seite>
   Tauscht nur Textstellen. Alles oder nichts: Fehlt eine Stelle, wird keine Datei geschrieben. Zweimal laufen lassen schadet nicht.
   Danach die Seite bauen und abnahme/test-46-wissen.mjs spielen (61 Prüfungen)."""
import sys, os
T = [
 [
  "teile/a2-szene.js",
  "x, zw = R.ziel('woche'), voll = a.anf.voll, mit = zw && zw.gelesen; return { ...a, ...(mit ? { std: (voll - a.anf.verl) / 60, voll: voll / 60 } : {}), w: o.warum",
  "x, zw = R.ziel('woche'), T = zw && zw.gelesen ? STUNDEN.rechne(zw, o.wahl) : null, ger = T ? T.mach + T.wartet : 0; /* dieselbe Rechnung wie der Streifen (STUNDEN): je Schicht nie mehr, als wirklich offen ist */ return { ...a, ...(T ? { std: ger / 60, voll: T.moeg / 60 } : {}), w: o.warum"
 ],
 [
  "teile/a2-szene.js",
  " ABC(i), u: o.satz, of: (mit ? STUNDEN.rechne(zw, o.wahl).off - voll + a.anf.verl : o.off + a.anf.verl) / ",
  " ABC(i), u: o.satz, of: (T ? T.off - ger : o.off + a.anf.verl) / "
 ],
 [
  "stunden.js",
  " 'Schicht', 'Schichten')} ohne Vorschlag`)).join('. ') + '.';",
  " 'Schicht', 'Schichten')}, dafür gibt es keinen Vorschlag${(g => (g.size === 1 && ![...g][0].startsWith('Grund nicht') ? ': ' + [...g][0] : g.size > 1 ? ': Die Gründe stehen unter „Schicht für Schicht“' : ''))(new Set(T.l.filter(q => q.rest && q.restArt === a).map(q => q.grund.replace(/^Kein Vorschlag: /, '').replace(/\\.+$/, ''))))}`)).join('. ') + '.';"
 ],
 [
  "stunden.js",
  "  /* der Rest in einem Satz je Grund */\n",
  "  /* Schritte des Plans für Schichten, die nicht in dieser Liste stehen (meist: nächste Woche). Sie zählen oben nie mit, stehen aber da, sonst fehlen sie. */\n  function danachT(T, wahl) {\n    const l = L(wahl).filter(s => !T.l.some(q => q.id === s.id)); if (!l.length) return ''; const so = RECHNER.stand().sonntag, spaeter = l.every(s => KERN.tagVon(s.von) > so), min = l.reduce((n, s) => n + s.min, 0);\n    return `<p class=\"kleinp\" data-danach=\"${min}\">${spaeter ? 'Für die Zeit nach Sonntag' : 'Für andere Schichten'} enthält der Plan noch ${d(min)} in ${zahl(l.length, 'Schicht', 'Schichten')}. Sie zählen oben nicht mit.</p>`;\n  }\n  /* Was die App in dieser Woche schon als gefährdet führt: dieselbe Zählung wie „in Gefahr“ im Überblick (UEBER.lage). Ohne sie hieße es „Ja“, obwohl ein Auto, ein Bett oder Material fehlt. Was in dieser Probe schon gesichert ist, zählt nicht mehr dazu. */\n  function gefahr() {\n    const A = UEBER.lage(); if (!A) return null; const eo = ZUSATZ.kern.eo || {}, ok = new Set(genommen(null).filter(q => q.stand === 'gesichert').map(q => eo[q.id])), rot = A.rot.filter(s => !(s.d >= 0 && ok.has(s.d))), n = rot.length, g = A.gelb.length, e = rot[0], gr = e ? e.gr || 'nicht vollständig' : '';\n    return { rot, n, gelb: g, erst: e, gr, satz: n === 1 ? `1 Schicht ist in Gefahr: „${e.bn}“, ${gr}` : n ? `${n} Schichten sind in Gefahr, zuerst „${e.bn}“: ${gr}` : g ? `${zahl(g, 'Schicht hat', 'Schichten haben')} noch keine Zusage` : '' };\n  }\n  /* der Rest in einem Satz je Grund */\n"
 ],
 [
  "stunden.js",
  "  return { jeBau, rechne, streifen,",
  "  return { gefahr, danachT, jeBau, rechne, streifen,"
 ],
 [
  "motoren-vorn.js",
  "chicht' : 'Schichten') : da('ruhig', 'Ja', 'jede Schicht ist besetzt und machbar'); },",
  "chicht' : 'Schichten') : (G => (!G ? fehlt('Stand der Schichten nicht gelesen') : G.n ? da('ruft', 'Nein', G.n === 1 ? `1 Schicht: ${G.gr}` : `${G.n} Schichten, zuerst: ${G.gr}`) : G.gelb ? da('ruhig', DE(G.gelb), 'noch ohne Zusage', G.gelb === 1 ? 'Schicht' : 'Schichten') : da('ruhig', 'Ja', 'jede Schicht ist besetzt und machbar')))(STUNDEN.gefahr()); },"
 ],
 [
  "motoren-vorn.js",
  "e(w); if (!w.lage.d.off) return da('ruhig', '0', 'offen. Kein Plan ist nötig.', 'Std.'); const k = KOMB()[0]; if ",
  "e(w); if (!w.lage.d.off) { const G = STUNDEN.gefahr(); return !G ? fehlt('Stand der Schichten nicht gelesen') : G.n ? da('ruft', DE(G.n), `in Gefahr: ${G.gr}`, G.n === 1 ? 'Schicht' : 'Schichten') : da('ruhig', '0', 'offen. Kein Plan ist nötig.', 'Std.'); } const k = KOMB()[0]; if "
 ],
 [
  "motoren-wissen.js",
  "\n  /* die offene Bedingung, die zuerst geklärt sein muss */\n",
  "\n  /* Keine Stunde ist offen, und trotzdem hält etwas eine Schicht auf (Auto, Bett, Material) oder eine Zusage fehlt: Dann ist etwas zu tun */\n  const gefahrTun = gut => { const G = STUNDEN.gefahr(); if (!G) return 'Sieh im Wochenplan nach: Der Stand der Schichten ist nicht gelesen'; if (!G.n) return G.gelb ? `Hol die Zusagen für ${zahl(G.gelb, 'Schicht', 'Schichten')}.${dran('Einsatzleitung')}` : gut; const f = FALL.find(q => q.id === G.erst.f), h = f ? (f.f.lage || {}).wer || f.wer : ''; return `Klär „${G.erst.bn}“: ${G.gr}, ${G.erst.von <= J() ? 'die Schicht läuft schon' : fr(G.erst.von)}.${danach(G.n - 1)}${dran(h || 'Einsatzleitung')}`; };\n  /* die offene Bedingung, die zuerst geklärt sein muss */\n"
 ],
 [
  "motoren-wissen.js",
  "() : [])], tun: !d.off ? 'Nichts, es geht auf' : k ? klaeren(k) : 'Kein",
  "() : [])], tun: !d.off ? gefahrTun('Nichts, es geht auf') : k ? klaeren(k) : 'Kein"
 ],
 [
  "motoren-wissen.js",
  "e.d.off) return { weiss: 'Jede Schicht ist besetzt', fehlt: NG(w.ng), tun: 'Kein Plan ist nötig', seit: gerechnet() }; co",
  "e.d.off) return { weiss: (G => (G && G.n ? G.satz : 'Jede Schicht ist besetzt'))(STUNDEN.gefahr()), fehlt: NG(w.ng), tun: gefahrTun('Kein Plan ist nötig'), seit: gerechnet() }; co"
 ],
 [
  "teile/b9-sim.js",
  "ePlan = offJ > 0 && !KB, urteil = fehlN || ohnePlan ? 'nein' : offN || offJ > 0 ? 'vorbehalt'",
  "ePlan = offJ > 0 && !KB, GF = STUNDEN.gefahr(), urteil = fehlN || ohnePlan ? 'nein' : offN ? 'vorbehalt' : GF && GF.n ? 'nein' : !GF || GF.gelb || offJ > 0 ? 'vorbehalt'"
 ],
 [
  "teile/b9-sim.js",
  " ' retten' : '') : '') + '.' : 'Nein: ' + (fehlN ? zahl(fehlN, 'Bedi",
  " ' retten' : '') : '') + (offN || offJ ? '' : GF ? GF.satz : 'Der Stand der Schichten ist nicht gelesen') + '.' : 'Nein: ' + (!fehlN && !ohnePlan ? GF.satz : fehlN ? zahl(fehlN, 'Bedi"
 ],
 [
  "teile/b9-sim.js",
  "urn kopfP(!w.lage.d.off ? 'Diese Woche ist jede St",
  "urn kopfP(!w.lage.d.off ? (G => (!G ? 'Diese Woche ist jede Stunde besetzt. Ob etwas die Schichten aufhält, ist nicht gelesen.' : G.satz ? `Diese Woche ist jede Stunde besetzt. Aber: ${G.satz}.` : 'Diese Woche ist jede St"
 ],
 [
  "teile/b9-sim.js",
  "t. Es ist nichts zu tun.' : !k ? 'Kein Plan rettet",
  "t. Es ist nichts zu tun.'))(STUNDEN.gefahr()) : !k ? 'Kein Plan rettet"
 ],
 [
  "teile/b9-sim.js",
  "UNDEN.streifen(TP, 'plan') + STUNDEN.herkunft(TP, ",
  "UNDEN.streifen(TP, 'plan') + STUNDEN.danachT(TP, ANFAHRT.alle(k.x)) + STUNDEN.herkunft(TP, "
 ],
 [
  "teile/b9-sim.js",
  "rettet eine Stunde.') : 'Diese Woche ist jede Stunde besetzt. Es ist nichts zu tun.'}</strong>${(w.ohne ? ",
  "rettet eine Stunde.') : 'Im Wochenplan ist keine Stunde offen.'}</strong>${(w.ohne ? "
 ]
]
d = sys.argv[1]; txt = {}; fehlt = []; neu = 0
for f, a, b in T:
    s = txt.setdefault(f, open(os.path.join(d, f), encoding='utf8').read())
    if b in s: continue
    if s.count(a) != 1: fehlt.append((f, s.count(a), a[:90])); continue
    txt[f] = s.replace(a, b); neu += 1
if fehlt: print('Nichts geschrieben. Diese Stellen passen nicht:'); [print(' ', *x) for x in fehlt]; sys.exit(1)
for f, s in txt.items(): open(os.path.join(d, f), 'w', encoding='utf8').write(s)
print(neu, 'Stellen neu,', len(T) - neu, 'schon da')
