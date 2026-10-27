// ============================================================
//  27.10.2026 — INHABER-QCM « Verdienst € je Person nur master / chefin /
//  lohn ». Le journal (Verlauf) montrait, à qui ouvre la vue (Teamleiter,
//  QM…), le FIXGEHALT d'un Mitarbeiter nommé, avant → après
//  (`buero_kondition`, lohn/buero.js). L'entrée reste — qui, quand, sur qui,
//  le modus — ; seul le montant se tait, à l'écran comme dans l'export CSV.
//  Les taux horaires (grundlohn_geaendert…) ne sont PAS concernés : décision
//  séparée, inchangée.
// ============================================================
import { siehtLohnJePerson } from "../../lib/roles.js";

export const GEHALT_AKTIONEN = Object.freeze(["buero_kondition", "buero_kondition_entfernt"]);

const ohneBetrag = (v) => {
  if (v == null) return v;
  try {
    const o = JSON.parse(v);
    if (o && typeof o === "object" && "fixgehalt" in o) return JSON.stringify({ ...o, fixgehalt: o.fixgehalt == null ? null : "—" });
  } catch { /* pas du JSON : on ne montre rien de ce qu'on ne sait pas lire */ return "—"; }
  return v;
};

/** L'entrée telle que CE profil peut la lire. `drole` vide (banc, hors
 *  session) : inchangée, comme partout ailleurs dans ce module. */
export function gehaltMaskieren(e, drole) {
  if (!e || !GEHALT_AKTIONEN.includes(e.aktion) || !drole || siehtLohnJePerson(drole)) return e;   // W4 → hatRecht('sonder.verdienst_je_person')
  return { ...e, vorher: ohneBetrag(e.vorher), nachher: ohneBetrag(e.nachher) };
}
