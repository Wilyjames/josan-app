// C2-INFO-FAELLE lot 4 (23.12.2026) — où et combien d'heures, pour un Vorgang dont le fait ne dit ni l'un ni l'autre. PUR.
// Les écrans ne publient qu'une référence hachée (n3Emittenten1213, planAenderung, assistenten, 20261218525000) : aucun nom ne part au serveur, et le
// Vorgang arrivait donc sans lieu. Ici, chez un lecteur qui a déjà le plan sous les yeux, la même chaîne est hachée de nouveau et comparée. Rien n'est lu ni envoyé en plus.
// Jamais le titre d'un papier ni un motif ; `person` (un identifiant) seulement quand la Meldung elle-même vise une personne, jamais pour une Schicht sans Besetzung. Une référence non reconnue garde sa raison ; rien n'est deviné.
import { kurzHash } from '../../../zwillingZustand/kurzHash.js'
import { fahrzeugKette, projektKette, schichtKette } from '../../../zwillingZustand/objektSchluessel1213.js'
import { liste, plus } from './hilfen.js'
import { md5 } from './md5.js'

const klein = (x) => String(x == null ? '' : x).trim().replace(/\s+/g, ' ').toLowerCase()
export const OHNE = 'Ort nicht eingetragen: Die Meldung nennt keine Schicht.'
const NUR_WOCHE = 'Die Meldung nennt nur die Woche. Welche Schicht sich geändert hat, steht nicht darin.'
const KEINE_SCHICHT = 'Dafür steht im gelesenen Plan keine kommende Schicht.'

/**
 * @param e { schichten: { [id]: { baustelle, von, bis } }, leute: { [id]: [personId] }, projekte, personen: [id], fahrzeuge: [id], nachweise: [{ id, person, schichten: [schichtId] }] | null }
 * → (objektArt, ref, fristTag) → { ids: [schichtId], name?: string, grund?: string } | null (référence inconnue)
 */
export function ortFinder({ schichten = {}, leute = {}, projekte = [], personen = [], fahrzeuge = [], nachweise = null } = {}) {
  const ids = Object.keys(schichten), jeP = new Map(), jeOrt = new Map(), je = new Map()
  for (const id of ids) { for (const p of liste(leute[id])) { if (!jeP.has(String(p))) jeP.set(String(p), []); jeP.get(String(p)).push(id) } const o = klein(schichten[id].baustelle); if (!jeOrt.has(o)) jeOrt.set(o, []); jeOrt.get(o).push(id) }
  const setze = (art, ref, x) => { if (ref) je.set(`${art}:${String(ref).toLowerCase()}`, x) }
  for (const id of ids) { const [, w, b, d] = /^(.+)\|(\d+)\|(\d+)$/.exec(id) || []; if (w) { setze('schicht', `${w}:${b}:${d}`, { ids: [id] }); setze('schicht', kurzHash(schichtKette(w, b, d)), { ids: [id] }) } setze('schicht', `schicht|${id}`, { ids: [id] }); setze('ln', kurzHash(id), { ids: [id] }) }
  for (const p of liste(projekte)) if (p && p.id) { const name = String(p.name || '').trim() || null, x = { ids: jeOrt.get(klein(name)) || [], name }; setze('projekt', kurzHash(projektKette(p.id) || `projekt|${p.id}`), x) }
  for (const [o, l] of jeOrt) if (o && o !== '—') setze('baustelle', kurzHash(`baustelle|${o}`), { ids: l, name: schichten[l[0]].baustelle })
  for (const p of personen) setze('person', kurzHash(`person|${p}`), { ids: jeP.get(String(p)) || [], person: String(p) })
  for (const n of liste(nachweise)) setze('dokument', kurzHash(`nachweis|${n.id}`), { ids: liste(n.schichten).filter((id) => schichten[id]), person: n.person || null })
  const pro = new Map(liste(projekte).filter((p) => p && p.id).map((p) => [klein(p.id), p])), fahrer = new Map()
  return (art, ref, tag, tagVon) => {
    const r = String(ref || '').toLowerCase(), da = je.get(`${art}:${r}`)
    if (da) return da
    if (art === 'funktion') return { ids: [], grund: 'Betrifft das Büro, keine Baustelle.' }
    if (art === 'lv_position') { const p = pro.get(r.split(':')[0]); return p ? { ids: jeOrt.get(klein(p.name)) || [], name: p.name } : null }
    if (art === 'fahrzeug' && r.startsWith('fg-') && tag) {   // la clé du chauffeur absent : sa personne et son jour
      if (!fahrer.has(tag)) fahrer.set(tag, new Map(personen.map((p) => ['fg-' + md5(`fahrt-fahrer-fehlt:${p}:${tag}`).slice(0, 16), String(p)])))
      const p = fahrer.get(tag).get(r); return p ? { ids: liste(jeP.get(p)).filter((id) => tagVon(schichten[id].von) === tag), person: p } : null
    }
    if (art === 'fahrzeug') { const f = fahrzeuge.find((x) => klein(x) === r || kurzHash(fahrzeugKette(x)) === r); return f ? { ids: jeP.get(String(f)) || [], grund: 'Für dieses Fahrzeug ist hier keine kommende Schicht eingetragen.' } : null }
    return null
  }
}

