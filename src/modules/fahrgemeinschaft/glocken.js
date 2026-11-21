// ============================================================
//  LES CLOCHES DE LA FAHRGEMEINSCHAFT : LEUR CLE, LEURS LECTEURS, LEUR RETRAIT.
//  Lot G du 455 (concept FAHRGEMEINSCHAFT §21, regle de la maison §11.1).
//
//  Le concept nomme huit avis : `_vorschlag · _bestaetigt · _geaendert ·
//  _abgelehnt · _fahrer_ausgefallen · _fahrzeug_problem · _passagier_offen ·
//  _adresse_pruefen`. Trois d entre eux sonnaient sans cle stable ou sans
//  retrait :
//   . `_abgelehnt` n avait AUCUN id : chaque refus empilait un avis, et la
//     nouvelle proposition ou la confirmation qui le regle le laissait sonner.
//   . `_fahrzeug_problem` et `_passagier_offen` avaient un id quand le
//     controle d actualite les posait, mais pas quand un humain signalait le
//     probleme ; et aucun des deux ne partait quand le cas etait clarifie.
//
//  CE FICHIER EST PUR : ni magasin, ni horloge, ni reseau. L emetteur ET le
//  retrait composent leurs ids ICI, avec les memes fonctions : deux
//  chaines ecrites a la main finissent par diverger, et c est cette
//  divergence qui laisse une cloche affirmer un fait regle (n°266).
// ============================================================

/** Le slug d un texte pour un id : minuscules, tirets, accents allemands gardes. */
export const slugig = (s) => String(s || "").trim().toLowerCase().replace(/[^a-z0-9äöüß]+/g, "-");

/** LES LECTEURS NOMMES de chaque avis du lot : le profil qui doit agir. */
export const FG_GLOCKEN_LESER = Object.freeze({
  fahrgemeinschaft_abgelehnt: Object.freeze(["fahrgemeinschaft", "einsatzleiter"]),
  fahrgemeinschaft_fahrzeug_problem: Object.freeze(["fahrgemeinschaft", "einsatzleiter", "fuhrpark"]),
  fahrgemeinschaft_passagier_offen: Object.freeze(["fahrgemeinschaft", "einsatzleiter"]),
});

/** Le fait qui regle chaque avis, en une phrase : ce que le banc relit. */
export const FG_GLOCKEN_RETRAIT = Object.freeze({
  fahrgemeinschaft_abgelehnt: "une Fahrgemeinschaft est confirmee pour le meme jour et la meme Baustelle, ou le refus est leve",
  fahrgemeinschaft_fahrzeug_problem: "le probleme est clarifie (geklaert)",
  fahrgemeinschaft_passagier_offen: "le probleme est clarifie (geklaert)",
});

/** Le suffixe de destinataire : l Einsatzleitung garde l id historique. */
const mitRolle = (id, drole) => (drole && drole !== "einsatzleiter" ? `${id}:${drole}` : id);

/** `_abgelehnt` : un jour, une Baustelle, un lecteur. Un second refus pour le
 *  meme jour et la meme Baustelle REMPLACE l avis, il ne l empile pas. */
export const fgAbgelehntGlockenId = (datum, baustelle, drole) =>
  `fg-abgelehnt:${datum}:${slugig(baustelle)}:${drole}`;

export function fgAbgelehntGlockenIds(datum, baustelle, rollen = FG_GLOCKEN_LESER.fahrgemeinschaft_abgelehnt) {
  if (!datum || !String(baustelle || "").trim()) return [];
  return rollen.map((r) => fgAbgelehntGlockenId(datum, baustelle, r));
}

/** Les avis posés par le CONTROLE D ACTUALITE (§14) : cle = FG + type + debut du texte. */
export const fgProblemGlockenId = (fgId, typ, text, drole = "einsatzleiter") =>
  mitRolle(`fg-${typ}:${fgId}:${slugig(text).slice(0, 24)}`, drole);

/** L avis du Fuhrpark pour un vehicule en defaut, par FG. */
export const fgFahrzeugGlockenId = (fgId) => `fg-fz:${fgId}`;

