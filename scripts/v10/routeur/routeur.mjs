// ============================================================
//  V10 · LE ROUTEUR DE MODELES (concept 4.4) — BIBLIOTHEQUE PURE.
//
//  « Tout travail a un prix adapte : le mecanique va aux programmes
//  locaux ou, si un modele est indispensable, au modele leger ; le
//  jugement va au modele lourd. » La seule acceleration honnete sous
//  une limite d'usage : non pas plus de workers, mais plus de travail
//  par token.
//
//  CE FICHIER NE LANCE RIEN. Il classe. La maniere dont le moteur
//  d'execution le consommera appartient au concept commun que le propriétaire
//  et le systeme elaboreront ensemble (ordre du 27.08, verbatim au
//  BAUJOURNAL). D'ici la, la bibliotheque sert aux bancs et au
//  Greffier pour etiqueter les files.
//
//  LA REGLE DU DOUTE : un art inconnu MONTE (modele lourd), jamais ne
//  descend. Sous-payer un jugement coute un defaut ; sur-payer une
//  mecanique coute des tokens. Le premier prix est le seul interdit.
// ============================================================

export const ROUTEN = ["lokal", "leicht", "schwer"];

/** Les arts MECANIQUES et leur programme local — la carte fait foi :
 *  le routeur ne route jamais vers un outil qui n'existe pas (le banc
 *  le prouve fichier par fichier). Zero token. */
export const WERKZEUGE = {
  matrice_oeil: "scripts/v10/oeil/oeil.mjs",
  schirm_lokal: "scripts/v10/schirm/schirm.mjs",
  schirm_produktion: "scripts/v10/schirm/schirm.mjs",
  porte: "scripts/v10/porte/porte.mjs",
  digest: "scripts/v10/greffier/greffier.mjs",
  vollstaendigkeit: "scripts/v10/gardes/vollstaendigkeit.mjs",
  balayage_familie_i: "scripts/v10/balayage/familie-i.mjs",
  balayage_familie_ii: "scripts/v10/balayage/familie-ii.mjs",
  balayage_familie_iii: "scripts/v10/balayage/familie-iii.mjs",
};

/** Les arts mecaniques SANS programme dedie : le rejeu de la suite, la
 *  tenue d'un registre par le Greffier, une capture. Toujours lokal. */
const LOKAL_OHNE_WERKZEUG = new Set([
  "rejeu_suite", "registre", "capture", "semis_vorbereitung",
]);

/** Les arts ou un modele est indispensable mais le jugement est mince :
 *  relire une liste de candidats mecaniques, resumer un journal deja
 *  structure. Le modele leger suffit ; s'il hesite, il DOIT remonter
 *  (c'est une clause du contrat de consommation, pas de cette table). */
const LEICHT = new Set([
  "triage_kandidaten", "resume_journal",
]);

/** Les arts de JUGEMENT : diagnostic, frontiere de regle, redaction de
 *  verdict, dossier de Revier, adoption de code, question a instruire.
 *  Toujours le modele lourd. */
const SCHWER = new Set([
  "diagnostic", "frontiere_de_regle", "redaction_verdict",
  "dossier_revier", "adoption_code", "question",
]);

/** Classe un Auftrag { art } → { route, grund, werkzeug? }.
 *  Pur, sans effet, sans horloge. */
export function klassifiziere(auftrag = {}) {
  const art = String(auftrag.art || "").trim();
  if (!art) {
    return { route: "schwer", grund: "aucun art declare — le doute monte, jamais ne descend" };
  }
  if (WERKZEUGE[art]) {
    return { route: "lokal", grund: "mecanique outillee — zero token", werkzeug: WERKZEUGE[art] };
  }
  if (LOKAL_OHNE_WERKZEUG.has(art)) {
    return { route: "lokal", grund: "mecanique sans outil dedie — zero token" };
  }
  if (LEICHT.has(art)) {
    return { route: "leicht", grund: "modele indispensable, jugement mince — le leger suffit" };
  }
  if (SCHWER.has(art)) {
    return { route: "schwer", grund: "jugement — le prix fort est le bon prix" };
  }
  return { route: "schwer", grund: `art inconnu (${art}) — le doute monte, jamais ne descend` };
}
