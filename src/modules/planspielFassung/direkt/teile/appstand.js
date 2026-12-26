// L'état de l'app tel que ses écrans se le partagent (script d'origine : ausfuhr/f/g0.js) : AS, le relais (AS.appStand()), et APPSTAND, ce qu'il contient maintenant.
// En plus du script : véhicules, matériel, logements et dossiers, que l'app ne dépose qu'à l'ouverture d'un écran V2 (demandé par C2-PLAN-DINGE et K8).
// Même chemin que wocheSelbst1221.js, pas à pas, pour qu'un échec se voie : là-bas « false » veut dire aussi bien « rien lu » que « le Wochenplan ouvert fait foi ».
import { torLaden } from './woche.js'
import { liestAlles } from '../lesesicht.js'
import { werDaAn, werDaMarke } from '../../../../lib/verfuegbarkeit/wirksam1226.js'
/** Les clés de la porte « Zusatz » de l'app (véhicules, matériel, logements, trajets proposés, dossiers) et ce qu'elles donnent à son état. */
export const ZUSATZ = Object.freeze({ 'state:fuhrpark': ['fuhrpark', 'fuehrerscheine'], 'state:material': ['material'], 'state:unterkunft': ['unterkuenfte'], 'state:fahrgemeinschaft_vorschlaege': ['fgVorschlaege'], 'state:verwaltung': ['dokumentTypen', 'maDokumente', 'schulungen'] })
/** Les jours que le moteur juge : de la semaine passée à la suivante (v2Zufuhr.js, WOCHE_VOR_TAGE et WOCHE_NACH_TAGE), un jour de marge. */
export const urteilTage = (montag) => Array.from({ length: 23 }, (_, i) => new Date(Date.parse(montag + 'T12:00:00Z') + (i - 8) * 864e5).toISOString().slice(0, 10))
/** « Alles lesen » : les pièces médicales n'arrivent pas (catégorie, au serveur) ; leur oui / non, si, d'avance. Pas de réponse : le dossier reste « nicht gelesen ». */
async function medizinLaden(K, SG) {
  const wer = K.wer ?? K.profil; if (!liestAlles(wer)) return
  try {
    const [M, r] = await Promise.all([import('../../../verwaltung/medizinUrteil.js'), SG.sGetStand('app:stammdaten', null)])
    const l = ((r.wert || {}).mitarbeiter || []).filter((m) => m && m.id != null), tage = urteilTage(K.montag)
    await M.medizinVorfragen(l.flatMap((m) => tage.map((datum) => ({ maId: String(m.id), datum }))))
  } catch (e) { console.warn('[planspiel-fassung] Nachweise: Antwort des Servers nicht gelesen', e) }
}
/** Les dépose dans l'état de l'app par sa porte, une fois par passage. → les champs dont la lecture est tombée (là, l'app rend le miroir de l'appareil). */
export const zusatzLaden = (K) => K.einmal('appZusatz', async () => {
  const [V, SG] = await Promise.all([import('../../../../lib/v2Zufuhr.js'), import('../../../../lib/storage.js')])
  await medizinLaden(K, SG)
  await V.v2ZusatzLaden({ an: () => true, sofort: true })
  const weg = await Promise.all(Object.entries(ZUSATZ).map(async ([key, felder]) => { try { return (await SG.sGetStand(key, null)).gefallen ? felder : [] } catch { return felder } }))
  return weg.flat()
})
const TABELLEN = ['plan_wochen', 'plan_bloecke', 'schichten', 'schicht_zeilen', 'schicht_bestaetigungen', 'tagesbericht_zuordnungen', 'tagesbericht_absagen', 'tagesbericht_funktionen',
  ...['plan:*', 'app:stammdaten', 'state:verf', 'state:antraege', 'state:qualis', 'state:conf', 'state:conf2', 'state:wa', ...Object.keys(ZUSATZ)].map((k) => 'app_state#' + k)], TABELLEN_DA = [...TABELLEN, 'verfuegbarkeit_woche', 'verfuegbarkeit_woche_geprueft']
export const teil = {
  name: 'appstand', behaelt: ['APPSTAND'], braucht: [], liefert: ['AS', 'APPSTAND'],
  // « Wer ist da? » (plan:verfuegbarkeit_woche_1226) : une ligne change, la ville recompte ; clé éteinte : la liste d'hier
  get tabellen() { return werDaAn() ? TABELLEN_DA : TABELLEN },
  spur: (K) => K.torSpur,   // qui lit AS lit peut-être aussi la porte de confirmation, posée ici : une réponse de plus le concerne
  async rechne(K) {
    const [T, Z, W, AS] = await Promise.all([import('../../../v2/kern/appTor.js'), import('../../../../lib/v2Zufuhr.js'), import('../../../v2/anschluss/wocheSelbst1221.js'), import('../../../v2/anschluss/appStand.js')])
    if (typeof T.appTorTeil('v2Zufuhr') !== 'function') T.appTorSetzen({ v2Zufuhr: () => Promise.resolve(Z) })
    await torLaden(K); T.appTorSetzen({ bestaetigungsTorGeladen: true })   // avant le dépôt : qui se réveille la voit déjà
    const [p, plan, weg] = await Promise.all([Z.v2WocheLaden(), Z.v2VertretungLaden(), zusatzLaden(K)])
    if (!p) throw new Error('Wochenplan nicht gelesen')   // l'état d'avant ne passe pas pour celui de maintenant
    W.wocheSelbstMelden(p, { an: () => true })            // un Wochenplan ouvert dans l'app garde la main : il est plus frais que nous
    if (plan && typeof plan === 'object') AS.appStandTeilMelden({ vertretungsplan: plan }, { an: () => true })
    const stand = AS.appStand(); if (!stand) throw new Error('Stand der App nicht da')
    // APPSTAND ne donne pas pour frais ce qui n'a pas été lu ; l'état partagé avec les écrans de l'app (AS) n'est pas touché
    const werDa = werDaMarke()   // undefined : clé éteinte, rien ne change
    return { AS, APPSTAND: weg.length || werDa !== undefined ? { ...stand, ...Object.fromEntries(weg.map((k) => [k, null])), ...(werDa === undefined ? {} : { werDa }) } : stand }
  },
}
