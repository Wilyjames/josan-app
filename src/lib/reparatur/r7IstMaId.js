// ============================================================
//  R7 · ist-maid (06.11.2026) — LA RÈGLE « SÛR », PURE.
//
//  Les cases de `state:ist` écrites avant le correctif de l'écrivain n'ont
//  pas de `maId`. R7 le recopie, et SEULEMENT quand c'est sûr :
//   1. la clé se lit (`<weekTag>_<bi>_<d>_<pi>`) ;
//   2. la semaine `plan:week:<weekTag>` existe et la cellule aussi ;
//   3. la personne EFFECTIVE de la cellule (abgerechnet avant gemeldet,
//      `effektiveZelle`) porte un maId ;
//   4. la fiche de ce maId existe UNE fois dans `app:stammdaten.mitarbeiter` ;
//   5. le nom de la fiche est le nom de la cellule (même nom normalisé) ;
//   6. si la case porte un `name`, c'est aussi ce nom-là.
//  Tout autre cas est LAISSÉ et COMPTÉ, par motif. Jamais de repli par le
//  seul nom : un homonyme ferait un lien faux (droits-fuites B1).
//
//  La même règle est écrite en SQL, comptes seulement, dans
//  docs/IST-MAID/r7-comptage-ist-maid-sur.sql ; le banc compare les deux sur le même monde.
// ============================================================
import { effektiveZelle } from "../woche.js";
import { clean } from "../format.js";
import { istSchluesselTeile, istZelle } from "../../modules/zeitbefund/istMaId.js";

//  Relecture ist-maid (mineur 3) : le MÊME nettoyage partout, et le même que le SQL —
//  `clean` (format.js) : tout espace JavaScript replié en une espace, puis trim.
/** Nom normalisé : `clean`, puis minuscules. Le même que le SQL (lower de l'expression nettoyée). */
export const r7NameNorm = (s) => clean(s).toLowerCase();

export const R7_MOTIFS = Object.freeze([
  "sicher", "schon_maid", "kein_objekt", "schluessel_unlesbar", "woche_fehlt",
  "zelle_fehlt", "zelle_ohne_maid", "fiche_fehlt", "fiche_doppelt", "fiche_name_weicht_ab", "eintrag_name_weicht_ab",
]);

/** Le verdict d'UNE case. `wochen` : { [weekTag]: semaine (empaquetée ou non) } ;
 *  `fiches` : Map maId → [fiches de ce maId]. */
export function r7Urteil(k, v, wochen, fiches) {
  if (!v || typeof v !== "object" || Array.isArray(v)) return { motif: "kein_objekt" };
  if (clean(v.maId)) return { motif: "schon_maid" };
  const ort = istSchluesselTeile(k);
  if (!ort) return { motif: "schluessel_unlesbar" };
  const week = wochen ? wochen[ort.weekTag] : null;
  if (!week) return { motif: "woche_fehlt" };
  const pd = istZelle(week, ort);
  if (!pd) return { motif: "zelle_fehlt" };
  const eff = effektiveZelle(pd);
  const maId = clean(eff.maId);
  if (!maId) return { motif: "zelle_ohne_maid" };
  const liste = fiches.get(maId) || [];
  if (!liste.length) return { motif: "fiche_fehlt" };
  if (liste.length > 1) return { motif: "fiche_doppelt" };
  const fiche = liste[0];
  if (r7NameNorm(fiche.name) !== r7NameNorm(eff.name)) return { motif: "fiche_name_weicht_ab" };
  if (clean(v.name) && r7NameNorm(v.name) !== r7NameNorm(eff.name)) return { motif: "eintrag_name_weicht_ab" };
  return { motif: "sicher", maId };
}

/** Le plan : les cases sûres (clé, maId) et le compte par motif. Rien d'autre
 *  ne sort : ni nom, ni heure. */
export function r7Plan({ ist, wochen, stammdaten }) {
  const fiches = new Map();
  for (const m of (stammdaten && Array.isArray(stammdaten.mitarbeiter)) ? stammdaten.mitarbeiter : []) {
    if (!m || !clean(m.id)) continue;
    if (!fiches.has(clean(m.id))) fiches.set(clean(m.id), []);
    fiches.get(clean(m.id)).push(m);
  }
  const zaehler = Object.fromEntries(R7_MOTIFS.map((m) => [m, 0]));
  const sicher = [];
  const I = (ist && typeof ist === "object" && !Array.isArray(ist)) ? ist : {};
  for (const k of Object.keys(I).sort()) {
    const u = r7Urteil(k, I[k], wochen, fiches);
    zaehler[u.motif] += 1;
    if (u.motif === "sicher") sicher.push({ key: k, maId: u.maId });
  }
  return { gesamt: Object.keys(I).length, zaehler, sicher };
}

/** La carte réparée : `maId` posé sur les cases du plan qui sont ENCORE sans
 *  maId — rien d'autre ne bouge. Rend aussi le nombre posé. */
export function r7Anwenden(ist, sicher) {
  const neu = { ...(ist || {}) };
  let gesetzt = 0;
  for (const { key, maId } of sicher || []) {
    const v = neu[key];
    if (!v || typeof v !== "object" || clean(v.maId) || !clean(maId)) continue;
    neu[key] = { ...v, maId: clean(maId) };
    gesetzt += 1;
  }
  return { ist: neu, gesetzt };
}
