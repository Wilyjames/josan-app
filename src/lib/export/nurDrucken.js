// ============================================================
//  NUR DIESEN TEIL DRUCKEN (S1, 23.12.2026). « Rechenweg drucken » druckte die ganze Projektierung : window.print() nimmt immer die Seite.
//  Ici : l'élément reçoit une marque, tout ce qui n'est ni lui ni ses parents est retiré du papier, et tout est rendu après. L'écran ne change jamais (@media print).
// ============================================================
export const NUR_STIL_ID = "nur-drucken-stil", NUR_TEIL = "data-nur-druck", NUR_SEITE = "data-nur-druck-laeuft";
export const NUR_STIL = `@media print{
 @page{size:A4;margin:14mm}
 html[${NUR_SEITE}] body *:not(:has([${NUR_TEIL}])):not([${NUR_TEIL}]):not([${NUR_TEIL}] *){display:none!important}
 html[${NUR_SEITE}] body *:has([${NUR_TEIL}]){display:block!important;position:static!important;height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important;margin:0!important;padding:0!important;border:0!important;transform:none!important;box-shadow:none!important;background:none!important}
 html[${NUR_SEITE}] [${NUR_TEIL}]{position:static!important;margin:0!important;border:0!important;box-shadow:none!important}
 html[${NUR_SEITE}] [${NUR_TEIL}] .table-scroll{overflow:visible!important}
 html[${NUR_SEITE}] [${NUR_TEIL}] :is(tr,li,.kpi){break-inside:avoid}
 html[${NUR_SEITE}] [${NUR_TEIL}] :is(td,th){white-space:normal!important;overflow-wrap:break-word}
}`;
export function nurDruckenEnde(doc = document) {
  doc.documentElement.removeAttribute(NUR_SEITE);
  for (const e of doc.querySelectorAll(`[${NUR_TEIL}]`)) e.removeAttribute(NUR_TEIL);
  const alt = doc.getElementById(NUR_STIL_ID); if (alt) alt.remove();
}
/** Druckt nur `teil`. Ohne Element (nicht gefunden) : wie bisher die ganze Seite. */
export function nurDrucken(teil) {
  if (typeof window === "undefined" || typeof window.print !== "function") return;
  if (teil && typeof document !== "undefined" && document.head) {
    nurDruckenEnde();
    const stil = document.createElement("style"); stil.id = NUR_STIL_ID; stil.textContent = NUR_STIL; document.head.appendChild(stil);
    teil.setAttribute(NUR_TEIL, ""); document.documentElement.setAttribute(NUR_SEITE, "");
    window.addEventListener("afterprint", () => nurDruckenEnde(), { once: true });
  }
  window.print();
}
