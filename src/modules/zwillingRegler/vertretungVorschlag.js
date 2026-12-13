// ============================================================
//  Z1 · CORRECTIF APRÈS L'AUDIT (13.12.2026, ch. 10 règle 11 et ch. 15 « tout est prérempli ») — LA VERTRETUNG PROPOSÉE.
//  Clé zwilling:katalog_ueberall_1213.
//
//  Le concept ne nomme aucune paire (ch. 10 : « ses lignes passent à son remplaçant » ; ch. 15 : « tout est prérempli,
//  trois réglages au plus par profil »). La règle retenue est la plus proche du métier : le profil voisin du même domaine
//  (ch. 9 et 11), qui connaît déjà les écrans et les objets ; à défaut, la Leitung qui porte les mêmes droits.
//    Administrator ↔ Geschäftsführung · Teamleiter ↔ Einsatzleitung · Kraftstoff ↔ Fuhrpark · Verwaltung ↔ QM ·
//    LN-Management ↔ Projektmanager · Unterkunft ↔ Fahrgemeinschaft · Statistiker → Projektmanager ·
//    Materialwirtschaft → Fuhrpark · Lohnbuchhaltung → Geschäftsführung (seule autre à voir la paie).
//  Ce n'est qu'une PROPOSITION : l'écran Verteilung la montre « Vorschlag » ; la Leitung la confirme d'un geste (le
//  serveur juge : zwilling_vertretung_setzen). Rien n'est écrit sans ce geste ; une Vertretung déjà réglée n'est jamais
//  remplacée par une proposition.
// ============================================================

export const VERTRETUNG_VORSCHLAG = Object.freeze({
  master: "chefin",
  chefin: "teamleiter",
  teamleiter: "einsatzleiter",
  einsatzleiter: "teamleiter",
  statistiker: "projektmanager",
  kraftstoff: "fuhrpark",
  fuhrpark: "kraftstoff",
  verwaltung: "qm",
  lohn: "chefin",
  material: "fuhrpark",
  lnb: "projektmanager",
  projektmanager: "lnb",
  unterkunft: "fahrgemeinschaft",
  fahrgemeinschaft: "unterkunft",
  qm: "verwaltung",
});

/** La proposition pour une ligne de l'écran ({ profil, vertretung }) : seulement quand rien n'est réglé. */
export function vorschlagFuer(x) {
  if (!x || x.vertretung) return null;
  const v = VERTRETUNG_VORSCHLAG[x.profil];
  return v && v !== x.profil ? v : null;
}

/** Les propositions encore ouvertes, dans l'ordre de l'écran : [{ profil, vorschlag }]. */
export function offeneVorschlaege(liste) {
  return (Array.isArray(liste) ? liste : []).map((x) => ({ profil: x && x.profil, vorschlag: vorschlagFuer(x) })).filter((x) => x.vorschlag);
}
