// ============================================================
//  JOSAN UND ZWILLING, EIN KOPF · DIE REIHENFOLGE VON « DAS BRENNT » (ZWILLING-SMART-1, 24.12.2026). PUR.
//  Vu en production : Wily commençait par « 21 Schichten warten auf eine Zusage », la page par la Baustelle sans personne. Deux ordres pour une même liste.
//  Ici LA règle de la page (seite/ueberblick.js#ordne), ligne pour ligne : la Stufe (jetzt, bis morgen, diese Woche, später) ; ce qui tient une Schicht avant les papiers ;
//  ce qui finit aujourd'hui ; les heures perdues ; les personnes ; l'heure la plus proche. À égalité, l'ordre d'avant (gefahr.js#rangNeu).
//  __tests__/reihenfolge.test.js joue le code de la page servie sur les mêmes cas : même premier cas, même liste.
// ============================================================
import { berlinMinuten, berlinTeile } from '../../v2/kern/zeit.js'
import { rangNeu, gefahrVon, schichtenVon, gruppeVon, sorteVon, sonntagVon } from './gefahr.js'
import { plusTage } from './frage.js'

const L = (x) => (Array.isArray(x) ? x : [])
/** Ce que l'app a déjà calculé pour ce cas (dringend, stunden, letzte Uhrzeit) vaut d'abord. */
const LA = (f) => { const a = f.lage; return a && a.dringend >= 1 && a.dringend <= 4 ? a : null }
const fristTag = (f) => { const m = /^(\d\d)\.(\d\d)\.(\d{4})(?:, (\d\d:\d\d))?/.exec(f.bis || ''); return m ? { tag: `${m[3]}-${m[2]}-${m[1]}`, uhr: m[4] || '' } : null }

/** @returns (l) => les cas dans l'ordre de la page ; `b` : { D1, D2, kern }. Sans l'heure de la lecture : la liste telle quelle. */
export function ordnerNeu(b) {
  const { kern } = b || {}; if (!kern || !Number.isFinite(kern.jetzt)) return (l) => [...l]
  const J = kern.jetzt, HEUTE = kern.heute || berlinTeile(J).tag, SO = sonntagVon(HEUTE), schichten = schichtenVon(b), alt = rangNeu({ heute: HEUTE, jetzt: J })
  const rot = (gefahrVon(b) || []).filter((s) => /^nachweis/i.test(s.grund))
  const merk = new Map(), von = (f) => {
    if (merk.has(f)) return merk.get(f)
    const a = LA(f), so = sorteVon(f.id), l = schichten(f), s = l[0], g = gruppeVon(f, l, HEUTE), q = fristTag(f), ob = new Set(L(f.ob)), h = a || so !== 'nachweis' ? [] : rot.filter((x) => ob.has(x.d))
    const stufe = () => {
      if (a) return a.dringend - 1
      if (g === 0 && s && s.von <= J) return 0
      if (g === 1 && s && s.tag <= HEUTE) { if (so === 'material' && s.von <= J) return 0; if (so === 'unterkunft' || so === 'material') return 1 }
      if ((g === 0 && s && s.von < berlinMinuten(plusTage(HEUTE, 1), '12:00')) || (q && q.tag === HEUTE && !(q.uhr && berlinMinuten(q.tag, q.uhr) < J))) return 1
      return g < 2 || f.z === 'x' || (q && q.tag <= SO) ? 2 : 3
    }
    const z = (a || {}).zahl, art = g === 0 || (so === 'nachweis' && ((z && z.schichten > 0) || h.length)) ? 0 : g === 1 ? (so === 'antrag' || so === 'zusage' ? 1 : 0) : 2
    const t = h[0] ? h[0].tag : a && a.bisUm ? a.bisUm.slice(0, 10) : ((g === 0 && s) || q || {}).tag
    const summe = l.length && l.every((x) => x.std != null) ? Math.round(l.reduce((n, x) => n + x.std, 0) * 10) / 10 : null
    const std = z && z.std != null ? z.std : g === 0 ? (s ? summe ?? f.st : f.st) : f.st
    const ende = () => { const m = a && /^(\d{4}-\d\d-\d\d)(?:T(\d\d:\d\d))?/.exec(a.bisUm || ''); if (a) return m ? berlinMinuten(m[1], m[2] || '23:59') : 1e12; const x = h[0] || s; return (g === 0 || h.length) && x ? x.von : q ? berlinMinuten(q.tag, q.uhr || '23:59') : 1e12 }
    const r = { st: stufe(), ar: art, ta: t && t <= HEUTE ? 0 : 1, v: std || 0, p: a ? 0 : new Set(L(f.lt).map((x) => x[0]).filter(Boolean)).size, e: ende(), alt: alt(f) }
    merk.set(f, r); return r
  }
  return (l) => [...l].sort((x, y) => { const a = von(x), c = von(y); return a.st - c.st || a.ar - c.ar || (a.st < 2 ? a.ta - c.ta : 0) || c.v - a.v || c.p - a.p || a.e - c.e || a.alt - c.alt })
}
