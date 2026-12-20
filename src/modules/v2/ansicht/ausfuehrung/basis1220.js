// ============================================================
//  LOT concept:v2_ausfuehrung_basis_1220 (20.12.2026, compte 3) — concept 13.1, l. 937 : « Les actes réels retrouvent
//  obligatoirement l'état présent avant toute exécution. »
//  Avant chaque geste de l'écran d'exécution (Ja, Nein, Einspruch, Verwerfen, Rückgängig), les dossiers sont RELUS
//  (speicher.js dossierLesen, lecture seule) et l'ordre visé est comparé à ce que l'écran montrait :
//   · même état → le geste part (l'exécuteur unique de la Vernetzung, inchangé) ; la ligne dit « Heutiger Stand neu gelesen: … » ;
//   · état changé → rien n'est fait, « Inzwischen geändert — bitte neu laden. » (le texte existant de l'écran) ;
//   · état illisible (lecture en échec, ordre absent) → rien n'est fait, « Heutiger Stand nicht gelesen: nichts ausgeführt. ».
//  Aucune écriture neuve, aucun appel neuf hors la lecture des dossiers. Clé AUS : basisDienste rend les services REÇUS
//  (identité), basisZeile rend "" — l'écran est celui d'avant. Fiche : docs/schalter/concept-v2-ausfuehrung-basis-1220.md.
// ============================================================
import { ausfuehrungBasisAn } from "./schalter.js";
import { ausfuehrungsBezug } from "../../zeit/genau.js";

export const BASIS_HINWEIS = ausfuehrungsBezug(0).hinweis;   // « Vor jeder Ausführung wird der heutige Stand neu gelesen. » (zeitachse.js)
export const BASIS_NICHT_GELESEN = "Heutiger Stand nicht gelesen: nichts ausgeführt.";
export const BASIS_GEAENDERT = "Heutiger Stand weicht von der Anzeige ab: nichts ausgeführt.";
const HANDLUNGEN = Object.freeze(["ja", "nein", "einspruch", "verwerfen", "rueckgaengig"]);

/**
 * Compare l'ordre que l'écran montrait (`soll` = son statut affiché) à la relecture des dossiers.
 * @param auftrag  l'ordre visé ({ id, status })
 * @param soll     le statut attendu (celui que l'écran montrait)
 * @param gelesen  le retour de dossierLesen : { lief, dossiers }
 * @param jetzt    minutes epoch (l'instant de la relecture)
 * @returns {{ ok: boolean, grund: "gleich"|"geaendert"|"nicht_gelesen", text: string }}
 */
export function basisPruefen(auftrag, soll, gelesen, jetzt) {
  const id = auftrag && typeof auftrag === "object" ? auftrag.id : null;
  if (id == null || typeof soll !== "string" || !gelesen || !gelesen.lief || !Array.isArray(gelesen.dossiers)) return { ok: false, grund: "nicht_gelesen", text: BASIS_NICHT_GELESEN };
  const d = gelesen.dossiers.find((x) => x && x.auftrag && typeof x.auftrag === "object" && x.auftrag.id === id);
  if (!d || typeof d.auftrag.status !== "string") return { ok: false, grund: "nicht_gelesen", text: BASIS_NICHT_GELESEN };
  if (d.phase !== "entschieden" || d.auftrag.status !== soll) return { ok: false, grund: "geaendert", text: BASIS_GEAENDERT };
  return { ok: true, grund: "gleich", text: ausfuehrungsBezug(jetzt).text };
}

/**
 * Les services de l'écran, enveloppés : chaque geste relit d'abord l'état présent. AUS → `dienste` tel quel (identité).
 * @param lesen   () => Promise<{ lief, dossiers }> (dossierLesen de l'écran, mêmes droits)
 * @param melden  (auftragId, ergebnis) => void : la ligne de l'écran
 */
export function basisDienste(karte, dienste, { lesen, melden = () => {} } = {}) {
  if (!ausfuehrungBasisAn(karte) || !dienste || typeof dienste !== "object") return dienste;
  const jetzt = () => Math.floor((typeof dienste.jetzt === "function" ? dienste.jetzt() : Date.now()) / 60000);
  const vor = (geste, soll) => async (a) => {
    let g = null;
    try { g = typeof lesen === "function" ? await lesen() : null; } catch { g = null; }
    const p = basisPruefen(a, soll(a), g, jetzt());
    try { melden(a && typeof a === "object" ? a.id : null, p); } catch { /* la ligne ne bloque jamais le refus */ }
    if (!p.ok) return { lief: false, grund: p.grund === "geaendert" ? "vergeben" : "basis_nicht_gelesen" };
    return geste(a);
  };
  const status = (a) => (a && typeof a === "object" ? a.status : null);
  return Object.freeze({ ...dienste, ja: vor(dienste.ja, status), nein: vor(dienste.nein, status), rueckgaengig: vor(dienste.rueckgaengig, () => "ausgefuehrt") });
}

/** La ligne d'un dossier : la règle (ordre qui attend un geste) et le dernier résultat de la relecture. AUS → "". */
export function basisZeile(karte, d, akt, stand) {
  if (!ausfuehrungBasisAn(karte)) return "";
  const id = d && d.auftrag && typeof d.auftrag === "object" ? d.auftrag.id : null;
  const t = id != null && stand && typeof stand[id] === "string" ? stand[id] : "";
  const handelt = Array.isArray(akt) && akt.some((x) => HANDLUNGEN.includes(x));
  return handelt || t ? [handelt ? BASIS_HINWEIS : "", t].filter(Boolean).join(" · ") : "";
}
