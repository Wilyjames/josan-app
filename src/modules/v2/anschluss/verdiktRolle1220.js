// ============================================================
//  V2 · ANSCHLUSS · verdiktRolle1220.js (compte 3, 20.12.2026) — §17.1 L3 (l. 1304) : « Chaque rôle retrouve le même dossier avec
//  le niveau de détail permis ». Clé concept:v2_verdikt_rolle_1220 (AUS : lageTor.js rend la Lage d'hier, MÊME objet).
//  La règle de détail par rôle existait (propagation/sichtbarkeit.js `verdiktFuer`, table DETAIL) sans écran qui l'appelle.
//  Ici, APRÈS le filtre de droits de la Lage (sicht.js `lageSicht`) : on RÉDUIT encore, jamais on n'ajoute.
//   · Le dossier reste le MÊME : id, kurz, zustand, engagementId, segment, tag, team, zeile, quellen — inchangés.
//   · Rôle de la table DETAIL du domaine du verdict (personal : Einsatzleitung, Teamleitung, Geschäftsführung) : tout le détail.
//   · Autre rôle : le premier motif seulement, coupé avant « : » (règle de verdiktFuer), aucun manque détaillé (`fehlend` vide),
//     ni le détail par domaine (`domaenen`), ni la ligne V1 (`v1`), ni les équipes planifiées (`planTeams`).
//  DETAIL est une RECOPIE de sichtbarkeit.js (lageTor.js reste sans le baril kern/index.js ; banc : égalité stricte).
//  PUR : un seul import (lib/schalterKarte.js, feuille sans import) ; aucune lecture, aucune écriture.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_VERDIKT_ROLLE = "concept:v2_verdikt_rolle_1220";
export const v2VerdiktRolleAn = () => { try { return schalterAn(V2_VERDIKT_ROLLE) === true; } catch { return false; } };

/** Recopie de propagation/sichtbarkeit.js DETAIL : qui voit le DÉTAIL d'un domaine. */
export const DETAIL = Object.freeze({
  fahrzeug: ["fuhrpark", "fahrgemeinschaft", "einsatzleiter", "chefin"],
  bett: ["unterkunft", "einsatzleiter", "chefin"],
  material: ["material", "einsatzleiter", "chefin"],
  buero: ["teamleiter", "chefin", "einsatzleiter"],
  personal: ["einsatzleiter", "teamleiter", "chefin"],
});
const DETAIL_FELDER = Object.freeze(["domaenen", "v1", "planTeams"]);
const txt = (v) => (v == null ? "" : String(v)).trim();

/** Le profil voit-il le détail du domaine de ce verdict ? (domaine absent : personal) */
export const darfDetail = (v, L) => !!(L && txt(L.profil) && (DETAIL[txt(v && v.domaene) || "personal"] || []).includes(txt(L.profil)));

/** Un verdict d'écran au niveau de détail du rôle : le même objet (détail permis), ou sa forme réduite (même id). */
export function verdiktRolle(v, L) {
  if (!v || typeof v !== "object" || darfDetail(v, L)) return v;
  const out = {};
  for (const [k, w] of Object.entries(v)) if (!DETAIL_FELDER.includes(k)) out[k] = w;
  out.gruende = (Array.isArray(v.gruende) ? v.gruende : []).slice(0, 1).map((g) => String(g).split(":")[0]);
  out.fehlend = [];
  return Object.isFrozen(v) ? Object.freeze(out) : out;
}

/** La Lage filtrée (sortie de lageSicht) au niveau de détail du rôle L. AUS, refus ou rien à réduire : le MÊME objet. */
export function lageRolle(lage, L, { an = v2VerdiktRolleAn } = {}) {
  try {
    if (an() !== true || !lage || lage.verweigert || !Array.isArray(lage.verdikte)) return lage;
    const vs = (l) => l.map((v) => verdiktRolle(v, L));
    return { ...lage, verdikte: vs(lage.verdikte), ...(lage.buero && Array.isArray(lage.buero.verdikte) ? { buero: { ...lage.buero, verdikte: vs(lage.buero.verdikte) } } : {}) };
  } catch { return lage; }
}