/**
 * Le lieu, les heures à venir et leur début pour un Vorgang de modell.js#vorgaengeBilden. Ce qu'il a déjà n'est pas touché.
 * @param o { finde, schichten, jetzt (minutes), tagVon, plan : ce lecteur a le droit de voir le plan }
 * → { wo, minuten, ab, ids, person, team, grund } ; `team` : combien de personnes dans les Schichten à venir ; `grund` dit pourquoi lieu ou heures manquent
 */
export function vorgangOrt(v, { finde, schichten, leute = {}, jetzt, tagVon, plan = true, istPerson = () => true }) {
  const eigene = liste(v.schichten).map((s) => s.id)
  let ids = eigene, name = null, person = null, grund = null, bekannt = eigene.length > 0
  const typen = new Set(liste(v.ursachen).map((u) => u.typ)), tag = Number.isInteger(v.frist) ? tagVon(v.frist) : null
  if (!eigene.length) for (const t of liste(v.teile)) {
    const m = /^dossier:([^:]+):(.+)$/.exec(t); if (!m) continue
    const x = finde(m[1], m[2], tag, tagVon); if (!x) continue
    bekannt = true; ids = [...new Set([...ids, ...x.ids])]; name = name || x.name || null; person = person || x.person || null; grund = grund || x.grund || null
  }
  if (!bekannt && typen.has('schicht_verschoben') && tag) {
    const bis = plus(tag, 7), w = Object.values(schichten).filter((s) => { const t = tagVon(s.von); return t >= tag && t < bis }), orte = [...new Set(w.map((s) => s.baustelle).filter((o) => o && o !== '—'))]
    return { wo: plan && orte.length ? orteText(orte) : null, minuten: null, ab: null, ids: [], person: null, team: null, grund: NUR_WOCHE }
  }
  const kommt = ids.map((id) => ({ id, ...schichten[id] })).filter((s) => s.bis > jetzt).sort((a, b) => a.von - b.von), orte = [...new Set((kommt.length ? kommt : ids.map((id) => schichten[id])).map((s) => s && s.baustelle).filter((o) => o && o !== '—'))]
  const wo = plan ? v.wo || (orte.length ? orteText(orte) : name) || null : null
  return { wo, minuten: eigene.length ? v.minuten : kommt.length ? kommt.reduce((n, s) => n + s.bis - s.von, 0) : null, ab: kommt.length ? { von: kommt[0].von, bis: kommt[0].bis } : null, ids, person, team: kommt.length ? new Set(kommt.flatMap((s) => liste(leute[s.id])).filter(istPerson)).size : null,
    grund: !plan ? null : kommt.length ? null : grund || (!bekannt ? OHNE : ids.length ? 'Die Schicht ist schon vorbei.' : KEINE_SCHICHT) }
}
const orteText = (l) => (l.length > 2 ? `${l.slice(0, 2).join(', ')} und ${l.length - 2} weitere` : l.join(', '))

/** La semaine en cours d'abord, puis ce qui a des heures devant lui, puis l'ordre reçu (Frist). */
export function nachWoche(l, { von, bis }) { const r = (x) => (x.ort.ab ? (x.ort.ab.von >= von && x.ort.ab.von < bis ? 0 : 1) : 2); return l.map((x, i) => [x, i]).sort((a, b) => r(a[0]) - r(b[0]) || a[1] - b[1]).map(([x]) => x) }
