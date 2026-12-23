// Ein Ding der Stadt aus einem Objekt der App (Werkstatt: bauer/daten.mjs). Rein, ohne technische Kennung.
import { s, zc } from './worte.js'
import { fuenfVon } from './mehr.js'
const FUNK = /gsm|funk/i, BUS = /bus|sprinter|transit|vito|crafter|ducato|transporter|t5|t6|caravelle|trafic|master|jumper|boxer|movano|vivaro/i
/** Welche Figur die Stadt zeichnet. */
export function figur(o, haus, stufe) {
  switch (o.art) {
    case 'schicht': return 'schicht'
    case 'person': return /einsatz|heute/.test(stufe || '') ? 'helm' : 'mensch'
    case 'baustelle': return 'bau'
    case 'fahrzeug': return BUS.test(o.name || '') ? 'bus' : 'wagen'
    case 'dokument': return /führerschein|schein|ausweis/i.test(o.name || '') ? 'ausweis' : 'mappe'
    case 'material': return FUNK.test(o.name || '') ? 'funk' : 'paket'
    case 'beleg': return /kraftstoff/.test(haus) ? 'beleg' : /statistiker|finanzen/.test(haus) ? 'rechnung' : 'blatt'
    case 'antrag': return 'brief'
    case 'projekt': return 'plan'
    case 'signal': return 'signal'
    case 'ablauf': return 'uhr'
    default: return 'blatt'
  }
}
export const linkId = (x) => (typeof x === 'string' ? x : (x && (x.id || x.ziel)) || '')
/** a Figur, n Name, u Unterzeile, z Zustand, g Grund, v verantwortlich, f Frist, s Stunden, k kurz, b Bedingungen, w Weg, q fünf Fragen, h Gesten, l Verbindungen ; dazu aus form/haeuser.js: i und m, Plätze in D1.inf (der Plan der Schicht ; was die Sache sonst noch sagt) ; gl: die Zeilen einer gemeinsamen Ursache [Name, Grund, Frist]. */
export function ding(o, haus, lk) {
  const b = (o.bedingungen || []).map((x) => [s(x.name || x.titel), zc(x.zustand), s(x.wer || '')]).filter((x) => x[0])
  const w = (o.weg || []).map((x) => [s(x.name), s(x.text), x.zustand === 'ja' || x.zustand === 'ok' ? 'ok' : x.zustand === 'nein' || x.zustand === 'blockiert' ? 'x' : x.zustand === 'ohne' ? 's' : 'w'])
  const q = fuenfVon(o).map(s), name = s(o.name || o.titel), titel = s(o.titel)
  return {
    a: figur(o, haus, o.stufe), n: name, u: s(o.unter) || (titel && titel !== name ? titel : ''), z: zc(o.zustand), g: s(o.grund), v: s(o.verantwortlich), f: s(o.frist),
    s: typeof o.stunden === 'number' ? Math.round(o.stunden * 100) / 100 : null, k: s(o.kurz), b, w, q: q.some(Boolean) ? q : null,
    h: (o.gesten || []).map((g) => s(g.name)).filter(Boolean).slice(0, 10), l: [...new Set((o.links || []).map(linkId).map(lk).filter(Boolean))].slice(0, 40),
    ...(o.mitglieder ? { gl: o.mitglieder.map(([n, g, f]) => [s(n), s(g), s(f)]) } : {}),   // eine Ursache, eine Zeile : die ganze Liste (form/buendeln.js)
  }
}
