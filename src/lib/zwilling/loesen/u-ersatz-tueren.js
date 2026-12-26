// ============================================================
//  DER ZWILLING LÖST · EINE PERSON FEHLT, DIE TÜREN (ZWILLING-SMART-2, 24.12.2026). Contrat : vertrag.js. Der Motor und die Hand : modules/zwillingFolgen/ersatzLoesen.js.
//  Der Knopf hat einen Namen gezeigt : genau diese Person kommt (`kennung`). Geht sie nicht mehr, wird niemand anderes heimlich eingesetzt, der Grund steht da.
// ============================================================
import { ERSATZ_TUER, ersatzWissenSetzen, wissenVon } from "./u-ersatz.js";
import { nichts, uhr, viele } from "./vertrag.js";
import { werDaZeichen } from "../../verfuegbarkeit/nummer1226.js";

const L = (x) => (Array.isArray(x) ? x : []), motor = () => import("../../../modules/zwillingFolgen/ersatzLoesen.js");
const UNGELESEN = "Der Plan ist gerade nicht gelesen. Es wurde nichts geändert.";
const DING = (d) => (typeof d === "object" && d ? d : { id: String(d) });
const wegeFuer = (M, ursache, dinge) => (ursache === "doppelt" ? M.doppeltWege(dinge) : M.ersatzWege(dinge));

const anders = (w) => `Der Plan hat sich inzwischen geändert, diese Lösung passt nicht mehr. Es wurde nichts eingetragen. Neu gerechnet: ${w.namen.length < 3 ? w.namen.join(" und ") : `${w.namen[0]} und ${w.namen.length - 1} weitere`} ${w.namen.length === 1 ? "ist" : "sind"} frei, ein Druck genügt.`;
/** Bett oder Fahrt ging nicht, der Plan steht : der Knopf führt genau dorthin, wo der Rest eingetragen wird. */
const NACHHOLEN = { unterkunft: "Unterkunft öffnen", fahrgemeinschaft: "Fahrgemeinschaft öffnen" }, nachholen = (e) => { const p = L(e.nachholen).find((x) => NACHHOLEN[x]); return p ? { oeffnen: { text: NACHHOLEN[p], view: p } } : {}; };
/** Liest und rechnet nur : die Namen für die Knöpfe. */
async function wissen({ ursache, dinge }) { const M = await motor(), l = L(dinge).map(DING), z = werDaZeichen(), r = await wegeFuer(M, ursache, l); if (r) ersatzWissenSetzen(ursache, r.je, z); return { gelesen: !!r }; }

async function einsetzen({ ursache, dinge }, wer) {
  const M = await motor(), l = L(dinge).map(DING), r = await wegeFuer(M, ursache, l.map(({ kennung, ...d }) => d)); if (!r) return nichts(l, UNGELESEN);   // eslint-disable-line no-unused-vars
  const { mitVersprochen } = await import("../../../modules/zwillingFolgen/begleitung.js"), auf = [], nicht = [], vor = Object.fromEntries(l.map((d) => [d.id, wissenVon(ursache, d.id) || r.je[d.id]]));
  for (const d of l) { const x = r.je[d.id] || {}, w = d.kennung ? L(x.wege).find((y) => y.kennung === d.kennung) : L(x.wege)[0]; if (w) auf.push({ ding: d.id, weg: { ...w, begleit: mitVersprochen(w.begleit, (L((vor[d.id] || {}).wege).find((y) => y.kennung === w.kennung) || {}).begleit) } }); else nicht.push([d.id, L(x.wege).length ? anders(x.wege[0]) : x.grund || "Der Plan hat sich geändert, diese Lösung passt nicht mehr. Es wurde nichts eingetragen."]); }
  const frisch = l.some((d) => d.kennung && L((r.je[d.id] || {}).wege).length && !r.je[d.id].wege.some((y) => y.kennung === d.kennung)); if (frisch) ersatzWissenSetzen(ursache, r.je);   // schon neu gerechnet, der Knopf nannte noch die alte Lösung
  /** Nichts geschrieben : hat jemand den Plan inzwischen geändert ? Dann neu gelesen, neu gerechnet, und die Knöpfe nennen die nächste Lösung (zwillingFolgen/inzwischen.js). */
  const nochmal = async (offen) => { const x = offen.length ? await (await import("../../../modules/zwillingFolgen/inzwischen.js")).inzwischen({ nicht: offen, vor, rechnen: async () => { M.ersatzVergessen(); return wegeFuer(M, ursache, l.map(({ kennung, ...d }) => d)); } }) : null; if (x) ersatzWissenSetzen(ursache, x.je); return x; };   // eslint-disable-line no-unused-vars
  if (!auf.length) { const x = await nochmal(nicht), n = x ? x.nicht : nicht; return { getan: [], nicht: n, text: (n[0] || [])[1] || UNGELESEN, zurueck: null, ...(x || frisch ? { neu: true } : {}) }; }
  const e = await M.wegeTun(auf), namen = [...new Set(e.eingesetzt.map((p) => p.name))], bleibt = auf.filter((a) => e.getan.includes(a.ding)).reduce((s, a) => s + (a.weg.rest || 0), 0); if (e.eingesetzt.length || e.ergebnisse.length) ersatzWissenSetzen(ursache, null);   // nichts geschrieben : die Nachbarzeilen behalten ihre Namen
  const roh = [...nicht, ...e.nicht], x = await nochmal(roh), alle = x ? x.nicht : roh, ganz = namen.length && e.eingesetzt.every((p) => p.gesendet), worte = [namen.length ? `${namen.length === 1 ? namen[0] : viele(namen.length, "Person", "Personen")} eingesetzt${ganz ? " und informiert" : ""}${L(e.dazu).length ? `, ${e.dazu.join(" und ")} eingetragen` : ""}, ${uhr(wer.jetzt)}` : e.getan.length ? `Schon eingetragen, ${uhr(wer.jetzt)}` : (alle[0] || [])[1] || "Nichts eingetragen", ...e.hinweise, bleibt ? viele(bleibt, "Schicht bleibt", "Schichten bleiben") + " noch offen" : ""].filter(Boolean);
  return { getan: e.getan, nicht: alle, ...(x || frisch ? { neu: true } : {}), text: worte.map((t) => t.replace(/\.$/, "")).join(". "), namen, ...nachholen(e), zurueck: e.ergebnisse.length ? { porte: ERSATZ_TUER.ZURUECK, args: { dinge: e.getan, ergebnisse: e.ergebnisse, eingesetzt: e.eingesetzt } } : null };
}
async function zurueck({ dinge, ergebnisse, eingesetzt }, wer) {
  const M = await motor(), bescheid = { ja: [], nein: [] }, nein = await M.wegeZurueck({ ergebnisse, eingesetzt }, { bescheid }); ersatzWissenSetzen("", null);
  return nein.length ? { getan: [], nicht: L(dinge).map((d) => [d, nein[0]]), text: nein[0], zurueck: null } : { getan: L(dinge), nicht: [], text: `Zurückgenommen, ${uhr(wer.jetzt)}${M.bescheidSatz ? M.bescheidSatz(bescheid) : ""}`, zurueck: null };
}
export const TUEREN = Object.freeze({ [ERSATZ_TUER.WISSEN]: wissen, [ERSATZ_TUER.EINSETZEN]: einsetzen, [ERSATZ_TUER.ZURUECK]: zurueck });
