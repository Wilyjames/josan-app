// Einweisung, Fahrt, Unterkunft (C2-SPERRE, 23.12.2026, Zeilen 10.1 und I.5) : ces trois conditions ne se mesuraient que dans le Kompass d'un écran ouvert ;
// sans lui, le Regelkreis de QM, Fahrgemeinschaft et Unterkunft disait « nicht gelesen ». Ici : LES MÊMES règles de l'app (jamais recopiées), sur la semaine en cours.
//  · ce que l'écran a déjà mesuré l'emporte : une règle présente dans `regelStand` n'est pas refaite ;
//  · une source refusée, tombée ou absente ne donne RIEN (la condition reste « nicht gelesen »), jamais 0 ;
//  · un cas trouvé n'entre que chez un profil qui atteint son écran ; les autres savent seulement qu'il y en a (« offen »).
// LECTURE SEULE : rien n'est publié au serveur.
import { frisch } from '../teile/graph.js'
const obj = (v) => !!v && typeof v === 'object'
/** Les règles, et la source de la file (lib/entscheidungen.js) que chacune lit. */
export const NACHMESSEN = Object.freeze({ einweisung_fehlt: 'einweisungFehlt', fahrt_nach_planaenderung: 'fahrtNachPlanaenderung', unterkunft_fehlt: 'unterkunftFehlt' })

/** → { [regel]: cas[] } ; une règle absente n'a pas pu être mesurée. */
export async function messen({ week, unterkunft, fahrten, stamm, jetzt }) {
  if (!obj(week) || !Array.isArray(week.blocks)) return {}
  const [E, QM, UK, FG, W, F] = await Promise.all([import('../../../../lib/entscheidungen.js'), import('../../../../lib/smart/qmQuellen.js'), import('../../../unterkunft/menue.js'), import('../../../fahrgemeinschaft/menue.js'), import('../../../../lib/woche.js'), import('../../../../lib/format.js')])
  const einsaetze = W.weekEinsaetze(week), start = (n) => { const m = (Array.isArray(stamm.mitarbeiter) ? stamm.mitarbeiter : []).find((x) => x && F.gleicherName(x.name, n)); return (m && m.start) || '' }
  const welt = { jetzt: jetzt.toISOString(), einweisungFehlt: QM.einweisungFehltListe(week, jetzt),
    fahrtNachPlanaenderung: FG.fahrtNachPlanaenderungListe({ week, einsaetze, fahrgemeinschaften: obj(fahrten) && Array.isArray(fahrten.fahrgemeinschaften) ? fahrten.fahrgemeinschaften : null }),
    unterkunftFehlt: obj(stamm) ? UK.unterkunftFehltListe({ week, einsaetze, unterkuenfte: obj(unterkunft) && Array.isArray(unterkunft.unterkuenfte) ? unterkunft.unterkuenfte : null, baustellenAdr: stamm.baustellenAdr || null, regeln: null, startVon: start }) : undefined }
  const alle = E.entscheidungen(welt)
  return Object.fromEntries(Object.entries(NACHMESSEN).filter(([, q]) => Array.isArray(welt[q])).map(([r]) => [r, alle.filter((f) => f.regel === r && !f.nichtGemessen)]))
}

/** Une seule fois par passage. Rend (file d'un profil, profil) → la même file, complétée. */
export async function nachmessen(K) {
  const einmal = K.einmal ? (f) => K.einmal('nachmessen', f) : (f) => f(), je = await Promise.resolve().then(() => einmal(async () => {
    const [SG, EF] = await Promise.all([import('../../../../lib/storage.js'), import('../../../../lib/einFenster1222.js')])
    const week = (((K.Q || {}).leitstand || {}).weeks || []).find((w) => EF.montagDer(w) === K.montag); if (!week) return {}
    const [unterkunft, fahrten, stamm] = await Promise.all(['state:unterkunft', 'state:fahrgemeinschaften', 'app:stammdaten'].map((k) => frisch(SG, k).then((r) => (r.da ? r.wert : null))))
    return messen({ week, unterkunft, fahrten, stamm, jetzt: new Date(K.jetzt) })
  })).catch(() => ({}))
  const [E, R] = await Promise.all([import('../../../../lib/entscheidungen.js'), import('../../../../lib/roles.js')])
  return (f, profil) => ergaenzt(f, je, (r) => (R.ansichtenVon(profil) || []).includes(E.zielFuer(r, profil)))
}
/** Pur : la file (`faelle` null = pas lue : rien n'y entre) et ce qui a été mesuré ici. */
export function ergaenzt(f, je, sieht) {
  if (!f || !Array.isArray(f.faelle)) return f
  const neu = Object.entries(je || {}).filter(([r]) => !(f.regelStand || {})[r]); if (!neu.length) return f
  const dazu = neu.filter(([r]) => sieht(r)).flatMap(([, l]) => l)
  return { ...f, faelle: [...f.faelle, ...dazu], regelStand: { ...f.regelStand, ...Object.fromEntries(neu.map(([r, l]) => [r, l.length && !sieht(r) ? 'offen' : 'leer'])) } }
}
