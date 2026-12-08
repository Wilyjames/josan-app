// ============================================================
//  ZWILLING · LN OFFENBACH (M3-LN, 08.12.2026) — LE RETOUR SIGNÉ CONFIRMÉ, SES DEUX LIENS PROPOSÉS.
//
//  LE FAIT (serveur, migration 20261208003400, clé `ln:offenbach_signal_1208`) : quand le retour signé d'un LN est
//  CONFIRMÉ (ln_mail_eingang_erledigen « bestaetigt », le geste « Unterschrift vorhanden ✓ » de LnVersandSchirm après
//  dokumentAblage.rueckgabe), le serveur émet la Glocke `ln_ruecklauf_bestaetigt` vers dispo:lnb, objet
//  « ln-ruecklauf-ok:<id du LN> ». La lage du Netz (tagesbericht_netz_lage) et le moteur (netz_motor_fakt_da) la lisent
//  déjà comme fait `glocke:ln_ruecklauf_bestaetigt` — sans autre pose.
//
//  LES LIENS (PROPOSITIONS, comme tout drahtVorschlaege.js : « offen » tant que la Leitung n'a pas dit « Ja ») :
//   · R39 meldet  ln_anforderung#3 — le LN signé est revenu (même étape que R03 « ln_eingereicht », côté Büro/Offenbach) ;
//   · S109 startet einsatz_zur_rechnung — un retour confirmé ouvre la facturation (même Ablauf que S41 « ln_akzeptiert ») ;
//     niveau ≤ 1 (proposer), la GF décide ; aucun garde-fou geld/kunde contourné : les étapes gardent leurs `schutz`
//     (einsatz_zur_rechnung#4 « kunde », #8 « unumkehrbar »), la table des décisions plafonne à 1.
//  ENDE_FAKT (katalog.js) : « ln_anforderung#3 » → `glocke:ln_ruecklauf_bestaetigt` n'y est PAS ajouté : la règle n'y admet
//  qu'un lien `meldet` VALIDÉ ; à poser (avec sa copie serveur netz_schritt_ende_katalog) après le « Ja » à R39.
//
//  CE FICHIER EST NEUF ET PUR (ni React, ni I/O, ni horloge ; aucun nom ; aucune paie). À LA LIVRAISON, AUCUN FICHIER NE
//  L'IMPORTE : les accroches (fonction de bord netz-vorschlaege : catalogue ; écrans « Verbindungen » / propositions :
//  textes) sont à poser avec la porte visuelle de ces écrans et le REDÉPLOIEMENT de netz-vorschlaege — fiche
//  docs/schalter/ln-offenbach-signal-1208.md. Tout AUS : `drahtKatalogLnOffenbach` rend le MÊME OBJET.
// ============================================================

/** La clé (serveur ET client). Seul « an » allume. */
export const LN_OFFENBACH_SIGNAL_SCHALTER = "ln:offenbach_signal_1208";
/** Le type de Glocke du fait (migration 20261208003400) et la forme de son objet. */
export const LN_RUECKLAUF_FAKT = "glocke:ln_ruecklauf_bestaetigt";
export const lnRuecklaufObjekt = (dokId) => `ln-ruecklauf-ok:${String(dokId == null ? "" : dokId).trim()}`;

/** Les deux liens proposés. */
export const DRAHT_LN_OFFENBACH_1208 = Object.freeze([
  Object.freeze({ id: "R39", von: LN_RUECKLAUF_FAKT, nach: "ln_anforderung#3", wirkung: "meldet", zwilling: "R03",
    wenn: "Unterschriebener Rücklauf eines Büro-LN (Offenbach) im LN-Versand bestätigt (Schalter ln:offenbach_signal_1208)" }),
  Object.freeze({ id: "S109", von: LN_RUECKLAUF_FAKT, nach: "einsatz_zur_rechnung", wirkung: "startet", zwilling: "S41",
    wenn: "Unterschriebener Rücklauf bestätigt — Einsatz zur Rechnung vorschlagen; die Geschäftsführung entscheidet (Schalter ln:offenbach_signal_1208)" }),
]);

/** true | false. `lesen` : la carte read_from (un objet : seul "an" allume) OU un lecteur ((k) => schalterAn(k) === true). */
export function lnOffenbachSchalter(lesen) {
  try {
    if (typeof lesen === "function") return lesen(LN_OFFENBACH_SIGNAL_SCHALTER) === true;
    return !!lesen && typeof lesen === "object" && !Array.isArray(lesen) && lesen[LN_OFFENBACH_SIGNAL_SCHALTER] === "an";
  } catch { return false; }
}

/** Le catalogue `basis` plus, À LA FIN, les deux liens quand la clé est AN. AUS : `basis`, le même objet. Un id déjà
 *  présent n'est jamais ajouté une seconde fois. */
export function drahtKatalogLnOffenbach(basis, an = false) {
  if (an !== true || !Array.isArray(basis)) return basis;
  const da = new Set(basis.map((d) => d && d.id));
  const dazu = DRAHT_LN_OFFENBACH_1208.filter((d) => !da.has(d.id));
  return dazu.length ? Object.freeze([...basis, ...dazu]) : basis;
}

/** Le lien d'id `id` si la clé est AN, sinon undefined (pour les textes de l'écran des propositions). */
export function lnOffenbachDraht(id, an = false) {
  return an === true ? DRAHT_LN_OFFENBACH_1208.find((d) => d.id === id) : undefined;
}
