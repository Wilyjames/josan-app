// PLANSPIEL-FASSUNG, DIRECT (23.12.2026) — « nicht gelesen » ou « für dein Profil nicht sichtbar » ? Les maisons ne le disent pas : une source que
// l'écran du profil n'ouvre pas n'est pas lue, et s'écrit « nicht gelesen » comme une panne. Ici, la même règle que les lectures elles-mêmes
// (host/innenW3Lesen1222.js#W3_ANSICHTEN, sichtbareKategorien du Datencenter, innenModellEinsatz1222.js, motor/lesen.js) dit laquelle est un droit.
// Doute = « nicht gelesen » : un mot absent d'ici n'est jamais déclaré interdit.
import { ansichtenVon } from '../../../lib/roles.js'
import { rechtOderListe1219 } from '../../../lib/rollenRecht1219.js'
import { darfInnen } from '../../planspiel1215/lesen/innen/_innen.js'
import { WORT } from '../../planspiel1215/lesen/innen/modell1222/domaenen/_w3.js'
import { W3_ANSICHTEN, W3_QUELLEN } from '../../planspiel1215/host/innenW3Lesen1222.js'
import { PLANSPIEL_LEITUNG } from '../../planspiel1215/host/schalter.js'
import { sichtbareKategorien } from '../../datencenter/logic.js'

/** Les pièces du Datencenter, dans les mots de domaenen/_belege.js. */
const BELEGE = { au: 'Nachweise zur Abwesenheit', ma_dokument: 'Nachweise der Mitarbeiter', rechnung: 'Rechnungsdateien', ausgangsdokument: 'Dokumente zur Unterschrift', systemerzeugt: 'Dokumente aus der App', dokumentation: 'Dokumentationen', anschlag: 'Aushänge' }
/** Les mots de l'Einsatzleitung et l'écran qui ouvre chaque lecture. */
const EINSATZ = { Tankanfragen: ['fuel'], 'Abrufe beim Auftrag': ['projekte'] }
const MOTOR = ['Letzter Durchgang des Motors', 'Verlauf des Motors', 'Stufen der Aktionen']

/** Par maison, les mots de source que ce profil n'a pas le droit de lire. → (maison) => Set. Le même mot peut venir d'une autre lecture dans une autre maison. */
export function verdeckteWorte(profil) {
  const rechte = ansichtenVon(profil) || [], kat = new Set(darfInnen(rechte, W3_ANSICHTEN.belege) ? sichtbareKategorien(profil) : []), leitung = rechtOderListe1219('sonder.vollzugriff', profil, PLANSPIEL_LEITUNG)
  return (haus) => {
    const q = W3_QUELLEN[haus] || []
    return new Set([
      ...q.filter((n) => WORT[n] && W3_ANSICHTEN[n] && !darfInnen(rechte, W3_ANSICHTEN[n])).map((n) => WORT[n]),
      ...(q.includes('belege') ? Object.entries(BELEGE).filter(([k]) => !kat.has(k)).map(([, w]) => w) : []),
      ...(haus === 'einsatzleitung' ? Object.entries(EINSATZ).filter(([, a]) => !darfInnen(rechte, a)).map(([w]) => w) : []),
      ...(haus === 'zwilling' && !leitung ? MOTOR : []),
    ])
  }
}
