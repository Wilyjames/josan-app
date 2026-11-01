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

// r3638 (01.11.2026, R61 A1 ; DELTA R63 B1) : le Fixgehalt se tait à TOUS les niveaux (objets et tableaux), SANS descente
// (aucune profondeur n'atteint la pile) : valeur scalaire remplacée dans le texte ("fixgehalt": … → "—", null reste null) ;
// valeur elle-même objet/tableau (aucun écrivain ne le fait), plus de 8 clés ou plus de 8192 caractères : dans le doute,
// tout le texte « — ». La forme plate rend ce
// qu'elle rendait. Même règle côté serveur (verlauf_ohne_fixgehalt, 20261101563800).
const SKALAR = /"fixgehalt"(\s*:\s*)(?:-?\d[\d.eE+-]*|true|false|"(?:[^"\\]|\\.)*")/g;
const ohneBetrag = (v) => {
  if (v == null) return v;
  try {
    const o = JSON.parse(v);
    if (!o || typeof o !== "object" || !/"fixgehalt"\s*:/.test(v)) return v;
    if ((v.match(/"fixgehalt"\s*:/g) || []).length > 8 || v.length > 8192) return "—";   // dans le doute, comme le serveur
    const s = v.replace(SKALAR, '"fixgehalt"$1"—"');
    return /"fixgehalt"\s*:\s*[[{]/.test(s) ? "—" : s;
  } catch { /* pas du JSON : on ne montre rien de ce qu'on ne sait pas lire */ return "—"; }
};

/** L'entrée telle que CE profil peut la lire. `drole` vide (banc, hors
 *  session) : montant masqué — liste blanche (K4-QCM-LUECKEN, Lücke 3). */
export function gehaltMaskieren(e, drole) {
  if (!e || !GEHALT_AKTIONEN.includes(e.aktion) || siehtLohnJePerson(drole)) return e;   // W4 → hatRecht('sonder.verdienst_je_person')
  return { ...e, vorher: ohneBetrag(e.vorher), nachher: ohneBetrag(e.nachher) };
}
