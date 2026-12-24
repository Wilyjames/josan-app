// PLANSPIEL-FASSUNG, DIRECT · K2 (23.12.2026) — de la Stunde au Leistungsnachweis à la Rechnung, Schicht par Schicht. PUR.
// Aucune règle neuve : l'état du Nachweis vient de `lnManagementListe` (l'écran LN), la Rechnung de `rechnungAbgleich` (l'écran Rechnung),
// le paiement de `rechnungKreis1213`. Une source non lue = null, « nicht gelesen », jamais 0. Aucun montant, aucun nom, rien de la paie.
import { schichtBestaetigt } from '../../../lib/abwesendGedeckt1224.js'
import { lnManagementListe } from '../../ln/management.js'
import { lnVorhanden } from '../../ln/logic.js'
import { rechnungAbgleich } from '../../ln/rechnung.js'
import { bezahltVon } from '../../ln/rechnungKreis1213.js'
import { bezahltNachNr, nrSchluessel } from '../../ln/rechnungBezahlt.js'
import { weekEinsaetze, geplanteSchicht } from '../../../lib/woche.js'
import { dayDate, isoDay } from '../../../lib/dates.js'
import { einFensterAn, endeText } from '../../../lib/einFenster1222.js'
import { istKeinName } from '../../../lib/dispo/wocheErsetzenPlan.js'

const istObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v)
const txt = (v) => (v == null ? '' : String(v)).trim()
const r1 = (x) => Math.round(x * 10) / 10
export const LN_WORT = Object.freeze({ akzeptiert: 'angenommen', unterschrieben: 'unterschrieben', abgeleitet: 'aus dem Plan erstellt', eingereicht: 'eingereicht, zu prüfen', abgelehnt: 'abgelehnt', angefordert: 'kein Leistungsnachweis' })
export const RECHNUNG_WORT = Object.freeze({ zugeordnet: 'Rechnung zugeordnet', vorschlag: 'Rechnung vorgeschlagen, noch nicht bestätigt', manuell: 'Rechnung von Hand zu klären', abgelehnt: 'Vorschlag abgelehnt', offen: 'keine Rechnung' })
const istStand = (z) => (z === 'bezahlt' ? 'Rechnung bezahlt' : z === 'ueberfaellig' ? 'Rechnung überfällig' : z === 'offen' ? 'Rechnung gestellt, Zahlung offen' : null)

/** L'état de paiement d'une facture attribuée : 'bezahlt' | 'ueberfaellig' | 'offen' ; null = pas au registre. */
function zahlung(reg, idx, heute) {
  if (!reg) return null
  if (bezahltVon(reg, idx)) return 'bezahlt'
  const f = txt(reg.faellig).slice(0, 10)
  return /^\d{4}-\d{2}-\d{2}$/.test(f) && f < heute ? 'ueberfaellig' : 'offen'
}

/**
 * Une semaine. `lnState`, `rechnreg`, `zuordnung` null = pas lus. `heute` et `uhr` : l'instant du passage (AAAA-MM-JJ, HH:MM), jamais l'horloge.
 * → { montag, schichten: [{ id, tag, datum, vorbei, stunden, ln, lnText, belegt, gedeckt, rechnung, rechnungText, nr, zahlung }], nachgewiesen, berechnet, nichtGelesen }
 */
