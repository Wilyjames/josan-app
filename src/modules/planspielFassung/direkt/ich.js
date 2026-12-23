// Wer sitzt vor der Stadt? Das angemeldete Profil in der Sprache der Seite, und welche Profile es ansehen darf.
// Der Bauer `profil` legt das Ergebnis als Z_profil.ich ab ; seite/wer.js sperrt damit den Wechsel.
// Das ist die ANSICHT. Was ein Profil nicht lesen darf, darf gar nicht erst in seine Daten: dafür gelten die Rechte der Datenbank.
export const SEITE_VON = {
  chefin: 'gf', master: 'ad', teamleiter: 'tl', einsatzleiter: 'el', unterkunft: 'uk', fahrgemeinschaft: 'fg', statistiker: 'st',
  projektmanager: 'pm', lohn: 'lo', kraftstoff: 'kr', fuhrpark: 'fp', verwaltung: 'vw', material: 'ma', lnb: 'ln', qm: 'qm',
};
// Der Administrator sieht jede Ansicht außer der Geschäftsführung: Sein Paket ist ohne Beträge (ohneBetraege.js), die Ansicht würde falsche zeigen.
const ANDERE = { chefin: () => true, master: (k) => k !== 'gf' };

/** @returns {{k: string, darf: string[]}} ein unbekanntes Profil wirft: lieber keine Stadt als die Stadt der Geschäftsführung */
export function ichVon(profil) {
  const k = Object.hasOwn(SEITE_VON, profil) ? SEITE_VON[profil] : null;
  if (!k) throw new Error('Für dieses Profil gibt es keine Stadt.');
  return { k, darf: ANDERE[profil] ? [...Object.values(SEITE_VON), 'mi', 'sa'].filter(ANDERE[profil]) : [k] };
}
