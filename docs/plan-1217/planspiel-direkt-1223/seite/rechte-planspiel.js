/* ---------- Rechte in den Modi: was nicht erlaubt ist, steht nicht da ----------
   Ob jemand darf, sagt allein NURLESEN (nur-lesen.js). Hier steht nur, wie es in Simulation, Vorschau, Autopilot und Einstellen aussieht:
   Knöpfe und Regler, die zu sind, blendet eine Regel aus ; derselbe Befehl von anderswo wird angehalten ; ein Satz im Kopf sagt den Grund ; Tiefes trägt ein kleines Schloss.
   Geprüft wird jeder Schritt am Server. */
const RECHTP = (() => {
  const SATZ = NURLESEN.satz, TIEFSATZ = 'Nur der Administrator', PFAD = '/planspiel_freigabe';
  const sim = () => !NURLESEN.uebernehmen(), ein = () => !NURLESEN.einstellen(), tief = () => ein() && !NURLESEN.tief();
  /* Einfach oder tief? Der erste Teil der Kennung entscheidet, dieselbe Teilung wie in der App (regeln/tiefe.json) und am Server. Was hier nicht steht, ist tief. */
  const EINFACH = new Set(['frist', 'vertretung', 'traeger', 'verteilung', 'betriebswert']), tiefId = id => !EINFACH.has(String(id || '').split('.')[0]);
  /* Was zu welchem Recht gehört: der Befehl allein (mit jedem Wert) oder genau mit diesem Wert. Ansehen, wählen, aufklappen und vergleichen stehen hier nicht: Das darf jeder. */
  const SIM = ('nehmen ja rueck nzurueck antwort nweiter nbed nklar anSetz anleer anweg probeWeg geldLeer geldWeg ohnePreis kmh kp kf kb ke kette ketteAn wasWaere faelltAus wwArt wwFn wwFrist wwZu wwV wwPost wwNimm wwWeg wwGilt wwAend wwTage wwTagNimm wsNimm wsWeg spAuf spWahl spWas spDazu '
    + 'zwDreh zwNach uebung uebS uebA uebG uebW inapp inappG projektVor antw antwAuf apLauf apHand apFrei apZ apJa apNein apSelbst apNeu apStoer apTag apKopie gedAb gedWeg bezugMin bezugSetz bezugFrei bezugVar bezugApp fahrtOhne sim:6 art4:2').split(' ');
  /* Felder der Motoren (motoren-vorn.js), die nur zu einem Regler führen: über den Namen, denn ihr Platz in der Liste wechselt */
  const NURPROBE = / (ändern|festlegen|setzen|proben)$/, felder = () => { try { return MOTV.FKT.flatMap((l, i) => l.flatMap((f, k) => (NURPROBE.test(f[1]) ? [f[3] || `mvz:${i}:${k}`] : []))); } catch (e) { return []; /* beim Laden gibt es die Motoren noch nicht */ } };
  const SIMA = () => [...SIM, ...felder()];
  const EINS = 'empNimm eStd eStdAlle eStdAus eDreh eWahl eJa eFertig eRueck eLeer eWeg wahlE dreh einstJa einstFertig einstRueck einApp'.split(' '), TIEF = 'eAusf bApp'.split(' ');
  const FSIM = ['geld', 'an', 'zielh', 'deckel', 'zw', 'ww', 'wv', 'wwk'];   /* Felder und Regler, die nur eine Probe ändern */
  const trifft = (l, s) => l.some(q => s === q || s.startsWith(q + ':')), zu = s => (!sim() && trifft(SIMA(), s)) || (!ein() && trifft(EINS, s)) || (!tief() && trifft(TIEF, s));
  const knopfW = l => l.flatMap(q => ['do', 'do-check'].flatMap(a => [`[data-${a}="${q}"]`, `[data-${a}^="${q}:"]`]));
  const wahlS = () => [...(sim() ? [] : [...knopfW(SIMA()), ...FSIM.map(k => `:is(input,select,textarea)[data-${k}]`), '.bahn:has(>[data-do="sim:6"])', '.tun:has([data-do^="nehmen"])>p']), ...(ein() ? [] : knopfW(EINS)), ...(tief() ? [] : knopfW(TIEF))].join(',');
  /* Ausgeblendet wird über eine Regel: So gilt es auch für alles, was die Seite später nachmalt. */
  let BLATT = null, war = null;
  function regel() { const w = wahlS(); if (w === war) return; war = w; try { if (!BLATT) { BLATT = new CSSStyleSheet(); document.adoptedStyleSheets = [...document.adoptedStyleSheets, BLATT]; } BLATT.replaceSync(w ? `:is(${w}),label:has(:is(${w})){display:none!important}` : ''); } catch (e) { /* ohne die Regel hält der Wächter unten */ } }
  /* Der eine Satz im Kopf: nur, wo sonst etwas zu tun wäre */
  function satz() {
    const t = $('tafelR'), f = S.einst ? t.querySelector('.fkt') : null, h = t.querySelector('h2'); if ((!h && !f) || t.textContent.includes(SATZ)) return; const w = wahlS(); if (!w || !(S.einst ? !ein() : (S.modus === 2 && !sim() && [0, 1, 3].includes(S.sim)) || t.querySelector(w))) return;
    const p = document.createElement('p'); p.className = 'nurA nurA-kopf'; p.innerHTML = ico('lock') + `<span>${SATZ}</span>`; if (f) return f.before(p); let a = h; while (a.nextElementSibling && a.nextElementSibling.matches('p')) a = a.nextElementSibling; a.after(p);
  }
  /* nach einer Änderung: Was nur zum Probieren da war, geht zu */
  const neuMalen = () => { regel(); if (!window.FERTIG) return; const w = wahlS(); if (w && $('fenster').open && $('fenster').querySelector(w)) zuF(); malen({ alles: true }); };
  const setze = q => { ZUSATZ.planspielRechte = q; neuMalen(); };   /* für die Proben: Rechte, als kämen sie mit den Daten */
  function an() {
    const a0 = act, t0 = tafelR; act = s => { if (typeof s === 'string' && zu(s)) return toast(SATZ, null, 'x'); return a0(s); };
    tafelR = oben => { regel(); if (!sim()) { if (S.sim === 6) S.sim = 0; if (S.art4 === 2) S.art4 = 0; } t0(oben); satz(); };
    ACT.rpFrei = () => { if (tief()) GESTEN.hin([PFAD, 'Planspiel: Wer darf was?', 0]); };
    for (const k of ['input', 'change']) document.addEventListener(k, e => { const w = wahlS(); if (w && e.target.matches && e.target.matches(w)) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
NURLESEN.BEI.push(neuMalen); regel();
  }
  return { an, sim, ein, tief, tiefId, zu, setze, SATZ, TIEFSATZ, schloss: () => `<p class="nurA">${ico('lock')}<span>${TIEFSATZ}</span></p>`, freigabe: () => (tief() ? [['rpFrei', 'Freigabe für Profile', 0, 'lock', 'Wer darf ansehen, simulieren und einstellen?']] : []) };
})();
BEW.push(() => RECHTP.an());
window.RECHTP = RECHTP;
