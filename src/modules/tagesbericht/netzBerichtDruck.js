// ============================================================
//  NETZ-STEUERUNG · « Drucken » du Simulationsbericht (M9, 01.12 netz-simulationsbericht-2 (3)).
//  M10 (04.12) lot P-2 (q4) : sorti TEL QUEL de components/NetzSteuerung.jsx (règle eslint react-refresh/only-export-components :
//  un .jsx n'exporte que des composants) — aucun changement de rendu ni de comportement (mêmes octets de style, même id).
// ============================================================
// M9 (01.12) netz-simulationsbericht-2 (3) : « Drucken » n'imprime QUE le rapport — une feuille <style> posée le temps de
// l'impression (retirée à « afterprint » ou au prochain « Drucken »), portée par html[data-netz-druck] : tout le reste est masqué,
// le défilement horizontal est levé, A4 paysage (hier : window.print() de toute la page, table coupée par overflowX).
// 23.12.2026 : seul le rapport garde une place (`visibility` seul laissait des pages blanches) ; titres de colonnes debout, entiers.
export const DRUCK_STIL_ID = "netz-bericht-druckstil";
export const DRUCK_STIL = `@media print {
  @page { size: A4 landscape; margin: 10mm; }
  html[data-netz-druck] body * { visibility: hidden !important; }
  html[data-netz-druck] [data-netz-druck-bereich], html[data-netz-druck] [data-netz-druck-bereich] * { visibility: visible !important; }
  html[data-netz-druck] [data-netz-druck-bereich] { position: absolute !important; left: 0 !important; top: 0 !important; width: 100% !important; }
  html[data-netz-druck] [data-netz-druck-aus] { display: none !important; }
  html[data-netz-druck] [data-netz-druck-scroll] { overflow: visible !important; max-width: none !important; }
  html[data-netz-druck] [data-netz-druck-bereich] table { font-size: 8pt !important; width: 100% !important; }
  html[data-netz-druck] [data-netz-druck-bereich] th, html[data-netz-druck] [data-netz-druck-bereich] td { white-space: normal !important; padding: 1px 3px !important; }
  html[data-netz-druck] [data-netz-druck-bereich] tr { break-inside: avoid; }
  html[data-netz-druck] [data-netz-druck-bereich] thead { display: table-header-group; }
  html[data-netz-druck] [data-netz-druck-bereich] table { table-layout: auto !important; }
  html[data-netz-druck] [data-netz-druck-bereich] :is(th, td, tr) { height: auto !important; min-height: 0 !important; min-width: 0 !important; letter-spacing: 0 !important; hyphens: none !important; text-transform: none !important; }
  html[data-netz-druck] [data-netz-druck-bereich] thead th { writing-mode: vertical-rl; white-space: nowrap !important; text-align: left; vertical-align: middle; }
  html[data-netz-druck] [data-netz-druck-bereich] tbody th { white-space: nowrap !important; }
  @supports selector(:has(*)) {
    html[data-netz-druck] body *:not(:has([data-netz-druck-bereich])):not([data-netz-druck-bereich]):not([data-netz-druck-bereich] *) { display: none !important; }
    html[data-netz-druck] body *:has([data-netz-druck-bereich]) { display: block !important; position: static !important; height: auto !important; min-height: 0 !important; max-height: none !important; overflow: visible !important; margin: 0 !important; padding: 0 !important; border: 0 !important; transform: none !important; }
    html[data-netz-druck] [data-netz-druck-bereich] { position: static !important; }
  }
}`;
export function druckEnde() {
  if (typeof document === "undefined") return;
  document.documentElement.removeAttribute("data-netz-druck");
  const alt = document.getElementById(DRUCK_STIL_ID);
  if (alt) alt.remove();
}
export const drucken = () => {
  if (typeof window === "undefined" || typeof window.print !== "function") return;
  if (typeof document !== "undefined" && document.head && document.documentElement) {
    druckEnde();
    const stil = document.createElement("style");
    stil.id = DRUCK_STIL_ID;
    stil.textContent = DRUCK_STIL;
    document.head.appendChild(stil);
    document.documentElement.setAttribute("data-netz-druck", "bericht");
    if (typeof window.addEventListener === "function") window.addEventListener("afterprint", druckEnde, { once: true });
  }
  window.print();
};
