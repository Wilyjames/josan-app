// ============================================================
//  T44 · 42 C10 — UN COMPTE SANS FICHE SE DIT À LA DIAGNOSE.
//
//  Aujourd'hui, un compte connecté dont aucune fiche Mitarbeiter ne porte
//  l'identité ne voit qu'un texte nu : « Profil nicht gefunden. » L'homme ne
//  peut rien faire, et PERSONNE ne l'apprend — ni la Verwaltung, ni
//  l'administrateur. Le défaut est muet, donc il dure.
//
//  CLÉ NEUVE, ÉTEINTE : `auth:konto_ohne_akte_hinweis`.
//   AUS (absente, autre valeur, carte illisible) : rien — le texte nu
//     d'aujourd'hui, octet pour octet, et aucune entrée nulle part.
//   AN : UNE entrée de diagnostic, de type « warnung ».
//
//  POURQUOI « warnung » ET NON « fehler » : une warnung reste au journal
//  LOCAL (errorLog.js, B.t25) et ne part pas au serveur. Un compte sans fiche
//  est un défaut de données, pas une erreur de code ; l'écran System-Health le
//  montre à qui le lit, sans qu'un onglet qui ne fait que lire se mette à
//  écrire.
//
//  UNE FOIS, PAS À CHAQUE RENDU. Les deux appelants sont des écrans : ils se
//  redessinent. L'avis est donc posé une seule fois par (lieu, compte) et par
//  session — sinon un écran ouvert une heure remplirait le journal à lui seul.
//
//  AUCUNE DONNÉE PERSONNELLE : l'avis porte le lieu et l'identifiant technique
//  du compte, jamais un nom, jamais une adresse.
//  Fiche : docs/schalter/auth-konto-ohne-akte-hinweis.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { pushFehler } from "./errorLog.js";

export const KONTO_OHNE_AKTE = "auth:konto_ohne_akte_hinweis";

let forciert = null;

/** Vrai seulement si la clé vaut « an » (ou si un banc l'a forcée). */
export function kontoOhneAkteAn() {
  if (forciert !== null) return forciert;
  try { return schalterAn(KONTO_OHNE_AKTE) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force la clé, `null` rend la main à la carte. */
export function kontoOhneAkteSetzen(an) { forciert = an == null ? null : !!an; }

const gesagt = new Set();
/** Banc seulement : oublier ce qui a déjà été dit. */
export function kontoOhneAkteVergessen() { gesagt.clear(); }

export const KONTO_OHNE_AKTE_TEXT = "Konto ohne Mitarbeiterakte: der Bildschirm bleibt leer, bis eine Akte mit diesem Konto verknüpft ist.";

/**
 *  Dit le défaut, une fois. Rend l'entrée créée, ou `null` (clé éteinte, ou
 *  déjà dit). Ne jette jamais : un écran vide ne doit pas devenir un écran
 *  cassé.
 *  @param wo    le lieu, en clair et court (« ma-antraege », « ma-profil »)
 *  @param meId  l'identifiant technique du compte, ou null
 */
export function kontoOhneAkteMelden(wo, meId = null) {
  if (!kontoOhneAkteAn()) return null;
  const schluessel = `${wo || "?"}|${meId || "?"}`;
  if (gesagt.has(schluessel)) return null;
  gesagt.add(schluessel);
  try {
    return pushFehler({ typ: "warnung", kategorie: "konto_ohne_akte",
      message: KONTO_OHNE_AKTE_TEXT, quelle: schluessel });
  } catch { return null; }
}
