// ============================================================
//  25.12.2026 · ZWILLING-SMART-2 — « Genehmigen und Ersatz übernehmen » hat die Person schon aus dem Plan genommen und ersetzt ; die Einsatzleitung bekam trotzdem « Einsatz freigeben? » und sollte noch einmal entscheiden.
//  Wer selbst freigeben darf (verwaltung/repository.js#darfEinsatzFreigabe, sonst niemand), trifft diese Entscheidung mit demselben Druck, durch dieselbe Tür, mit Namen und Grund im Verlauf.
//  Nur wenn JEDE betroffene Schicht ersetzt ist. Sonst, ohne das Recht oder bei einer Panne bleibt die Frage offen wie bisher. Schalter zwilling:dossier_1225 (« ein Druck reicht »).
// ============================================================
import { dossierAn } from "../../components/loesen/schalter.js";

const L = (x) => (Array.isArray(x) ? x : []), GRUND = "Ersatz ist eingesetzt", ZURUECK = "Ersatz zurückgenommen";
const pause = (ms) => new Promise((ok) => setTimeout(ok, ms));
const haus = async () => { const [R, Q] = await Promise.all([import("../verwaltung/repository.js"), import("../../data/queryClient.js")]); return { repo: R.verwaltungRepository, darf: R.darfEinsatzFreigabe, neu: () => Q.queryClient.invalidateQueries({ queryKey: ["verwaltung"] }) }; };
const platz = (woche, tag, bau) => `${woche}|${tag}|${String(bau || "").replace(/\s+/g, " ").trim().toLowerCase()}`;
/** Die Schichten der Freigabe ({ weekTag, baustelle, datum }, lib/woche.js) stehen alle in dieser Lösung ({ id: « Woche|Kasten|Tag », bau }). PUR. */
export function alleErsetzt(freigabe, schichten) {
  const da = new Set(L(schichten).map((s) => { const [w, , t] = String(s.id).split("|"); return platz(w, t, s.bau); })), l = L(freigabe && freigabe.schichten);
  return l.length > 0 && l.every((e) => e && /^\d{4}-\d\d-\d\d/.test(String(e.datum || "")) && da.has(platz(e.weekTag, (new Date(`${String(e.datum).slice(0, 10)}T12:00:00Z`).getUTCDay() + 6) % 7, e.baustelle)));
}
/** → null (die Frage bleibt offen) | { zurueck: async () => "" oder der Grund } */
export async function freigabeMitErsatz({ antragId, schichten, wer = {}, schreibRechte = null }, { an = dossierAn, tuer = haus, warten = pause } = {}) {
  if (!an() || antragId == null || !wer.drole) return null;
  try {
    const H = await tuer(); if (!H.darf(wer.drole, schreibRechte)) return null; const id = String(antragId), wort = { antragId: id, akteur: wer.name || null, drole: wer.drole, schreibRechte };
    let f = null; for (let i = 0; i < 4 && !f; i++) { if (i) await warten(1000); f = L(await H.repo.einsatzFreigaben()).find((x) => x && String(x.antragId) === id && x.status === "offen") || null; }   // die Genehmigung schreibt sie im Hintergrund
    if (!f || !alleErsetzt(f, schichten)) return null;
    await H.repo.einsatzFreigabeEntscheiden({ ...wort, status: "freigegeben", grund: GRUND }); H.neu();
    return { zurueck: async () => { try { await H.repo.einsatzFreigabeZurueckziehen({ ...wort, grund: ZURUECK }); H.neu(); return ""; } catch (e) { return `Die Freigabe bleibt entschieden: ${(e && e.message) || e}`; } } };
  } catch (e) { console.warn("[freigabe] bleibt offen", e && e.message); return null; }
}
