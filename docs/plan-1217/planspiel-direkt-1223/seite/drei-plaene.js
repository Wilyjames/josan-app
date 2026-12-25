/* ---------- Neue Baustelle: Plan A, B oder C (ZWILLING-SMART-4, 25.12.2026) ----------
   Die drei Pläne rechnet und zeigt die App (josan-app, zielPlan1224): eine Rechnung, ein „Ja“, ein „Rückgängig“. Die Stadt bittet sie nur, die Seite zu öffnen.
   Ohne die Marke der App (Schalter aus, ältere App, Vorführung) gibt es den Knopf nicht. */
const DREIP = (() => {
  const da = () => { try { return window.parent !== window && window.parent.location.origin === location.origin && sessionStorage.getItem('josan-planspiel-drei-plaene-an') === '1'; } catch (e) { return false; } };
  ACT.dreiPlaene = () => { if (!da()) return; zuF(); parent.postMessage({ kanal: 'josan-planspiel', v: 1, art: 'drei-plaene-auf', ...(typeof DOSSIER !== 'undefined' && DOSSIER.da() && DOSSIER.plan() ? { dossier: true } : {}) }, location.origin); };
  return { da };
})();
window.DREIP = DREIP;
