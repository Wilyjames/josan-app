import re
F='/tmp/claude-0/s/431028195639/scratchpad/final/'
class T:
    def __init__(s,p): s.p=p; s.t=open(F+p,encoding='utf-8').read()
    def r(s,a,b,n=1):
        assert s.t.count(a)==n,(s.p,a[:110],s.t.count(a)); s.t=s.t.replace(a,b); return s
    def w(s): open(F+s.p,'w',encoding='utf-8').write(s.t); print('ok',s.p)
# --- nehmen.js
n=T('nehmen.js')
# b · Nach dem Scheitern einer Bedingung bleibt die Zusage der Person stehen: Daran lag es nicht
n.r("const A = g.verfallen ? ['entfällt', C.rot, 'Der Weg ist verfallen.'] :",
    "const A = g.verfallen ? (ja ? [nein ? 'zum Teil erhalten' : 'erhalten', nein ? C.gelb : C.mint, (P.length === 1 ? name(P[0]) + ' hat' : (nein ? ja + ' von ' : 'alle ') + P.length + ' haben') + ' zugesagt (Probe).' + ((g.raus || []).length ? ' Daran lag es nicht.' : '')] : ['entfällt', C.rot, 'Der Weg ist verfallen.']) :")
n.r("const M = g.verfallen ? ['Machbarkeit', 'entfällt', C.soft, 'Es gibt keine Schicht mehr in diesem Weg.']",
    "const M = g.verfallen ? ((g.raus || []).length ? ['Machbarkeit', 'gescheitert', C.rot, g.raus[g.raus.length - 1].titel + ': ' + g.raus[g.raus.length - 1].was] : ['Machbarkeit', 'entfällt', C.soft, 'Es gibt keine Schicht mehr in diesem Weg.'])")
# d · Tatsache nennen: Die Fahrt zählt in der Ruhezeit nicht mit (eine Regel dafür gibt es in der App nicht)
n.r("const sp = W.filter(s => s.beginn > s.von);",
    "const sp = W.filter(s => s.beginn > s.von), lang = Math.max(0, ...W.flatMap(s => s.bes.map(q => (q.p >= 0 ? KOSTEN.fahrzeit(q.p, s.b) || 0 : 0))));")
n.r("text: 'Ruhezeit und Wochenstunden sind eingehalten.' + (sp.length",
    "text: 'Ruhezeit und Wochenstunden sind eingehalten.' + (lang ? ' Die Fahrt zur Schicht zählt dabei nicht mit (längste: ' + dauerT(lang) + ').' : '') + (sp.length")
# c · Die acht Bedingungen des Rechenkerns kennen Bett, Fahrt und Fahrzeug eines übernommenen Weges nicht: hier kommt dazu, was dort offen ist
n.r("  /* für andere Tafeln: der Stand einer übernommenen Schicht in einem Wort */",
"""  /* Die acht Bedingungen der Woche, wie sie wirklich stehen: Der Rechenkern prüft den Wochenplan; was ein übernommener Weg zusätzlich braucht (Bett, Fahrt, Fahrzeug, Material, Nachweis), kommt hier dazu.
     Eine Bedingung wird dadurch nie besser, nur schlechter: fehlt oder scheitert etwas, ist sie rot; ist etwas offen, ist sie gelb. mehr = die Sätze dazu. */
  const BKEY = { Person: 'person_regel', Zeiten: 'person_regel', Qualifikation: 'einweisung', Weg: 'fahrt', 'Fahrzeug und Plätze': 'fahrzeug', Material: 'material', Unterkunft: 'unterkunft' }, BR = { gut: 0, achtung: 1, rot: 2 };
  function bedMit(bed) {
    const je = new Map();
    for (const g of AN.genommen) { if (g.verfallen || g.ist.length >= 3) continue; const L = lage(g); for (const c of L.offen) { const k = BKEY[c.name]; if (!k) continue; const e = je.get(k) || { d: 'achtung', mehr: [], ids: new Set() }; if (c.z !== 'w') e.d = 'rot'; e.mehr.push(g.kurz + ' · ' + c.titel + ': ' + ZW[c.z] + (c.kurz ? ' (' + c.kurz + ')' : '')); c.ids.forEach(id => e.ids.add(id)); je.set(k, e); } }
    return (bed || []).map(q => { const e = je.get(q.key); if (!e) return q; return { ...q, d: q.d == null || BR[e.d] > BR[q.d] ? e.d : q.d, kern: q.d, mehr: e.mehr, nWeg: e.ids.size }; });
  }
  /* für andere Tafeln: der Stand einer übernommenen Schicht in einem Wort */""")
