// K4 · 23.12.2026 — Teil « dokumente » : Tankbeleg, Führerschein, Nachweis et Leistungsnachweis, à leur place dans la ville, avec ce qu'ils retiennent
// et ce qu'ils viennent de libérer. Pas de script d'origine : c'est un ajout. Le calcul est pur (../dokumente.js) ; ici, une seule lecture de plus :
// la porte de planification de l'app (maPlanbar), sur state:verwaltung SEUL, jamais la Personalakte.
import { serverTyp } from '../../../verwaltung/medizinUrteil.js'
import { dokumenteAus, vergleich, rechnungSatz } from '../dokumente.js'

const L = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : [])
const plus = (tag, n) => { const [j, m, t] = tag.split('-').map(Number); return new Date(Date.UTC(j, m - 1, t + n)).toISOString().slice(0, 10) }

/** { tor : personne → [{ dokumentId, fuer }] (la porte est fermée à cause de ce document), ersatz : les documents pas encore contrôlés qui remplacent un
 *  exemplaire échu ou refusé, sans exemplaire valable à côté }, ou null quand le registre n'est pas lu. Un motif médical n'est ni nommé ni compté : il n'a pas de maison ici. */
export async function sperrenLesen(personen, tag, { S = null, F = null, V = null, K = null } = {}) {
  try {
    [S, F, V, K] = await Promise.all([S || import('../../../../lib/storage.js'), F || import('../../../../lib/leseFehler.js'), V || import('../../../verwaltung/logic.js'), K || import('../../../../lib/funktionen.js').catch(() => ({}))])
    const aus = { gefallen: null }, r = await S.sGet('state:verwaltung', null, aus)
    if (r == null || F.leseFehlerFuer('state:verwaltung') || !S.frischGelesen('state:verwaltung')) return null
    const W = r || {}, typen = L(W.dokumentTypen), med = new Set(typen.filter((t) => serverTyp(t) || t.medizinisch === true).map((t) => t.id)), je = new Map(), ersatz = new Set(), am = new Date(`${tag}T12:00:00Z`)
    const doks = new Map(); for (const d of L(W.maDokumente)) if (!d.deletedAt) doks.set(d.mitarbeiterId, [...(doks.get(d.mitarbeiterId) || []), d])
    const gut = (d) => V.dokumentPruefung(d) === 'geprueft' && (!d.ablaufAm || d.ablaufAm.slice(0, 10) >= tag), tot = (d) => V.dokumentPruefung(d) === 'ungueltig' || (d.ablaufAm && d.ablaufAm.slice(0, 10) < tag)
    for (const l of doks.values()) for (const d of l) { if (gut(d) || tot(d) || med.has(d.typId)) continue; const g = l.filter((x) => x !== d && x.typId === d.typId); if (g.some(tot) && !g.some(gut)) ersatz.add(String(d.id)) }
    const kurz = typeof K.funktionsKuerzel === 'function' ? K.funktionsKuerzel : (x) => x
    for (const p of L(personen)) {
      if (!doks.has(p.id)) continue
      const g = V.maPlanbar(doks.get(p.id), typen, V.funktionenVon(p, W.maFunktionen), am, W.einstellungen || null, { maId: p.id }).gruende.filter((x) => x.dokumentId && !med.has(x.typId))
      if (g.length) je.set(String(p.id), g.map((x) => ({ dokumentId: x.dokumentId, fuer: (x.funktionen || []).map(kurz).join(', ') })))
    }
    return { tor: je, ersatz }
  } catch { return null }
}

/** Les écrans du profil, et la catégorie des Nachweise du Datencenter s'il la voit (la même règle que l'écran). null = règle non chargée. */
export async function schirmeLesen(profil) {
  try {
    const [R, D] = await Promise.all([import('../../../../lib/roles.js'), import('../../../datencenter/logic.js')]), a = R.ansichtenVon(profil)
    return [...a, ...(a.includes('datencenter') && D.sichtbareKategorien(profil).includes('ma_dokument') ? ['kategorie:ma_dokument'] : [])]
  } catch { return null }
}

export const teil = {
  name: 'dokumente', braucht: ['BAU', 'IQ'], gern: ['LNGELD'], liefert: ['DOKUMENTE'],
  tabellen: ['app_state#state:fuelreq', 'app_state#state:fuhrpark', 'app_state#state:verwaltung', 'app_state#state:qualis', 'app_state#state:ln'],
  kopieSelbst: ['state:fuelreq'],   // il ne lit pas cette clé : la maison Kraftstoff la lit et le dit (teile/bau.js)
  async rechne(K) {
    const ansichten = await schirmeLesen('wer' in K ? K.wer : K.profil)
    const jetzt = dokumenteAus({ ansichten, BAU: K.BAU, schichten: Array.isArray(K.IQ.schichten) ? K.IQ.schichten : null, sperren: await sperrenLesen(K.IQ.mitarbeiter, K.heute), heute: K.heute, sonntag: plus(K.montag, 6) })
    // l'état de la Rechnung : seulement s'il vient d'être lu dans ce passage (`gern` met lnGeld avant), jamais celui d'avant
    const davor = K.werte.get('DOKUMENTE') || (('letzte' in K && K.letzte.get('DOKUMENTE')) || {}).wert || null, von = (h) => new Map(L(((K.BAU[h] || {}).m || {}).objekte).map((o) => [o.id, o]))
    const kraft = [...von('kraftstoff').values()].filter((o) => /^bestand:/.test(o.id)), wagen = von('fuhrpark')
    const zu = new Set(kraft.flatMap((o) => L(o.teile).filter((t) => t.grund === 'abgeschlossen').map((t) => 'tankbeleg|' + t.id)))
    const frisch = 'zeiten' in K && K.zeiten.get('LNGELD') === K.jetzt, geld = frisch && ansichten && ['finanzen', 'rentab'].some((a) => ansichten.includes(a)) ? K.werte.get('LNGELD') : null, offen = (h) => (h.art === 'stunden' ? rechnungSatz(h, geld) : h.art !== 'fahrzeug' ? [] : L((wagen.get(h.id) || {}).bedingungen).filter((b) => b.zustand === 'blockiert').map((b) => `${h.name}: ${b.name}`))
    return { DOKUMENTE: { ...jetzt, ...vergleich(davor, jetzt, { heute: K.heute, uhr: K.uhr, erledigt: (k) => zu.has(k), offen }) } }
  },
}
