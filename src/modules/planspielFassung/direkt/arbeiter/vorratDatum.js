// PLANSPIEL-FASSUNG, DIRECT : les dates d'une lecture connue d'avance (vorrat.gen.js). Le relevé les écrit en écarts, le Worker les remet au jour d'aujourd'hui (Berlin).
//  ‹Mo-4› : le lundi, quatre semaines avant ; ‹So+1› : un dimanche ; ‹T-6› : un jour ; ‹W+1› : la semaine « 28.12-03.01.27 » ; ‹M-2› : un mois « 2026-10 » ; ‹P› : le profil connecté.
const TAG = 86400000, zwei = (n) => String(n).padStart(2, '0'), ms = (iso) => Date.parse(iso + 'T00:00:00Z'), iso = (t) => new Date(t).toISOString().slice(0, 10)
const montag = (t) => t - ((new Date(t).getUTCDay() + 6) % 7) * TAG, mal = (n) => (n < 0 ? String(n) : '+' + n)
const kurz = (t) => { const d = new Date(t); return `${zwei(d.getUTCDate())}.${zwei(d.getUTCMonth() + 1)}` }, woche = (t) => `${kurz(t)}-${kurz(t + 6 * TAG)}.${String(new Date(t + 6 * TAG).getUTCFullYear()).slice(2)}`
const monat = (h, n) => { const [j, m] = h.split('-').map(Number); return iso(Date.UTC(j, m - 1 + n, 1)).slice(0, 7) }
export function einsetzen(text, heute, profil = '') {
  const h = ms(heute), mo = montag(h)
  return text.replace(/‹P›/g, profil).replace(/‹(Mo|So|T|W|M)([+-]\d+)›/g, (_a, art, n) => (art === 'Mo' ? iso(mo + n * 7 * TAG) : art === 'So' ? iso(mo + (n * 7 + 6) * TAG) : art === 'T' ? iso(h + n * TAG) : art === 'W' ? woche(mo + n * 7 * TAG) : monat(heute, +n)))
}
/** L'inverse, pour le relevé. null : un instant à la minute, qu'on ne peut pas prévoir. */
export function muster(text, heute) {
  if (/\d{4}-\d\d-\d\dT\d/.test(text)) return null; const h = ms(heute), mo = montag(h)
  return text.replace(/(\d\d)\.(\d\d)-(\d\d)\.(\d\d)\.(\d\d)/g, (a, _t, _m, t2, m2, j2) => { const n = Math.round((Date.UTC(2000 + +j2, m2 - 1, +t2) - 6 * TAG - mo) / TAG / 7); return woche(mo + n * 7 * TAG) === a ? `‹W${mal(n)}›` : a })
    .replace(/\d{4}-\d\d-\d\d/g, (a) => { const t = ms(a), d = Math.round((t - mo) / TAG); return d % 7 === 0 ? `‹Mo${mal(d / 7)}›` : (d - 6) % 7 === 0 ? `‹So${mal((d - 6) / 7)}›` : `‹T${mal(Math.round((t - h) / TAG))}›` })
    .replace(/(")(\d{4})-(\d\d)(?=")/g, (a, x, j, m) => { const [J, M] = heute.split('-').map(Number); return `${x}‹M${mal((+j - J) * 12 + (+m - M))}›` })
}
