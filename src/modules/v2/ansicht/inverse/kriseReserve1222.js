// ============================================================
//  V2 · ÉCRANS · inverse/kriseReserve1222.js (22.12.2026, recette des 60 cas, D3 et D9) — LA RÉSERVE DE LA CRISE SUR LES VRAIES SOURCES.
//  Clé fix:krise_reserve_echt_1222, livrée AUS. Hier : `realZustand` ne recevait ni les Abwesenheiten ni les Qualifikationen que
//  l'app a déjà lues — une personne malade comptait comme réserve, une personne libre et qualifiée n'y était pas.
//  AN : les mêmes sources et les mêmes juges sans paie que le Wochenplan V2 (anschluss/echt.js). Une source absente reste
//  « nicht gelesen ». Le titre décide : sans titre valable (registre, ou pièce contrôlée du dossier) et sans avoir tenu la fonction
//  au plan, on n'est pas une réserve ; périmé : seulement si une Sperre activée ferme (23.12.). Les autres règles des Mitarbeiter-Dokumente ne sont pas jugés ici (l'écran le dit). PUR : rien n'est lu ni écrit.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { RICHTER_OHNE_LOHN, pruefungDeckt, serverSperreAn } from "../../anschluss/juges/richter.js";

export const KRISE_RESERVE_SCHALTER = "fix:krise_reserve_echt_1222";
export const kriseReserveAn = (an = schalterAn) => { try { return an(KRISE_RESERVE_SCHALTER) === true; } catch { return false; } };
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;   // le jour construit en champs locaux par personenLesen
const L = (v) => (Array.isArray(v) ? v : null);
/** Les sources de l'état déjà chargé, pour `realZustand({ echt })` ; clé AUS : null. */
export function echteQuellen(stand, an = kriseReserveAn) {
  if (!stand || !an()) return null;
  const docs = L(stand.maDokumente), typen = L(stand.dokumentTypen);
  const richter = { ...RICHTER_OHNE_LOHN, qualifikationFuer: (q, name, code, datum, maId) => {
    const u = RICHTER_OHNE_LOHN.qualifikationFuer(q, name, code, datum, maId);
    // 23.12. (ohne Sperre kein Blockieren) : un titre échu n'écarte que si une Sperre activée ferme la personne ce jour-là pour cette fonction
    if (u === "abgelaufen") { const p = docs && typen ? RICHTER_OHNE_LOHN.maPlanbar(docs.filter((d) => d && String(d.mitarbeiterId || d.maId || "") === String(maId)), typen, [code], datum, stand.sd || null, { maId }) : null; return p && !p.planbar ? u : "ja"; }
    return (u === "fehlt" || u === "abgelaufen") && docs && typen && maId && pruefungDeckt(docs.filter((d) => d && String(d.mitarbeiterId || d.maId || "") === String(maId)), typen, code, iso(datum)) ? "ja" : u;
  } };
  return { antraege: L(stand.antraege), qualis: L(stand.qualis), schulungen: L(stand.schulungen), richter, serverSperreAn: serverSperreAn() };
}
