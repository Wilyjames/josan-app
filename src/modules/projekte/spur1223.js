// ============================================================
//  ANCIENS LOTS (23.12.2026) — DEUX FAITS QUE L'APP CONNAÎT ET NE MONTRE NULLE PART.
//  ① Le plan À VENIR d'un projet : `projektIst` le compte déjà à part (`vorschau`, AUD-D14-004), aucun écran ne le lit.
//     Idée de fix/cockpit-k23-kachel-luecke @2892a16e9c8 (« Plan-Vorschau »). Clé `projekte:plan_ab_morgen_1223`.
//  ② La correction et la Stornierung d'un Nachtrag : écrites au `verlauf` du Nachtrag (qui, quand, avant → après, motif),
//     la carte ne montrait que « genehmigt » et « abgelehnt ». Idée de fix/luecken-aufgaben @5154555a8af (G24).
//     Clé `projekte:nachtrag_spur_1223`.
//  PUR : aucune écriture, aucun calcul neuf, aucun droit. AUS (absentes) : rien.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { clean } from "../../lib/format.js";

export const PLAN_AB_MORGEN_SCHALTER = "projekte:plan_ab_morgen_1223";
export const NACHTRAG_SPUR_SCHALTER = "projekte:nachtrag_spur_1223";
const an = (s) => { try { return schalterAn(s) === true; } catch { return false; } };
export const planAbMorgenAn = () => an(PLAN_AB_MORGEN_SCHALTER);
export const nachtragSpurAn = () => an(NACHTRAG_SPUR_SCHALTER);

/** Le plan à venir, ou null s'il n'y en a pas. `betrag` null = aucun prix ne le chiffre (jamais « 0 € »). */
export function planAbMorgen(ist) {
  const v = ist && ist.vorschau;
  if (!v || !(v.schichten > 0)) return null;
  return { schichten: v.schichten, stunden: +v.stunden || 0, betrag: v.betrag > 0 ? v.betrag : null };
}

const FELD = [["betreff", "Betreff"], ["menge", "Menge"], ["einheit", "Einheit"], ["betrag", "Betrag"], ["begruendung", "Begründung"], ["nrKunde", "Nr. beim Auftraggeber"]];
/** Ce que le `verlauf` d'un Nachtrag dit de sa dernière correction et de sa Stornierung. */
export function nachtragSpur(n) {
  const l = (n && Array.isArray(n.verlauf) ? n.verlauf : []).filter((v) => v && typeof v === "object");
  const aend = l.filter((v) => v.aktion === "geaendert" && v.aenderungen && typeof v.aenderungen === "object");
  const letzte = aend[aend.length - 1] || null;
  const storno = n && n.status === "storniert" ? [...l].reverse().find((v) => v.nach === "storniert") || null : null;
  return {
    geaendert: letzte && { mal: aend.length, akteur: letzte.akteur || null, ts: letzte.ts || null,
      felder: FELD.filter(([k]) => letzte.aenderungen[k]).map(([k, wort]) => ({ feld: k, wort, vorher: letzte.aenderungen[k].vorher ?? null, nachher: letzte.aenderungen[k].nachher ?? null })) },
    storniert: storno && { akteur: storno.akteur || null, ts: storno.ts || null, grund: clean(storno.notiz) || null },
  };
}
