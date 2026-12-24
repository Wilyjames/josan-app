// ============================================================
//  DER ZWILLING LÖST · EINE PERSON FEHLT, DIE TÜREN (ZWILLING-SMART-2, 24.12.2026). Contrat : vertrag.js. Der Motor und die Hand : modules/zwillingFolgen/ersatzLoesen.js.
//  Der Knopf hat einen Namen gezeigt : genau diese Person kommt (`kennung`). Geht sie nicht mehr, wird niemand anderes heimlich eingesetzt, der Grund steht da.
// ============================================================
import { ERSATZ_TUER, ersatzWissenSetzen } from "./u-ersatz.js";
import { nichts, uhr, viele } from "./vertrag.js";

const L = (x) => (Array.isArray(x) ? x : []), motor = () => import("../../../modules/zwillingFolgen/ersatzLoesen.js");
const UNGELESEN = "Der Plan ist gerade nicht gelesen. Es wurde nichts geändert.";
const DING = (d) => (typeof d === "object" && d ? d : { id: String(d) });
const wegeFuer = (M, ursache, dinge) => (ursache === "doppelt" ? M.doppeltWege(dinge) : M.ersatzWege(dinge));

/** Liest und rechnet nur : die Namen für die Knöpfe. */
async function wissen({ ursache, dinge }) { const M = await motor(), l = L(dinge).map(DING), r = await wegeFuer(M, ursache, l); if (r) ersatzWissenSetzen(ursache, r.je); return { gelesen: !!r }; }

async function einsetzen({ ursache, dinge }, wer) {
  const M = await motor(), l = L(dinge).map(DING), r = await wegeFuer(M, ursache, l.map(({ kennung, ...d }) => d)); if (!r) return nichts(l, UNGELESEN);   // eslint-disable-line no-unused-vars
  const auf = [], nicht = [];
  for (const d of l) { const x = r.je[d.id] || {}, w = d.kennung ? L(x.wege).find((y) => y.kennung === d.kennung) : L(x.wege)[0]; if (w) auf.push({ ding: d.id, weg: w }); else nicht.push([d.id, x.grund || "Der Plan hat sich geändert, diese Lösung passt nicht mehr. Es wurde nichts eingetragen."]); }
  if (!auf.length) return { getan: [], nicht, text: (nicht[0] || [])[1] || UNGELESEN, zurueck: null };
  const e = await M.wegeTun(auf), namen = [...new Set(e.eingesetzt.map((p) => p.name))], bleibt = auf.filter((a) => e.getan.includes(a.ding)).reduce((s, a) => s + (a.weg.rest || 0), 0); ersatzWissenSetzen(ursache, null);
  const alle = [...nicht, ...e.nicht], ganz = namen.length && e.eingesetzt.every((p) => p.gesendet), worte = [namen.length ? `${namen.length === 1 ? namen[0] : viele(namen.length, "Person", "Personen")} eingesetzt${ganz ? " und informiert" : ""}${L(e.dazu).length ? `, ${e.dazu.join(" und ")} eingetragen` : ""}, ${uhr(wer.jetzt)}` : e.getan.length ? `Schon eingetragen, ${uhr(wer.jetzt)}` : (alle[0] || [])[1] || "Nichts eingetragen", ...e.hinweise, bleibt ? viele(bleibt, "Schicht bleibt", "Schichten bleiben") + " noch offen" : ""].filter(Boolean);
  return { getan: e.getan, nicht: alle, text: worte.map((t) => t.replace(/\.$/, "")).join(". "), namen, zurueck: e.ergebnisse.length ? { porte: ERSATZ_TUER.ZURUECK, args: { dinge: e.getan, ergebnisse: e.ergebnisse, eingesetzt: e.eingesetzt } } : null };
}
async function zurueck({ dinge, ergebnisse, eingesetzt }, wer) {
  const nein = await (await motor()).wegeZurueck({ ergebnisse, eingesetzt }); ersatzWissenSetzen("", null);
  return nein.length ? { getan: [], nicht: L(dinge).map((d) => [d, nein[0]]), text: nein[0], zurueck: null } : { getan: L(dinge), nicht: [], text: `Zurückgenommen, ${uhr(wer.jetzt)}`, zurueck: null };
}
export const TUEREN = Object.freeze({ [ERSATZ_TUER.WISSEN]: wissen, [ERSATZ_TUER.EINSETZEN]: einsetzen, [ERSATZ_TUER.ZURUECK]: zurueck });
