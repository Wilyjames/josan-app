/* ---------- RUHE, der Schalter (zwilling:ruhe_1224): Die App legt vor dem ersten Bild die Marke josan-planspiel-ruhe-an (planspielFassung/ruheMarke.js), oder die Daten sagen ZUSATZ.ruhe === true. Ohne beides bleibt die Seite genau, wie sie war ----------
   Diese Datei steht früh, weil schon Karte und Überblick fragen. Die ruhige Seite selbst: ruhe.js (Schreibtisch, JUMEAU-1) und ruhe-telefon.js (Telefon, MA-TELEFON). */
const RUHE = (() => {
  const marke = () => { try { return sessionStorage.getItem('josan-planspiel-ruhe-an') === '1'; } catch (e) { return false; } };
  const Z = typeof ZUSATZ !== 'undefined' && ZUSATZ ? ZUSATZ : {}, an = marke() || Z.ruhe === true || !!(Z.kern && Z.kern.ruhe === true), T = matchMedia('(max-width:950px)');
  const W = ['Ziel', 'Machbar', 'Folgen', 'Bester Plan', 'Belastung', 'Was kommt', 'Kosten', 'Gelernt', 'Autopilot'];
  if (an) document.documentElement.classList.add('ruhe');
  return { an, tel: () => an && T.matches, wort: i => (an ? W[i] : ''),
    weg: () => false /* true = dieses Schild bleibt von Weitem weg */, karte: () => 1 /* so viel größer liegt die Stadt */, oben: () => 62 /* Platz der Zahlen am Telefon */ };
})();