n.r("wocheTeil, verlust,","wocheTeil, bedMit, verlust,")
# k · Legende: gelb heißt offen, rot heißt fehlt
n.r("${pk(C.gelb, 'Zugesagt, noch nicht machbar', 'Die Person hat Ja gesagt, aber etwas fehlt noch: ein Bett, eine Fahrt, ein Nachweis. Die Abfahrt ist gesperrt.')}",
    "${pk(C.gelb, 'Zugesagt, noch nicht machbar', 'Die Person hat Ja gesagt, aber etwas ist noch zu bestätigen. Fehlt etwas Nötiges (ein Bett, eine Fahrt, ein Nachweis), ist die Marke rot. In beiden Fällen ist die Abfahrt gesperrt.')}")
n.w()
# --- nachweis.js : dieselben acht Bedingungen, mit dem, was den übernommenen Wegen fehlt
a=T('nachweis.js')
a.r("return { w, d, ang, nm, ver, ohne, bedOffen,","return { w, bed: NEHMEN.bedMit(w.bed), d, ang, nm, ver, ohne, bedOffen,")
a.r("const { w, d, ang, nm, ver, ohne, bedOffen, offene, warten, annahmen } = D;","const { w, bed, d, ang, nm, ver, ohne, bedOffen, offene, warten, annahmen } = D;")
a.r("const { w, d, ang, nm, ohne, bedOffen, offene, warten, annahmen } = D;","const { w, bed, d, ang, nm, ohne, bedOffen, offene, warten, annahmen } = D;")
a.r("${w.bed.map(q => zeile(q.d === 'gut' ? 'ok' : q.d === 'rot' ? 'x' : q.d ? 'w' : 'b', q.label, (q.d ? BT[q.d] : 'nicht gelesen') + (q.min ? ' · ' + stdM(q.min) : '') + (q.saetze && q.saetze[0] ? ' · ' + q.saetze[0] : ''))).join('')}",
    "${bed.map(q => zeile(q.d === 'gut' ? 'ok' : q.d === 'rot' ? 'x' : q.d ? 'w' : 'b', q.label, (q.d ? BT[q.d] : 'nicht gelesen') + (q.min ? ' · ' + stdM(q.min) : '') + (q.mehr ? ' · ' + q.mehr.slice(0, 2).join(' · ') + (q.mehr.length > 2 ? ' · und ' + (q.mehr.length - 2) + ' weitere' : '') : q.saetze && q.saetze[0] ? ' · ' + q.saetze[0] : ''))).join('')}")
a.r("...w.bed.map(q => '- ' + q.label + ': ' + (q.d ? BT[q.d] : 'nicht gelesen')),","...bed.map(q => '- ' + q.label + ': ' + (q.d ? BT[q.d] : 'nicht gelesen') + (q.mehr ? ' (' + q.mehr.join('; ') + ')' : '')),")
a.w()
# --- b9-sim.js
b=T('teile/b9-sim.js')
b.r("+ w.bed.map(q => `<button class=\"balken\" data-ort=\"bed.${q.key}\"","+ NEHMEN.bedMit(w.bed).map(q => `<button class=\"balken\" data-bed8=\"${q.key}:${q.d || ''}\" data-ort=\"bed.${q.key}\"")
b.r("${q.min ? ' · ' + stdM(q.min) : ''}</span></button>`).join(''), 'eng')\n      + teil('<h3>Logistik","${q.min ? ' · ' + stdM(q.min) : ''}</span></button>${q.mehr ? `<p class=\"kleinp ${q.d === 'rot' ? 'ro' : 'ge'}\">${q.mehr.slice(0, 3).join(' · ')}${q.mehr.length > 3 ? ' · und ' + (q.mehr.length - 3) + ' weitere' : ''}</p>` : ''}`).join(''), 'eng')\n      + teil('<h3>Logistik")
# j · Vom Ziel her: Machbarkeit der gewählten Schritte, dieselbe Prüfung wie überall
b.r("+ teil('<h3>Der Weg dorthin</h3>' + (q.n.length ? q.n.map(schrittW).join('') :",
    "+ teil('<h3>Der Weg dorthin</h3>' + (q.n.length ? mbZeile({ x: { wahl: q.n, p: k.p, f: k.f, bed: [] } }) + q.n.map(schrittW).join('') :")