export function lnGeldWoche(woche, { lnState = null, stamm = null, dokumente = null, rechnreg = null, zuordnung = null, fin = null, heute = '', uhr = '24:00' } = {}) {
  if (!istObj(woche) || !Array.isArray(woche.blocks)) return null
  const lnDa = istObj(lnState), reDa = istObj(rechnreg) && Array.isArray(rechnreg.rows) && istObj(zuordnung)
  const nichtGelesen = [!lnDa && 'Leistungsnachweise', dokumente == null && 'Dokumente', !reDa && 'Rechnungsausgang'].filter(Boolean)
  const ln = new Map((lnManagementListe(woche, lnState || {}, stamm, dokumente)).map((e) => [`${e.bi}-${e.d}`, e]))
  const re = new Map(reDa ? rechnungAbgleich(woche, rechnreg, zuordnung, null, fin).eintraege.map((e) => [e.bi, e]) : []), idx = reDa ? bezahltNachNr(zuordnung) : null
  // les heures : celles que la chaîne compte (confirmées, avec un nom), jamais une place vide ; finies = la fenêtre de la chaîne
  const std = new Map(), an = einFensterAn(), jetzt = `${heute} ${uhr}`
  const noch = (d, von, bis) => { if (!an) return false; const e = endeText(d, von, bis); return e == null ? d >= heute : e > jetzt }
  for (const e of weekEinsaetze(woche)) {
    const h = (Number(e.net) || 0) / 60; if (h <= 0 || istKeinName(e.name) || !schichtBestaetigt(e, geplanteSchicht(e))) continue
    const k = `${e.block}-${e.tag}`, d = isoDay(dayDate(woche.monday, e.tag)), s = std.get(k) || { alle: 0, vorbei: 0 }
    s.alle += h; if (d <= heute && !noch(d, e.von, e.bis)) s.vorbei += h; std.set(k, s)
  }
  const schichten = [...ln.values()].map((e) => {
    const k = `${e.bi}-${e.d}`, s = std.get(k) || { alle: 0, vorbei: 0 }, r = re.get(e.bi) || null, rec = r && r.reg, z = r && r.klasse === 'zugeordnet' ? zahlung(rec, idx, heute) : null
    return { id: `schicht:${k}`, kasten: e.bi, tag: e.d, datum: e.dd ? isoDay(e.dd) : null, pflicht: e.nachweisPflichtig === true, stunden: r1(s.alle), stundenVorbei: r1(s.vorbei),
      ln: lnDa ? e.lnStatus : null, lnText: lnDa ? LN_WORT[e.lnStatus] || e.lnStatus : 'nicht gelesen', belegt: lnDa ? lnVorhanden(e.lnStatus) : null, gedeckt: !!e.gedecktVon,
      rechnung: reDa ? (r ? r.klasse : null) : null, rechnungText: !reDa ? 'nicht gelesen' : !r ? 'keine Rechnung nötig' : istStand(z) || RECHNUNG_WORT[r.klasse] || r.klasse, nr: r && r.klasse === 'zugeordnet' ? txt(r.rechnr) : null, zahlung: z }
  }).sort((a, b) => a.kasten - b.kasten || a.tag - b.tag)
  const summe = (ja, feld) => r1(schichten.filter(ja).reduce((a, s) => a + s[feld], 0)), zahl = (ja) => schichten.filter(ja).length
  const je = (feld) => { const o = {}; for (const s of schichten) if (s.pflicht && s[feld] != null) { const x = o[s[feld]] ||= { schichten: 0, stunden: 0 }; x.schichten += 1; x.stunden = r1(x.stunden + s.stunden) } return o }
  return { montag: isoDay(dayDate(woche.monday, 0)), schichten, nichtGelesen,
    nachgewiesen: lnDa ? { schichten: zahl((s) => s.belegt), stunden: summe((s) => s.belegt, 'stunden'), stundenVorbei: summe((s) => s.belegt, 'stundenVorbei'), je: je('ln') } : null,
    berechnet: reDa ? { schichten: zahl((s) => s.rechnung === 'zugeordnet'), stunden: summe((s) => s.rechnung === 'zugeordnet', 'stunden'), je: je('rechnung'), bezahlt: zahl((s) => s.zahlung === 'bezahlt') } : null }
}

/** Le registre des factures, compté comme l'écran : une facture une fois, sans les annulées. null = pas lu. */
export function rechnungenZaehlen(rechnreg, zuordnung, heute) {
  if (!istObj(rechnreg) || !Array.isArray(rechnreg.rows) || !istObj(zuordnung)) return null
  const idx = bezahltNachNr(zuordnung), vu = new Set(), o = { bezahlt: 0, offen: 0, ueberfaellig: 0, storniert: 0 }
  for (const r of rechnreg.rows) { const n = r && nrSchluessel(r.nr); if (!n || vu.has(n)) continue; vu.add(n); if (/^storn/i.test(txt(r.status))) o.storniert += 1; else o[zahlung(r, idx, heute)] += 1 }
  return o
}

/** Là où la chaîne (`wege` : id de Schicht → prouvée oui/non) et l'écran LN ne disent pas la même chose. Vide = égal. */
export function lnAbweichungen(LG, wege) {
  if (!LG || !LG.nachgewiesen) return null
  return LG.schichten.filter((s) => wege.has(s.id) && wege.get(s.id) != null && wege.get(s.id) !== s.belegt).map((s) => ({ id: s.id, kette: wege.get(s.id), schirm: s.ln }))
}
