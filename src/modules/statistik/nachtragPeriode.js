// ============================================================
//  T44 · 42 PN-18 — LE BANDEAU DES NACHTRÄGE SUIT LA PÉRIODE CHOISIE.
//
//  `NachtragErloesStreifen` somme TOUS les Nachträge genehmigt/abgerechnet,
//  sans période, et il est monté sans props (StatistikBereich.jsx:922 et
//  :1307). L'écran le dit en bas — « alle Zeiträume, nicht auf die gewählte
//  Periode begrenzt » — donc il ne ment pas ; mais à côté de colonnes qui,
//  elles, suivent la période, le chiffre se lit quand même comme celui de la
//  période. Deux périodes voisines donnent le même total : c'est le point.
//
//  CLÉ NEUVE, ÉTEINTE : `statistik:nachtrag_periode`.
//   AUS (absente, autre valeur, carte illisible) : tous les Zeiträume, et la
//     phrase du bas qui le dit — le bandeau d'aujourd'hui, octet pour octet.
//   AN : seuls les Nachträge de la période choisie, et la phrase du bas dit
//     la période.
//
//  QUELLE DATE FAIT FOI, et pourquoi. Un Nachtrag porte `ts` (son
//  enregistrement) et un `verlauf` de changements de statut. Pour un ERLÖS,
//  c'est la date où il a été ACCORDÉ qui compte, pas celle de la saisie : la
//  dernière entrée du verlauf qui mène à « genehmigt » ou « abgerechnet ». À
//  défaut de verlauf lisible, `ts` tient lieu de date — un Nachtrag ancien
//  sans trace n'est pas jeté hors de toute période, il reste à sa saisie.
//  Pur : aucun magasin lu, aucune écriture, aucun React.
//  Fiche : docs/schalter/statistik-nachtrag-periode.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const NACHTRAG_PERIODE = "statistik:nachtrag_periode";

let forciert = null;

/** Vrai seulement si la clé vaut « an » (ou si un banc l'a forcée). */
export function nachtragPeriodeAn() {
  if (forciert !== null) return forciert;
  try { return schalterAn(NACHTRAG_PERIODE) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force la clé, `null` rend la main à la carte. */
export function nachtragPeriodeSetzen(an) { forciert = an == null ? null : !!an; }

const ZAEHLT = new Set(["genehmigt", "abgerechnet"]);

/** La date qui fait foi pour UN Nachtrag : l'accord, sinon la saisie. */
export function nachtragStichtag(n) {
  if (!n || typeof n !== "object") return null;
  const v = Array.isArray(n.verlauf) ? n.verlauf : [];
  for (let i = v.length - 1; i >= 0; i--) {   // M10-B3 (04.12) : l'ACCORD d'abord — la facture (abgerechnet) ne déplace plus l'Erlös de période
    const e = v[i];
    if (e && String(e.nach || "") === "genehmigt" && e.ts) return e.ts;
  }
  for (let i = v.length - 1; i >= 0; i--) {   // accord antérieur au Verlauf : la facture, comme avant
    const e = v[i];
    if (e && ZAEHLT.has(String(e.nach || "")) && e.ts) return e.ts;
  }
  return n.ts || null;
}

/**
 *  Les Nachträge à compter. `inP` est le juge de période de l'écran
 *  (`inPeriode(d, periode, anker)`), injecté : une seule source de vérité pour
 *  la période, celle que les colonnes utilisent déjà.
 *  Clé éteinte, ou aucun juge donné : TOUS, comme aujourd'hui.
 */
export function nachtraegeFuerStreifen(nachtraege, inP = null) {
  const alle = (Array.isArray(nachtraege) ? nachtraege : []).filter((n) => n && ZAEHLT.has(String(n.status || "")));
  if (!nachtragPeriodeAn() || typeof inP !== "function") return alle;
  return alle.filter((n) => { const d = nachtragStichtag(n); return d ? !!inP(d) : false; });
}
