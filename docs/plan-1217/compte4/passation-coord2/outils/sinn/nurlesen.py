import sys
def ers(f, *paare):
    t=open(f,encoding='utf-8').read()
    for a,b in paare:
        n=t.count(a); assert n==1,(f,n,a[:80]); t=t.replace(a,b)
    open(f,'w',encoding='utf-8').write(t); print(f,len(paare))
# 1 · wer.js: eine Stelle sagt, wer nur ansieht, und eine Tür hält dahinter zu
ers('wer.js',
("const WER = (() => {",
"""/* ---------- Nur ansehen ----------
   Auftrag vom 23.12.2026, 14:53 (Vertrag: RECHTE-PLANSPIEL-1223.md): Jedes Profil des Büros liest das ganze Planspiel. Übernehmen und einstellen dürfen Administrator, Geschäftsführung und Einsatzleitung.
   Es zählt das angemeldete Konto (profil.ich), nicht die gewählte Ansicht. Gibt die App dort ein Recht mit (planspiel: { simulieren, einstellen }), gilt dieses. Sonst: die drei Profile, und jedes andere erst mit der Marke der App.
   Ohne „ich“ (Entwurf) bleibt alles offen. Ob wirklich etwas gespeichert wird, prüft immer der Server. */
const NURLESEN = (() => {
  const MARKE = { simulieren: 'josan-planspiel-geste-an', einstellen: 'josan-planspiel-einstellen-an' }, an = k => { try { return sessionStorage.getItem(k) === '1'; } catch (e) { return false; } };
  const zu = art => { const i = ZUSATZ.profil && ZUSATZ.profil.ich; if (!i) return false; const r = i.planspiel && i.planspiel[art]; return typeof r === 'boolean' ? !r : !['gf', 'ad', 'el'].includes(i.k) && !an(MARKE[art]); };
  const uebernehmen = () => zu('simulieren'), einstellen = () => zu('einstellen'), satz = 'Nur ansehen. Freigeben kann der Administrator.';
  /* Die Knöpfe fehlen schon in der Tafel ; käme ein Aufruf trotzdem an (Tasten, Suche), tut er nichts und sagt den Grund. */
  const TUER = { nehmen: uebernehmen, ja: uebernehmen, anSetz: uebernehmen, ketteAn: uebernehmen, wahlE: einstellen, dreh: einstellen, einstJa: einstellen, einstFertig: einstellen, eStd: einstellen, eStdAlle: einstellen, eDreh: einstellen, eWahl: einstellen, eAusf: einstellen, eJa: einstellen, eFertig: einstellen };
  return { uebernehmen, einstellen, satz, hinweis: `<p class="kleinp" data-nurlesen>${satz}</p>`, haelt: a => Object.hasOwn(TUER, a) && TUER[a]() };
})();
const WER = (() => {"""),
("act = s => { frisch = false; const [a, v] = s.split(':'), r = actRoh(s);",
 "act = s => { frisch = false; const [a, v] = s.split(':'); if (NURLESEN.haelt(a)) return toast(NURLESEN.satz); const r = actRoh(s);"))
# 2 · Simulation
ers('teile/b9-sim.js',
("kn('nehmen', VORS(iO) + ' übernehmen', 'check', 'haupt', o ? '' : 'disabled'), jaWort = fest ? '' : inApp ?",
 "NURLESEN.uebernehmen() ? '' : kn('nehmen', VORS(iO) + ' übernehmen', 'check', 'haupt', o ? '' : 'disabled'), jaWort = fest ? '' : NURLESEN.uebernehmen() ? NURLESEN.satz + (ziel == null ? '' : ` In der App: <button class=\"mini simweg\" data-do=\"simapp:${ziel}\">${ZUSATZ.gesten.z[ziel][1]}${ico('next')}</button>`) : inApp ?"),
("ende(kn('nehmen', 'Diese Schritte übernehmen', 'check', 'haupt', q.n.length ? '' : 'disabled'))",
 "ende(NURLESEN.uebernehmen() ? NURLESEN.hinweis : kn('nehmen', 'Diese Schritte übernehmen', 'check', 'haupt', q.n.length ? '' : 'disabled'))"),
("kn('nehmenZeig:' + AN.genommen.indexOf(g), 'Stand ansehen', 'next') : kn('nehmen', 'Nach Bestätigung übernehmen', 'check')) : '')",
 "kn('nehmenZeig:' + AN.genommen.indexOf(g), 'Stand ansehen', 'next') : NURLESEN.uebernehmen() ? NURLESEN.hinweis : kn('nehmen', 'Nach Bestätigung übernehmen', 'check')) : '')"),
("${kn('anSetz:' + (p.art === 'fahrzeug' ? 'fz' : 'aus') + ':' + p.i, 'Als Annahme übernehmen', 'sim', 'neben')}",
 "${NURLESEN.uebernehmen() ? '' : kn('anSetz:' + (p.art === 'fahrzeug' ? 'fz' : 'aus') + ':' + p.i, 'Als Annahme übernehmen', 'sim', 'neben')}"))
ers('krise.js',("ende(kn('ketteAn', 'Als Annahmen übernehmen',","ende((NURLESEN.uebernehmen() ? (() => '') : kn)('ketteAn', 'Als Annahmen übernehmen',"))
# 3 · Einstellen je Haus: Werte lesen, nichts drehen
ers('teile/b11-einst.js',
("<h2>Einstellen</h2><p>${h.n}. Du siehst die Wirkung, bevor etwas gilt.${E.m ?",
 "<h2>${NURLESEN.einstellen() ? 'Einstellungen' : 'Einstellen'}</h2><p>${h.n}. ${NURLESEN.einstellen() ? NURLESEN.satz : 'Du siehst die Wirkung, bevor etwas gilt.'}${E.m ?"),
("<p>${q[1]}</p>${q[14] ? op.length ?", "<p>${q[1]}</p>${NURLESEN.einstellen() ? `<p><b>${q[5]}</b></p>` : q[14] ? op.length ?"),
("${E.l.length ? kn('einstJa', 'Übernehmen', 'check', 'haupt', Object.keys(e).length ? '' : 'disabled') : ''}${kn('einstZu', 'Nichts ändern', 'back', 'neben')}",
 "${E.l.length && !NURLESEN.einstellen() ? kn('einstJa', 'Übernehmen', 'check', 'haupt', Object.keys(e).length ? '' : 'disabled') : ''}${kn('einstZu', NURLESEN.einstellen() ? 'Zurück' : 'Nichts ändern', 'back', 'neben')}"))
ers('autopilot.js',("kn('einstAlle:4', 'Stufen einstellen', 'gear')","kn('einstAlle:4', NURLESEN.einstellen() ? 'Stufen ansehen' : 'Stufen einstellen', 'gear')"))
ers('teile/d1-fenster.js',("[['Vorschläge vergleichen und übernehmen',","[[NURLESEN.uebernehmen() ? 'Vorschläge vergleichen' : 'Vorschläge vergleichen und übernehmen',"))