# e · Was hält es aus: Angefragtes und noch nicht Machbares ist nicht gedeckt, auch hier nicht
b.r("const o = D.opt[0], d = D.lage.d, nach = o ? o.off : d.off, W5 = R.woche(),","const o = D.opt[0], d = D.lage.d, T4 = NEHMEN.wocheTeil(D), nach = o ? o.off : d.off, W5 = R.woche(),")
b.r("<b>${proz(d.ged, d.gef)}</b><small>gedeckt ohne Handeln</small>","<b>${proz(d.ged - T4.ohne, d.gef)}</b><small>gedeckt ohne Handeln</small>")
b.r("<b>${proz(d.gef - nach, d.gef)}</b><small>gedeckt mit bestem Ersatz</small>","<b>${proz(d.gef - nach - T4.ohne, d.gef)}</b><small>gedeckt mit bestem Ersatz, wenn er zusagt</small>")
b.r("In Stunden: Ohne Handeln bleiben ${stdM(d.ged)} von ${stdM(d.gef)} gedeckt, mit dem besten Ersatz ${stdM(d.gef - nach)}.</p>",
    "In Stunden: Ohne Handeln bleiben ${stdM(d.ged - T4.ohne)} von ${stdM(d.gef)} gedeckt, mit dem besten Ersatz ${stdM(d.gef - nach - T4.ohne)}.${T4.ohne ? ` <b data-nichtsicher=\"${T4.ohne}\">Nicht mitgezählt: ${stdM(T4.ohne)} aus übernommenen Wegen, die erst angefragt, noch nicht machbar oder durch Verspätung verloren sind.</b>` : ''}</p>")
b.r("const deckT = D => { const d = D.lage.d, o = D.opt[0] || null, nach = o ? o.off : d.off; return 'Ohne Handeln gedeckt: ' + stdM(d.ged) + ' von ' + stdM(d.gef) + ' (' + proz(d.ged, d.gef) + '). ' + (o ? 'Bester Ersatz: ' + werT(o) + ', rettet ' + stdM(o.ger) + '. Danach gedeckt: ' + stdM(d.gef - nach) + ' (' + proz(d.gef - nach, d.gef) + '), offen bleiben ' + stdM(nach) + '.'",
    "const ohneV = D => NEHMEN.wocheTeil(D).ohne, unsT = D => { const u = ohneV(D); return u ? ' Dazu ' + stdM(u) + ' aus übernommenen Wegen, noch nicht gesichert.' : ''; };\n      const deckT = D => { const d = D.lage.d, u = ohneV(D), o = D.opt[0] || null, nach = o ? o.off : d.off; return 'Ohne Handeln gedeckt: ' + stdM(d.ged - u) + ' von ' + stdM(d.gef) + ' (' + proz(d.ged - u, d.gef) + ').' + unsT(D) + ' ' + (o ? 'Bester Ersatz: ' + werT(o) + ', rettet ' + stdM(o.ger) + '. Danach gedeckt: ' + stdM(d.gef - nach - u) + ' (' + proz(d.gef - nach - u, d.gef) + '), offen bleiben ' + stdM(nach) + '.'")
b.r("'Gedeckt: ' + stdM(W0.lage.d.ged) + ' von ' + stdM(W0.lage.d.gef) + ' (' + proz(W0.lage.d.ged, W0.lage.d.gef) + '), offen ' + stdM(W0.lage.d.off) + '.')",
    "'Gedeckt: ' + stdM(W0.lage.d.ged - ohneV(W0)) + ' von ' + stdM(W0.lage.d.gef) + ' (' + proz(W0.lage.d.ged - ohneV(W0), W0.lage.d.gef) + '), offen ' + stdM(W0.lage.d.off) + '.' + unsT(W0))")
