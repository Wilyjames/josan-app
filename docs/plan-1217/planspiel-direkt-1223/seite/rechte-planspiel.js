/* ---------- Wer darf was im Planspiel (RECHTE-PLANSPIEL-1223.md) ----------
   Vier Rechte, vom Server gelesen: lesen · simulieren · einstellen · tief (Soll, Abläufe, Schutzregler, Werte der Motoren, Stufen: nur der Administrator).
   Quellen: ZUSATZ.planspielRechte (in den Daten) oder die Nachricht { von: 'josan-app', art: 'rechte', planspiel: {…} } ; die Nachricht ist neuer und gewinnt.
   Die Seite zeigt es nur ; geprüft wird jeder Schritt am Server. Ein geschlossener Knopf ist kein toter Knopf: Er steht nicht da, und oben steht ein Satz. */
const RECHTP = (() => {
  const SATZ = 'Nur ansehen. Freigeben kann der Administrator.', TIEFSATZ = 'stellt der Administrator ein', PFAD = '/planspiel_freigabe';
  let N = null;   /* die letzte Nachricht */
  const rein = q => (q && typeof q === 'object' ? { lesen: q.lesen !== false, simulieren: q.simulieren === true, einstellen: q.einstellen === true, tief: q.tief === true, pfad: PFAD } : null);
  /* Fehlt das Feld: Leitung, Administrator und Einsatzleitung wie bisher, alle anderen lesen. Kennt die Seite das angemeldete Profil nicht (Datei, ältere App), gilt alles wie bisher. */
  const OBEN = ['gf', 'ad'], fehlt = () => { const ich = ZUSATZ.profil && ZUSATZ.profil.ich, k = ich && ich.k, w = k || S.profil, stellt = [...OBEN, 'el'].includes(w); return { lesen: true, simulieren: !k || stellt, einstellen: stellt, tief: OBEN.includes(w), pfad: '' }; };
  const Q = () => N || rein(typeof ZUSATZ !== 'undefined' && ZUSATZ && ZUSATZ.planspielRechte) || fehlt();
  const sim = () => Q().simulieren, ein = () => Q().einstellen, tief = () => Q().einstellen && Q().tief;
  /* Was zu welchem Recht gehört: der Befehl allein (mit jedem Wert) oder genau mit diesem Wert. Ansehen, wählen, aufklappen und vergleichen stehen hier nicht: Das darf jeder. */
  const SIM = ('nehmen ja rueck nzurueck antwort nweiter nbed nklar anSetz anleer anweg probeWeg geldLeer geldWeg ohnePreis kmh kp kf kb ke kette ketteAn wasWaere faelltAus wwArt wwFrist wwZu wwV wwPost wwNimm wwWeg wwGilt wwAend '
    + 'zwDreh zwNach uebung uebS uebA uebG uebW inapp inappG projektVor antw antwAuf apLauf apHand apFrei apZ apJa apNein apSelbst apNeu apStoer apTag apKopie gedAb gedWeg bezugMin bezugSetz bezugFrei bezugVar bezugApp fahrtOhne sim:6 art4:2').split(' ');
  /* Felder der Motoren (motoren-vorn.js), die nur zu einem Regler führen: über den Namen, denn ihr Platz in der Liste wechselt */
  const NURPROBE = / (ändern|festlegen|setzen|proben)$/, felder = () => (typeof MOTV === 'undefined' ? [] : MOTV.FKT.flatMap((l, i) => l.flatMap((f, k) => (NURPROBE.test(f[1]) ? [f[3] || `mvz:${i}:${k}`] : []))));
  const SIMA = () => [...SIM, ...felder()];
  const EINS = 'eStd eStdAlle eStdAus eDreh eWahl eJa eFertig eRueck eLeer eWeg wahlE dreh einstJa einstFertig einstRueck einApp'.split(' '), TIEF = 'eAusf bApp'.split(' ');
  const FSIM = ['geld', 'an', 'zielh', 'deckel', 'zw', 'ww', 'wv'];   /* Felder und Regler, die nur eine Probe ändern */
  const trifft = (l, s) => l.some(q => s === q || s.startsWith(q + ':')), zu = s => (!sim() && trifft(SIMA(), s)) || (!ein() && trifft(EINS, s)) || (!tief() && trifft(TIEF, s));
  const knopfW = l => l.flatMap(q => ['do', 'do-check'].flatMap(a => [`[data-${a}="${q}"]`, `[data-${a}^="${q}:"]`]));
  const wahlS = () => [...(sim() ? [] : [...knopfW(SIMA()), ...FSIM.map(k => `:is(input,select,textarea)[data-${k}]`), '.bahn:has(>[data-do="sim:6"])', '.tun:has([data-do^="nehmen"])>p']), ...(ein() ? [] : knopfW(EINS)), ...(tief() ? [] : knopfW(TIEF))].join(',');
  /* Ausgeblendet wird über eine Regel: So gilt es auch für alles, was die Seite später nachmalt. */
  let BLATT = null, war = null;
  function regel() { const w = wahlS(); if (w === war) return; war = w; try { if (!BLATT) { BLATT = new CSSStyleSheet(); document.adoptedStyleSheets = [...document.adoptedStyleSheets, BLATT]; } BLATT.replaceSync(w ? `:is(${w}),label:has(:is(${w})){display:none!important}` : ''); } catch (e) { /* ohne die Regel hält der Wächter unten */ } }
  /* Der eine Satz im Kopf: nur, wo sonst etwas zu tun wäre */
  function satz() {
    const t = $('tafelR'), f = S.einst ? t.querySelector('.fkt') : null, h = t.querySelector('h2'); if ((!h && !f) || t.querySelector('.nurA-kopf')) return; const w = wahlS(); if (!w || !(S.einst ? !ein() : t.querySelector(w))) return;
    const p = document.createElement('p'); p.className = 'nurA nurA-kopf'; p.innerHTML = ico('lock') + `<span>${SATZ}</span>`; if (f) return f.before(p); let a = h; while (a.nextElementSibling && a.nextElementSibling.matches('p')) a = a.nextElementSibling; a.after(p);
  }
  const setze = q => { N = q ? rein(q) : null; regel(); if (window.FERTIG) { if ($('fenster').open && $('fenster').querySelector(wahlS() || 'x-nichts')) zuF(); if (!sim() && (S.sim === 6 || S.art4 === 2)) { if (S.sim === 6) S.sim = 0; if (S.art4 === 2) S.art4 = 0; } malen({ alles: true }); } };
  function an() {
    const a0 = act, t0 = tafelR; act = s => { if (typeof s === 'string' && zu(s)) return toast(SATZ, null, 'x'); return a0(s); };
    tafelR = oben => { regel(); if (!sim()) { if (S.sim === 6) S.sim = 0; if (S.art4 === 2) S.art4 = 0; } t0(oben); satz(); };
    ACT.rpFrei = () => { const p = Q().pfad; if (tief() && p) GESTEN.hin([p, 'Planspiel: Wer darf was?', 0]); };
    for (const k of ['input', 'change']) document.addEventListener(k, e => { const w = wahlS(); if (w && e.target.matches && e.target.matches(w)) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
    const hoere = d => { if (d && d.art === 'rechte' && 'planspiel' in d) setze(d.planspiel); }; addEventListener('ps-app', e => hoere(e.detail)); regel();
  }
  return { an, sim, ein, tief, zu, setze, SATZ, TIEFSATZ, schloss: () => `<p class="nurA">${ico('lock')}<span>${TIEFSATZ}</span></p>`, freigabe: () => (tief() && Q().pfad ? [['rpFrei', 'Freigabe für Profile', 0, 'lock', 'Wer darf ansehen, simulieren und einstellen?']] : []) };
})();
BEW.push(() => RECHTP.an());
window.RECHTP = RECHTP;
