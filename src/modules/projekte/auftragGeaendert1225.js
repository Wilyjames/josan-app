// ============================================================
//  AUFTRAG GEÄNDERT (JUMEAU-3, 25.12.2026 ; concept 12.1, « Changement de commande »).
//  Un Nachtrag genehmigt change la commande. Seuls la Projektleitung et le LN-Büro l'apprenaient (« entschieden », « abrechenbar ») ; ceux qui
//  planifient les gens, les trajets et les lits, non. Maintenant : une cloche pour chacun, avec ce qui a changé. Sans montant.
//  La règle (quel Nachtrag change quoi, quelle version) reste celle de v2/propagation/geldAuftrag.js ; ici seulement les mots et les cloches.
//  Le bouton et le retour (« Zur Kenntnis genommen ») : ceux de toute cloche. Storniert : la cloche se retire (repository.js#nachtragStatus).
// ============================================================
import { betreffAnzeige } from "./kandidatenGruppen.js";

const txt = (v) => String(v ?? "").trim();
/** Ceux de la liste du concept qui n'apprenaient rien jusqu'ici → ce que chacun regarde, et où. */
export const AUFTRAG_GEAENDERT_AN = Object.freeze({
  einsatzleiter: { view: "plan", tun: "Bitte den Wochenplan prüfen." },
  fahrgemeinschaft: { view: "fahrgemeinschaft", tun: "Bitte die Fahrten prüfen." },
  unterkunft: { view: "unterkunft", tun: "Bitte die Betten prüfen." },
});
const WAS = Object.freeze({ zeitraum: "Der Zeitraum ist anders", stunden: "Es sind andere Stunden bestellt", material: "Es ist anderes Material bestellt", budget: "Das Budget ist anders", funktion_fremd: "Es sind andere Funktionen bestellt", ausfall: "Eine Ausfallschicht wird bezahlt" });
export const auftragGeaendertIds = (id) => Object.keys(AUFTRAG_GEAENDERT_AN).map((d) => `nt-auftrag:${d}:${id}`);

/** Les cloches d'un Nachtrag qui vient d'être genehmigt. `alle` : state:nachtraege ; `projekte` : pour le nom. */
export async function auftragGeaendertGlocken(n, alle, projekte) {
  if (!n || n.status !== "genehmigt" || !txt(n.projektId)) return [];
  const { auftragEreignisse, nachtraegeAusState } = await import("../v2/propagation/geldAuftrag.js");
  const e = auftragEreignisse(nachtraegeAusState((Array.isArray(alle) ? alle : []).filter((x) => x && x.projektId === n.projektId)))[0]; if (!e) return [];
  const p = (Array.isArray(projekte) ? projekte : []).find((x) => x && x.id === n.projektId), name = txt(p && p.titel) || "ein Projekt";
  return Object.entries(AUFTRAG_GEAENDERT_AN).map(([drole, w]) => ({ an: `dispo:${drole}`, typ: "auftrag_geaendert", prioritaet: "wichtig", id: `nt-auftrag:${drole}:${n.id}`,
    titel: `Auftrag geändert: ${name}`, text: `${WAS[n.typ] || txt(betreffAnzeige(n.betreff)) || "Der Auftrag ist anders"}. Nachtrag ${txt(n.nr)} ist genehmigt. ${w.tun}`, ziel: { view: w.view } }));
}
