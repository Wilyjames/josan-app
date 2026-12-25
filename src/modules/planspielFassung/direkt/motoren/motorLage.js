// C2-INFO-FAELLE, point C (23.12.2026) — la crise du jour (moteur 4) et le mandat de la semaine (moteur 1) répondent aux sept questions d'INFO-STANDARD, comme un cas. PUR.
// Rien n'est recalculé : les phrases sont faites de ce que le Rechenkern a déjà rendu. Ce qui manque se dit. Les textes passent par `rein` (ni montant, ni motif privé).
import { GRUND_VERDECKT, WER, rein } from '../faelle/lage.js'
import { liste, mehrzahl, std } from './hilfen.js'

const punkt = (t) => (!t ? t : /[.!?]$/.test(t) ? t : t + '.'), zahl = (x) => String(x).replace('.', ',')
const orte = (l) => { const o = [...new Set(l.filter(Boolean))]; return o.length > 2 ? `${o.slice(0, 2).join(', ')} und ${o.length - 2} weitere` : o.join(', ') }
const quelle = (um) => `Wochenplan und Rechenkern der App${um ? `, gerechnet um ${um} Uhr` : ''}`
/** « krank » n'a rien à faire ici : l'absence, jamais son motif. */
const satz = (t) => { const x = rein(String(t || '').replace(/meldet sich krank/g, 'fällt aus')); return x === GRUND_VERDECKT ? 'Eine Person fällt aus.' : x }

/** @param KE la sortie de simkern/krise.js#kriseRechnen (ou null : rien à jouer) → la Lage, ou null */
export function kriseLage(KE, { titel, um = null, titelVon = (o) => o.titel } = {}) {
  if (!KE || KE.gelesen === false) return null
  const f = liste(KE.fristen), e = KE.ergebnis || {}, n = f[0] || null, p = liste(KE.plaene).find((x) => x.key === KE.empfohlen && x.option) || null, weg = new Set(liste(e.schichten).flatMap((s) => liste(s.verloren))).size
  const offen = f.reduce((q, x) => q + (x.minutenOffen || 0), 0), warum = [...new Set(liste(e.ereignisse).map((x) => satz(x.satz)).filter(Boolean))]
  return { was: titel, wen: [f.length ? mehrzahl(f.length, 'Schicht', 'Schichten') : null, orte(f.map((x) => x.baustelle)), weg ? mehrzahl(weg, 'Person fällt aus', 'Personen fallen aus') : null].filter(Boolean).join(' · ') || 'Keine Schicht betroffen',
    seit: 'Seit wann, ist nicht eingetragen', bis: n ? `${n.wann}, ${n.restText}` : 'Keine Frist: Keine kommende Schicht ist betroffen', warum: warum.length ? warum.map(punkt).join(' ') : 'Grund nicht eingetragen',
    folge: punkt((KE.ohneHandeln && KE.ohneHandeln.text) || (offen ? `Ohne Handeln fehlen ${zahl(std(offen))} Std` : 'Die Folge ist nicht gerechnet')), tun: p ? rein(titelVon(p.option)) || p.titel : (liste(KE.plaene)[0] || {}).grund || 'Kein fertiger Schritt in der App', wer: n ? WER[n.profil] || 'niemand eingetragen' : 'niemand eingetragen',
    quelle: quelle(um), dringend: !n ? 4 : n.stufe === 'laeuft' ? 1 : n.stufe === 'heute' ? 2 : 3 }
}
/** @param x { ziel, u } : le but « die Woche hält » du moteur inverse → la Lage, ou null (pas calculé) */
export function mandatLage(x, { wann = () => null, um = null } = {}) {
  const u = x && x.u; if (!u || !u.minuten) return null
  const m = u.minuten, l = liste(u.schritte), erst = l.filter((s) => s.segment).sort((a, b) => a.segment.von - b.segment.von)[0] || null, ue = u.uebernehmen, offen = std(m.offen), ohne = std(Math.max(0, m.offen - (m.mitUns || 0)))
  if (!m.offen) return { was: 'Die Woche ist vollständig besetzt', wen: 'Keine Schicht offen', seit: 'Seit wann, ist nicht eingetragen', bis: 'Keine Frist nötig', warum: punkt(rein(u.satz)) || 'Es fehlt keine Person.', folge: 'Es geht keine Stunde verloren.', tun: 'Nichts zu tun', wer: 'niemand', quelle: quelle(um), dringend: 4 }
  const f = liste(u.fehlt).map((q) => rein(q.text || q.satz)).filter((q) => q && q !== GRUND_VERDECKT), schichten = new Set(l.map((s) => s.engagementId)).size
  return { was: `${zahl(offen)} Std. dieser Woche sind noch nicht besetzt`, wen: [schichten ? mehrzahl(schichten, 'Schicht', 'Schichten') : null, orte(l.map((s) => s.baustelle))].filter(Boolean).join(' · ') || 'Keine Schicht genannt',
    seit: 'Seit wann, ist nicht eingetragen', bis: erst ? `bis ${wann(erst.segment)}: die erste Schicht` : 'Keine Frist eingetragen', warum: f.length ? f.slice(0, 2).map(punkt).join(' ') : punkt(rein(u.satz)) || 'Grund nicht eingetragen',
    folge: `Ohne diese Schritte bleiben ${zahl(offen)} Std. offen.${ohne ? ` Auch mit ihnen fehlen noch ${zahl(ohne)} Std.` : ''}`, tun: (ue && rein(ue.titel)) || (l[0] && rein(l[0].text)) || 'Kein fertiger Schritt in der App', wer: (erst && WER[erst.rolle]) || 'Einsatzleitung', quelle: quelle(um), dringend: 3 }
}
