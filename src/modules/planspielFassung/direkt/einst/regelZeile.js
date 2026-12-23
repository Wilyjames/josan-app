// La règle par ligne du catalogue (C2-STUFE4, 23.12.2026, manque dit par C2-PREMIUM-TELEFON). PUR.
//  Le serveur ne garde pas la règle : il garde les profils de la ligne (zwilling_katalog.profile). La règle suit du profil et de la maison, une à une,
//  dans l'ordre des onze Verteilregeln (AUFTRAG-Z1-1213). La règle 11 (Vertretung) dépend du jour : elle ne se lit pas dans la ligne.
const FACH = { einsatzleitung: 'einsatzleiter', wochenplan: 'einsatzleiter', baustelle: 'einsatzleiter', berichte: 'lnb', projektmanager: 'projektmanager', projekte: 'projektmanager', teamleiter: 'teamleiter', antraege: 'teamleiter', fuhrpark: 'fuhrpark',
  fahrgemeinschaft: 'fahrgemeinschaft', kraftstoff: 'kraftstoff', unterkunft: 'unterkunft', material: 'material', verwaltung: 'verwaltung', qm: 'qm', finanzen: 'statistiker', statistiker: 'statistiker', chefin: 'chefin', administrator: 'master', lohn: 'lohn' }
const EIGEN = { lohn: 3, chefin: 4, teamleiter: 5, master: 6, qm: 7 }, UNFALL = ['fuhrpark', 'verwaltung', 'einsatzleiter', 'qm']
/** @returns 1 à 10 : la règle qui envoie cette ligne à ce profil. */
export function regelVon(profil, haus, eintrag = '') {
  if (profil === 'cockpit') return 9
  if (profil === 'mitarbeiter' || profil === 'sakra') return 10
  if (/unfall/i.test(eintrag) && UNFALL.includes(profil)) return 8
  return FACH[haus] === profil ? 1 : EIGEN[profil] || 2
}
