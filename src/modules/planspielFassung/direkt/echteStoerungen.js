// PLANSPIEL-FASSUNG, DIRECT · ce qui dérange vraiment la semaine en cours, trouvé par une règle dans l'état lu (PUR : rien n'est lu ni écrit ici).
//  · une Schicht à venir refusée par la personne inscrite → « ausfall » ; des jours qui se suivent = un seul événement ;
//  · un véhicule dont le TÜV est passé avant une Schicht à venir de la personne qui l'a → « tuev_ab ».
// Les plus proches d'abord. Une source non lue est nommée : l'absence d'événement ne veut alors pas dire « rien ».
import { tagVon, plusTage, ueberlappt } from '../../v2/kern/zeit.js'
import { montagVon } from '../../v2/anschluss/echt.js'
import { zellePerson } from '../../v2/personal/lesen/wocheLesen.js'
const liste = (x) => (Array.isArray(x) ? x : []), txt = (v) => (v == null ? '' : String(v)).trim()
const zelle = (w, a) => { const b = liste(w.blocks)[a.bi], r = liste(b && b.pers)[a.pi]; return liste(r && r.perDay)[a.d] }
const STEHT = new Set(['werkstatt', 'stillgelegt'])   // déjà hors service : ce n'est pas le TÜV qui l'arrête

/** @param woche  OZ.wocheHolen(EIN) ; antworten : [{ montag, bi, d, pi, st }] | null ; → { ereignisse, nichtGelesen } */
export function echteStoerungen({ stand, woche, antworten, heute }) {
  if (!woche || !woche.gelesen) return { ereignisse: [], nichtGelesen: ['Wochenplan'] }
  const { welt, jetzt, bis } = woche, nichtGelesen = [], kommt = new Map(liste(welt.engagements).filter((e) => e.segment && e.segment.von > jetzt && e.segment.von < bis).map((e) => [e.engagementId, e]))
  const ereignisse = []

  if (antworten == null) nichtGelesen.push('Antworten auf den Wochenplan')
  else {
    const jePerson = new Map()
    for (const w of liste(stand && stand.weeks)) for (const a of antworten) {
      if (a.st !== 'abgelehnt' || a.montag !== montagVon(w)) continue
      const e = kommt.get(`${w.tag}|${a.bi}|${a.d}`), p = zellePerson(zelle(w, a)), wer = p.maId || p.name
      if (e && wer) jePerson.set(wer, [...(jePerson.get(wer) || []), e.segment.von])
    }
    for (const [personId, l] of jePerson) {
      const tage = [...new Set(l.sort((a, b) => a - b).map(tagVon))]
      for (let i = 0; i < tage.length; i++) { const von = tage[i]; while (tage[i + 1] === plusTage(tage[i], 1)) i++; ereignisse.push({ t: Math.min(...l.filter((x) => tagVon(x) >= von)), e: { art: 'ausfall', personId, von, bis: tage[i] } }) }
    }
  }

  const fz = stand && stand.fuhrpark && stand.fuhrpark.fahrzeuge
  if (!Array.isArray(fz)) nichtGelesen.push('Fuhrpark')
  else for (const f of fz) {
    const tuev = txt(f && f.tuevBis).slice(0, 10); if (!/^\d{4}-\d{2}-\d{2}$/.test(tuev) || STEHT.has(txt(f.status))) continue
    const wer = liste(welt.fahrzeug && welt.fahrzeug.belegt).filter((z) => z && String(z.ressourceId) === String(f.id) && z.personId != null)
    const faehrt = liste(welt.personal && welt.personal.zuteilungen).map((z) => kommt.has(z.engagementId) && wer.some((b) => String(b.personId) === String(z.ressourceId) && (!b.segment || ueberlappt(b.segment, z.segment))) ? kommt.get(z.engagementId).segment.von : null).filter((x) => x != null && tagVon(x) > tuev)
    if (faehrt.length) ereignisse.push({ t: Math.min(...faehrt), e: { art: 'tuev_ab', fahrzeugId: f.id, ab: tuev < heute ? heute : plusTage(tuev, 1) } })
  }
  return { ereignisse: ereignisse.sort((a, b) => a.t - b.t || (JSON.stringify(a.e) < JSON.stringify(b.e) ? -1 : 1)).map((x) => x.e), nichtGelesen }
}
