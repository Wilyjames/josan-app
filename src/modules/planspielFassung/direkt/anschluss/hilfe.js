// C2-ANSCHLUSS-PLAN : les petits outils communs de dinge.js et belege.js. PUR.
export const L = (x) => (Array.isArray(x) ? x : []), O = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {}), txt = (x) => String(x ?? '').replace(/\s+/g, ' ').trim(), klein = (x) => txt(x).toLowerCase()
export const NICHT_FREI = 'für dein Profil nicht freigegeben', IN_DER_APP = 'steht in der App, öffnen'
export const isoTag = (x) => { const m = /^\d{4}-\d\d-\d\d/.exec(txt(x)); return m ? m[0] : '' }, tt = (x) => { const [j, m, t] = isoTag(x).split('-'); return t ? `${t}.${m}.${j}` : '' }
export const plus = (iso, n) => new Date(Date.parse(iso + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10), abstand = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5)
const FMT = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
/** Un instant → le jour et l'heure à Berlin, quel que soit le fuseau de la machine. */
export const berlinAus = (x) => { const d = new Date(x); if (!x || Number.isNaN(d.getTime())) return null; const [tag, uhr] = FMT.format(d).split(' '); return { tag, uhr } }
export const mehr = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`, namen = (l, max = 3) => (l.length <= max ? l.join(', ') : `${l.slice(0, max).join(', ')} und ${l.length - max} weitere`)
export const link = (view) => '/?ort=' + encodeURIComponent('/' + view)
