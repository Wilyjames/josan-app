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

// r3638 (01.11.2026, R61 A1 ; ENTSCHIEDEN Koordinator après ROT R63) : la surface comme avant, puis une simple recherche
// du nom dans le RESTE normalisé (`JSON.stringify` : ni échappement \u ASCII, chaque " d'une chaîne écrit \") — un
// « fixgehalt » plus profond (ou comme valeur) : tout le texte « — ». Rien n'est reconstruit ; trop profond pour
// JSON.stringify → l'erreur tombe dans le `catch` → « — ». Même règle côté serveur (verlauf_ohne_fixgehalt, 20261101563800).
const ohneBetrag = (v) => {
  if (v == null) return v;
  try {
    const o = JSON.parse(v);
    if (o && typeof o === "object") {
      const rest = Array.isArray(o) ? o : { ...o, fixgehalt: undefined };
      if (JSON.stringify(rest).includes("fixgehalt")) return "—";
    }
    if (o && typeof o === "object" && "fixgehalt" in o) return JSON.stringify({ ...o, fixgehalt: o.fixgehalt == null ? null : "—" });
  } catch { /* pas du JSON : on ne montre rien de ce qu'on ne sait pas lire */ return "—"; }
  return v;
};

/** L'entrée telle que CE profil peut la lire. `drole` vide (banc, hors
 *  session) : montant masqué — liste blanche (K4-QCM-LUECKEN, Lücke 3). */
export function gehaltMaskieren(e, drole) {
  if (!e || !GEHALT_AKTIONEN.includes(e.aktion) || siehtLohnJePerson(drole)) return e;   // W4 → hatRecht('sonder.verdienst_je_person')
  return { ...e, vorher: ohneBetrag(e.vorher), nachher: ohneBetrag(e.nachher) };
}