# f · Der letzte Plan ist grün, wenn auch die Machbarkeit aufgeht, sonst gelb
b.r("traegt = !!oE && !nochBett;","traegt = !!oE && !nochBett, u = ohneV(D), farbeE = !traegt ? C.rot : lg.urteil === 'geht' ? C.mint : C.gelb;")
b.r("`<div class=\"kzeile\" style=\"--t:${traegt ? C.mint : C.rot}\" data-ks=\"ende\" data-traegt=\"${traegt ? 1 : 0}\"","`<div class=\"kzeile\" style=\"--t:${farbeE}\" data-ks=\"ende\" data-traegt=\"${traegt ? 1 : 0}\" data-machbar=\"${lg ? lg.urteil : ''}\"")
b.r("<b>${traegt ? 'Letzter Plan, der trägt: ' + werT(oE) :","<b>${traegt ? 'Letzter Plan, der trägt' + (lg.urteil === 'geht' ? '' : ', unter Vorbehalt') + ': ' + werT(oE) :")
b.r("${traegt ? 'Gedeckt: ' + stdM(d.gef - nach) + ' von ' + stdM(d.gef) + ' (' + proz(d.gef - nach, d.gef) + '), offen bleiben ' + stdM(nach) + '. Letzte Abfahrt","${traegt ? 'Gedeckt: ' + stdM(d.gef - nach - u) + ' von ' + stdM(d.gef) + ' (' + proz(d.gef - nach - u, d.gef) + '), offen bleiben ' + stdM(nach) + '.' + unsT(D) + ' Letzte Abfahrt")
b.r("'Gedeckt bleiben ' + stdM(d.ged) + ' von ' + stdM(d.gef) + ' (' + proz(d.ged, d.gef) + '), offen ' + stdM(d.off) + '.'}</small></span></div>`); } }",
    "'Gedeckt bleiben ' + stdM(d.ged - u) + ' von ' + stdM(d.gef) + ' (' + proz(d.ged - u, d.gef) + '), offen ' + stdM(d.off) + '.' + unsT(D)}</small></span></div>`); } }")
b.r("oE2 && !bettVon(oE2).length ? ['ein Plan trägt noch', C.mint] : ['Sackgasse', C.rot];","oE2 && !bettVon(oE2).length ? (NEHMEN.logistik({ x: oE2 }, null).urteil === 'geht' ? ['ein Plan trägt noch', C.mint] : ['ein Plan trägt noch, unter Vorbehalt', C.gelb]) : ['Sackgasse', C.rot];")
b.r("data-kette=\"${fertig ? (urteil[1] === C.mint ? 'traegt' : 'sackgasse') : 'rechnet'}\"","data-kette=\"${fertig ? (urteil[1] === C.rot ? 'sackgasse' : 'traegt') : 'rechnet'}\"")
b.w()
# --- stand.js : Protokoll mit drei Spalten (Uhrzeit, Punkt, Text)
s=T('stand.js'); s.r("PROT.l.slice().reverse().map(e => `<div class=\"log oz\"","PROT.l.slice().reverse().map(e => `<div class=\"log\""); s.w()
# --- b10-voraus.js
c=T('teile/b10-voraus.js'); c.r("${z.sicher ? 'zugesagt' : z.zugesagt ?","${z.sicher ? 'gesichert' : z.zugesagt ?"); c.w()
# --- test-08 : vor der Abfahrt ist zu klären, was der Einsatz braucht (Annahme in der Probe)
t=T('abnahme/test-08.mjs'); t.r("[0, 30, 0, 0, 0].forEach((spaet) => NEHMEN.weiter(r.index, spaet)); act('zu');","NEHMEN.alleKlaeren(r.index, { frei: true, still: true }); [0, 30, 0, 0, 0].forEach((spaet) => NEHMEN.weiter(r.index, spaet)); act('zu');"); t.w()