/** Les avis d un probleme SIGNALE PAR UN HUMAIN : cle = identifiant du probleme. */
export const fgMeldungGlockenId = (problemId, drole) => `fg-problem:${problemId}:${drole}`;

/**
 * TOUS les ids qui parlent d un probleme : ceux de la saisie humaine ET ceux du
 * controle d actualite. Clarifier le cas les retire tous, d un seul lot.
 * @param p      { id, fgId, typ, text }
 * @param rollen les lecteurs du type (par defaut ceux du concept §21)
 */
export function fgProblemGlockenIds(p, rollen = null) {
  if (!p || !p.id) return [];
  const typ = String(p.typ || "sonstiges");
  const leser = rollen || FG_GLOCKEN_LESER["fahrgemeinschaft_" + typ] || ["fahrgemeinschaft", "einsatzleiter"];
  const ids = [];
  for (const r of leser) {
    ids.push(fgMeldungGlockenId(p.id, r));
    if (p.fgId) ids.push(fgProblemGlockenId(p.fgId, typ, p.text, r));
  }
  if (p.fgId && typ === "fahrzeug_problem") ids.push(fgFahrzeugGlockenId(p.fgId)); if (p.fgId && istStornoProblem(p)) for (const r of leser) ids.push(fgStornoGlockenId(p.fgId, r)); // 27.10.2026 · audit FG n°13
  return [...new Set(ids)];
}

/** 27.10.2026 · audit FG n°5 — « Fahrer fehlt » : un homme, UN JOUR. L id
 *  par personne seule faisait du constat du mardi l ecraseur de celui du
 *  lundi, et le retrait du lundi emportait le mardi. Le partage avec la
 *  cascade « Mitarbeiter entfernt » (S63, bord 3) reste : meme jour, meme id. */
export const fgFahrerFehltGlockenId = (maId, tag) =>
  `fg-fahrer-fehlt:${maId}:${String(tag || "").slice(0, 10)}`;

/** 27.10.2026 · audit FG n°13 — l avis « neu ordnen » de la cascade
 *  d annulation (`stornoKaskade`, branche `pruefen`) : une FG, un lecteur.
 *  Son cas est le probleme `sonstiges` que la cascade ouvre avec le meme
 *  motif (« Schicht storniert — … ») ; le clarifier retire l avis. Un AUTRE
 *  cas de la meme FG ne l emporte pas. */
export const fgStornoGlockenId = (fgId, drole) => `fg-storno:${drole}:${fgId}`;
export const istStornoProblem = (p) => !!p && String(p.typ || "sonstiges") === "sonstiges"
  && String(p.text || "").trim().startsWith("Schicht storniert");

/** NUIT 21.11.2026 (n°188) — « Fahrgemeinschaft möglich » : un jour, une Baustelle, un lecteur. L emetteur
 *  (`fgVorschlagRepository.speichern`) et le retrait (`entfernen`, quand la DERNIERE proposition ouverte du jour
 *  est tranchee) composent l id ICI. */
export const fgVorschlagGlockenId = (drole, datum, baustelle) => `fg-vorschlag:${drole}:${datum}:${slugig(baustelle)}`;
export function fgVorschlagGlockenIds(datum, baustelle, rollen) {   // `rollen` est REQUIS (condition CTRL du n°192) : l'appelant passe FG_VORSCHLAG_EMPFAENGER, la seule liste que le Rollen-Inventar connaît
  if (!datum || !String(baustelle || "").trim() || !Array.isArray(rollen)) return [];
  return rollen.map((r) => fgVorschlagGlockenId(r, datum, baustelle));
}
/** Reste-t-il une proposition OUVERTE (statut « Vorschlag » ou sans statut) ce jour-la sur cette Baustelle, hors `ohneId` ? */
export const fgVorschlagNochOffen = (liste, datum, baustelle, ohneId = null) => (Array.isArray(liste) ? liste : []).some((v) => v && v.id !== ohneId
  && v.datum === datum && slugig(v.baustelle) === slugig(baustelle) && (!String(v.status || "").trim() || v.status === "Vorschlag"));
