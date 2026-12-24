/* provisorisch, kommt von JUMEAU-1 */
const RUHE = (() => {
  let an = false; try { an = sessionStorage.getItem('josan-planspiel-ruhe-an') === '1'; } catch (e) { /* ohne Ablage: wie bisher */ }
  document.documentElement.classList.toggle('ruhe', an);
  const W = ['Ziel', 'Machbar', 'Folgen', 'Bester Plan', 'Belastung', 'Was kommt', 'Kosten', 'Gelernt', 'Autopilot'];
  const T = matchMedia('(max-width:950px)');
  return { an, tel: () => an && T.matches, wort: i => (an ? W[i] : ''), weg: () => false, karte: () => 1, oben: () => 62 };
})();
