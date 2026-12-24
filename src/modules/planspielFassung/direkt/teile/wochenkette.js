// LEIT (C2-KONZEPT-RECHTE, 23.12.2026) : les Schichten de la semaine avec leurs sept étapes et leurs huit conditions, pour un profil à qui l'app n'ouvre pas
// l'Einsatzleitung. Les gares et les ponts de la ville sont à tous ; le bâtiment, non.
//  Aucun droit élargi : c'est le lecteur de l'app (einsatzModellLesen) avec les écrans de CE profil ; une étape ou une condition dont la source lui est
//  fermée y est déjà « nicht gelesen », elle devient ici `zu`. Ne sortent que : chantier, jour, heures, étapes, conditions. Aucune personne, aucun geste.
//  L'Einsatzleitung ouverte à ce profil → LEIT = { schichten: null } : on lit la maison.
//  La maison n'a pas pu être lue (une clé tombée, rien d'avant : première ouverture) : le plan, lui, est lu. Les Schichten sortent d'ici avec leurs personnes ; la condition
//  dont la source est tombée y dit « nicht gelesen » (einsatzModellLesen#ohneGefallene), jamais `zu` : ce n'est pas un droit qui manque.
import { zeitVon } from '../kopf/rechnen.js'
import { worteFuer } from '../hilfe/luecke.js'
import { merkVon } from '../hilfe/innenLauf.js'
import { direktAn } from '../schalterDirekt.js'
const ZU = /^nicht gelesen/i
const schmal = (o, verweigert = true) => ({ id: o.id, art: 'schicht', name: o.name, stufe: null, zustand: o.zustand, grund: null, frist: null, stunden: o.stunden, unter: o.unter, zeit: zeitVon(o), kurz: o.unter ? String(o.unter).split(',')[0] : null,
  links: (o.links || []).filter((l) => (verweigert ? /^baustelle:/ : /^(baustelle|mitarbeiter|person):/).test(l)), weg: (o.weg || []).map((w) => ({ name: w.name, text: w.text, zustand: w.zustand })),
  bedingungen: (o.bedingungen || []).map((b) => ({ id: b.id, titel: b.titel, name: b.name, text: b.text, wer: b.wer, zustand: b.zustand, ...(verweigert && ZU.test(b.text || '') ? { zu: true } : {}) })) })

export const teil = {
  name: 'wochenkette', behaelt: true, braucht: ['BAU', 'IQ'], liefert: ['LEIT'], tabellen: [],
  async rechne(K, { gefallen = () => [], luecke = () => {} } = {}) {
    const haus = K.BAU['profil/einsatzleiter'], verweigert = !!haus && haus.art === 'verweigert'; if (!haus || haus.offen || (!verweigert && haus.art !== 'fehler')) return { LEIT: { schichten: null } }
    const [{ einsatzModellLesen }, { einsatzleitungModell }, { ansichtenVon }] = await Promise.all([import('../../../planspiel1215/host/innenModellEinsatz1222.js'), import('../../../planspiel1215/lesen/innen/modell1222/einsatzleitung.js'), import('../../../../lib/roles.js')]), merk = K.einmal ? await merkVon(K) : null
    const M = await einsatzModellLesen(K.IQ, { profil: K.profil, heute: K.heute, uhr: K.uhr, rechte: ansichtenVon(K.profil) || [], an: direktAn, merk })   // die Schalter und die Lesungen dieses Durchgangs, wie im Haus selbst (innenLauf.js#innenLeser) : ohne sie zählte ein Abwesender mit
    if (!M || !M.gelesen) throw new Error('Wochenplan: nicht gelesen')
    const schichten = einsatzleitungModell(M).objekte.filter((o) => o.art === 'schicht').map((o) => schmal(o, verweigert)), tot = gefallen()
    if (!verweigert && tot.length && tot[0] !== '*') luecke(tot, { worte: worteFuer(tot), seit: null })   // chaque condition le dit elle-même
    return { LEIT: { schichten } }
  },
}
