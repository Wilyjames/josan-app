// ============================================================
//  NAVIGATION · LES RÉCENTS ET LES FAVORIS. (Clause 407, lot N4 ; clause
//  417 : 4A « sur l'appareil d'abord », 5A « groupe Favoriten en tête du
//  menu ».)
//
//  SUR L'APPAREIL, ET NULLE PART AILLEURS. Les deux listes vivent dans le
//  stockage du navigateur (`josan:navigation`), comme le pliage du menu :
//  aucune table, aucune migration, aucun écrit au Verlauf. Le Verlauf compte
//  des ACTES ; un passage sur un écran n'en est pas un, et l'écrire ferait
//  de la navigation une surveillance.
//
//  UNE ENTRÉE EST UNE ADRESSE (`lib/navigation/adresse.js`) et un titre lu au
//  moment où on l'a retenue. L'adresse ne porte jamais de nom ; le titre, lui,
//  reste sur l'appareil de la personne qui l'a vu.
//
//  UNE ADRESSE N'EST PAS UN DROIT : ouvrir un récent ou un favori repasse par
//  la relecture de l'adresse, donc par `go`, qui refuse avec son motif.
// ============================================================

export const MERK_KEY = "josan:navigation";
export const MAX_ZULETZT = 8;
export const MAX_FAVORITEN = 7;

const leer = () => ({ zuletzt: [], favoriten: [] });

const eintrag = (x) => (x && typeof x.pfad === "string" && x.pfad.startsWith("/") && x.pfad !== "/"
  ? { pfad: x.pfad, titel: String(x.titel || "").trim() || x.pfad } : null);

/** La forme sûre de ce qui a été lu : deux listes d'entrées valides, bornées. */
export function merkNormal(roh) {
  const r = roh && typeof roh === "object" ? roh : {};
  const liste = (l, max) => {
    const out = [];
    for (const x of Array.isArray(l) ? l : []) {
      const e = eintrag(x);
      if (e && !out.some((o) => o.pfad === e.pfad)) out.push(e);
      if (out.length >= max) break;
    }
    return out;
  };
  return { zuletzt: liste(r.zuletzt, MAX_ZULETZT), favoriten: liste(r.favoriten, MAX_FAVORITEN) };
}

/** Un endroit ouvert passe en tête des récents (sans doublon, huit au plus). */
export function zuletztMerken(stand, pfad, titel) {
  const s = merkNormal(stand);
  const e = eintrag({ pfad, titel });
  if (!e) return s;
  return { ...s, zuletzt: [e, ...s.zuletzt.filter((x) => x.pfad !== e.pfad)].slice(0, MAX_ZULETZT) };
}

export const istFavorit = (stand, pfad) => merkNormal(stand).favoriten.some((x) => x.pfad === pfad);

/**
 *  L'étoile : retient ou retire l'endroit. Au-delà de sept, rien ne s'ajoute
 *  et la réponse le dit (`voll`) : on ne pousse pas en silence le plus ancien
 *  dehors, il a été choisi.
 */
export function favoritUmschalten(stand, pfad, titel) {
  const s = merkNormal(stand);
  if (s.favoriten.some((x) => x.pfad === pfad)) {
    return { stand: { ...s, favoriten: s.favoriten.filter((x) => x.pfad !== pfad) }, voll: false };
  }
  const e = eintrag({ pfad, titel });
  if (!e) return { stand: s, voll: false };
  if (s.favoriten.length >= MAX_FAVORITEN) return { stand: s, voll: true };
  return { stand: { ...s, favoriten: [...s.favoriten, e] }, voll: false };
}

/** Monte un favori d'un rang (le premier ne monte plus). */
export function favoritHoch(stand, pfad) {
  const s = merkNormal(stand);
  const i = s.favoriten.findIndex((x) => x.pfad === pfad);
  if (i <= 0) return s;
  const f = [...s.favoriten];
  [f[i - 1], f[i]] = [f[i], f[i - 1]];
  return { ...s, favoriten: f };
}

/** Lecture sur l'appareil ; un stockage refusé ou illisible rend deux listes vides. */
export function merkLesen(speicher = (typeof localStorage !== "undefined" ? localStorage : null)) {
  try { return merkNormal(speicher ? JSON.parse(speicher.getItem(MERK_KEY) || "null") : null); }
  catch { return leer(); }
}

/** Écriture sur l'appareil ; un stockage refusé ne casse jamais la navigation. */
export function merkSchreiben(stand, speicher = (typeof localStorage !== "undefined" ? localStorage : null)) {
  try { if (speicher) speicher.setItem(MERK_KEY, JSON.stringify(merkNormal(stand))); } catch { /* navigation privée */ }
}

/**
 *  P040-01 (11.11.2026, l-revue-d) — CE QUE LE PROFIL CHOISI PEUT VOIR. Les listes sont rangées par
 *  COMPTE (geraete-konto.js `merkSpeicher`), pas par profil : après « Profil wechseln », un favori de
 *  l'autre profil restait au menu et à la loupe, et le tap était refusé et tracé (règle du 27.10 :
 *  « kein sichtbarer Menüpunkt ohne Recht »). Ici on CACHE sans effacer : la liste rangée ne change
 *  pas, le favori revient avec le profil qui l'a posé. L'écran se juge par le PREMIER segment de
 *  l'adresse (celui d'`adresseLesen`, relu ici : ce fichier ne dépend d'aucun module, banc N4).
 *  Ce n'est pas un droit : `go` reste le seul juge.
 */
export function merkSichtbar(stand, allow) {
  const s = merkNormal(stand);
  const a = new Set(Array.isArray(allow) ? allow.map(String) : []);
  const darf = (x) => a.has(String(x.pfad).split(/[?#]/)[0].split("/").filter(Boolean)[0] || "");
  return { zuletzt: s.zuletzt.filter(darf), favoriten: s.favoriten.filter(darf) };
}
