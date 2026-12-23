// PLANSPIEL-FASSUNG, DIRECT · les petites aides communes des Teile des neuf moteurs. PUR : aucune lecture, aucune date en dur.
export const liste = (x) => (Array.isArray(x) ? x : [])
/** Le lieu de chaque profil dans la ville. */
export const ORT = Object.freeze({ einsatzleiter: 'einsatzleitung', projektmanager: 'projektmanager', teamleiter: 'teamleiter', lnb: 'berichte', fuhrpark: 'fuhrpark', verwaltung: 'verwaltung', qm: 'qm', kraftstoff: 'kraftstoff', unterkunft: 'unterkunft', fahrgemeinschaft: 'fahrgemeinschaft', material: 'material', statistiker: 'statistiker', chefin: 'chefin', master: 'administrator', lohn: 'lohn', mitarbeiter: 'mitarbeiter', sakra: 'sakra' })
export const GLIED = Object.freeze(['Beauftragt', 'Geplant', 'Bestätigt', 'Durchgeführt', 'Nachgewiesen', 'Freigegeben', 'Bilanz'])
export const std = (min) => (min == null ? null : Math.round(min / 6) / 10)
export const rund = (x) => (x == null ? null : Math.round(x * 10) / 10)
export const de = (iso) => (iso ? String(iso).slice(0, 10).split('-').reverse().join('.') : null)
/** « … TT.MM.JJJJ … » → JJJJ-MM-TT ; sans date : null. */
export const isoAus = (t) => { const m = /(\d\d)\.(\d\d)\.(\d{4})/.exec(String(t || '')); return m ? `${m[3]}-${m[2]}-${m[1]}` : null }
export const plus = (tag, n) => { const d = new Date(tag + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) }
/** L'identifiant de semaine de l'app pour un lundi : « TT.MM-TT.MM.JJ ». */
export const wocheTag = (montag) => { const [, m, t] = montag.split('-'), [j, m2, t2] = plus(montag, 6).split('-'); return `${t}.${m}-${t2}.${m2}.${j.slice(2)}` }
export const mehrzahl = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`
const WT = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa']
/** Une Schicht en clair ; `teile` = berlinTeile de v2/kern/zeit.js. */
export const wannVon = (teile) => (sg) => { const a = teile(sg.von), b = teile(sg.bis); return `${WT[new Date(a.tag + 'T12:00:00Z').getUTCDay()]} ${de(a.tag)}, ${a.uhr}–${b.uhr} Uhr` }

/** Les noms et identifiants d'un passage : personne, véhicule, Schicht de la semaine en cours, options écrites pour la page. */
export function namenVon({ BAU, ST, montag }) {
  const ma = new Map(liste(ST && ST.mitarbeiter).map((m) => [String(m.id), String(m.name || m.n || '').replace(/\s+/g, ' ').trim()]))
  const fz = new Map(objekte(BAU, 'fuhrpark').map((o) => [o.id, o.name])), woche = wocheTag(montag) + '|'
  const maName = (id) => ma.get(String(id)) || null, fzName = (id) => fz.get('fahrzeug:' + id) || null
  const bauId = (eid) => { const m = /\|(\d+)\|(\d+)$/.exec(eid || ''); return m && String(eid).startsWith(woche) ? `schicht:${m[1]}-${m[2]}` : null }
  const optVon = (o) => ({ rang: o.rang, titel: o.titel, satz: o.satz, gerettet: std(o.minutenGerettet), sicher: std(o.minutenSicher), offen: std(o.minutenOffen), warum: o.warum || [],
    schritte: liste(o.schritte).slice(0, 12).map((s) => ({ text: s.text, objekt: bauId(s.schichtId), person: s.personId ? maName(s.personId) : null, personId: s.personId || null, fahrzeug: s.fahrzeugId ? fzName(s.fahrzeugId) : null, zuBestaetigen: s.zuBestaetigen || [] })), schritteGesamt: liste(o.schritte).length,
    aktionen: liste(o.aktionen).map((a) => a.art), handarbeit: liste(o.handarbeit).slice(0, 12).map((h) => ({ text: h.text, ort: ORT[h.profil] || null })), nebenwirkungen: liste(o.effekte).slice(0, 8).map((e) => ({ text: e.text, stunden: std(e.minuten), ort: ORT[e.profil] || null })) })
  return { maName, fzName, bauId, optVon, woche }
}
/** Les objets d'une maison ; une maison non lue rend une liste vide (et `gelesen` le dit). */
export const gelesen = (BAU, d) => !!(BAU && BAU[d] && BAU[d].m)
export const objekte = (BAU, d) => (gelesen(BAU, d) ? liste(BAU[d].m.objekte) : [])
/** La tête d'un moteur : son nom, son état et sa phrase, tels que le modèle des neuf moteurs de l'app les dit. */
export const kopfVon = ({ MOTORENZ, WERTE }) => { const Z = Object.fromEntries(MOTORENZ.zeilen.map((z) => [z.id, z])); return (id, ergebnis) => ({ id, name: Z[id].name, macht: Z[id].macht, zustand: Z[id].zustand, wort: Z[id].wort, satz: Z[id].gerade, um: WERTE.um, ergebnis }) }
