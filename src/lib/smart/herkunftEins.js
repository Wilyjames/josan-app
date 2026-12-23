// S4-VERBUNDEN · 23.12.2026 — LA PROVENANCE D'UN COMPTE SIMPLE, dans la forme que le volet « Warum? » (Herkunft.jsx) montre déjà. PUR.
// Comme herkunft.js : rien n'est recalculé, l'appelant donne le nombre AFFICHÉ, ses sources et ce qu'elles ont répondu.
// `gelesen` : true, false, ou null (pas demandé). Aucune source lue : pas de nombre, et le motif.
import { HERKUNFT_STAND, HERKUNFT_GRUND } from "./herkunft.js";

export function herkunftEins({ regel, wert = null, einheit = null, quellen = [], rechnung = [], datum = null, tabelle = null } = {}) {
  if (!regel || !quellen.length) return null;
  const q = quellen.map((x) => ({ name: x.name, gelesen: x.gelesen === null || x.gelesen === undefined ? null : !!x.gelesen, zahl: x.zahl ?? null, zeit: x.zeit || null }));
  const gefragt = q.filter((x) => x.gelesen !== null), ja = gefragt.filter((x) => x.gelesen).length;
  const stand = !ja ? HERKUNFT_STAND.NICHT_GEMESSEN : ja === gefragt.length ? HERKUNFT_STAND.GEMESSEN : HERKUNFT_STAND.TEILWEISE;
  return { art: "zaehlung", wert: ja ? wert : null, einheit, regel, quellen: q, stand, datum, tabelle,
    rechnung: ja ? rechnung.map((r) => ({ text: r.text, zahl: r.zahl ?? null, ...(r.euro ? { euro: true } : {}) })) : [], grund: ja ? null : HERKUNFT_GRUND.NICHT_GELESEN };
}
