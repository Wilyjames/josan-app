// C2-ANSCHLUSS-PLAN, 23.12.2026 : les échéances que l'app a posées et comment elles ont été tenues (D2.kz.fristen, liste « Fristen: eingestellt und gemessen »). PUR.
//  Source : les faits du Zwilling déjà lus par bauer/kom.js (planspiel_kom_lesen), donc aucune demande de plus. La direction seule les reçoit ; pour les autres : null, « nicht gelesen ».
//  eingestellt : le temps laissé, de la première mesure du cas à la fin du jour de sa Frist (médiane, tous les cas à Frist) ; gemessen : de la première mesure à la clôture.
//  Un cas vu pour la première fois APRÈS sa Frist ne pouvait plus la tenir : il n'entre pas dans le compte, il est compté à part (`zuSpaet`).
//  « Erledigt » = fermé comme réglé. Un cas qui a seulement cessé d'être signalé n'est pas une réussite : `still`.
import { berlin } from './kontext.js'
const med = (l) => { const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return !s.length ? null : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2 }, r1 = (v) => (v == null ? null : Math.round(v * 10) / 10)
/** La fin du jour à Berlin, en ms : 24:00, heure d'été comprise. */
export function tagEnde(tag) { const mitte = Date.parse(tag + 'T12:00:00Z'), [h, m] = berlin(mitte).uhr.split(':').map(Number); return mitte + (24 - h) * 36e5 - m * 6e4 }

/** fakten = [regel, herkunft, offen, ende, frist, erste, zu, …] ; `name(regel)` : le mot de la page. → [{ name, eingestellt, gemessen, rechtzeitig, erledigt, offen, still, zuSpaet }] */
export function fristWerk(fakten, name = (r) => r) {
  if (!Array.isArray(fakten)) return null
  const je = new Map()
  for (const [regel, , offen, ende, frist, erste, zu] of fakten) {
    const a = Date.parse(erste); if (!frist || !Number.isFinite(a)) continue
    const n = name(regel || ''), x = je.get(n) || je.set(n, { soll: [], ist: [], ok: 0, erledigt: 0, offen: 0, still: 0, zuSpaet: 0 }).get(n), bis = tagEnde(frist)
    if (a >= bis) { x.zuSpaet += 1; continue }
    x.soll.push((bis - a) / 36e5)
    if (offen) x.offen += 1
    else if (ende === 'geschlossen' && Number.isFinite(Date.parse(zu))) { const b = Date.parse(zu); x.erledigt += 1; x.ist.push((b - a) / 36e5); if (b < bis) x.ok += 1 } else x.still += 1
  }
  return [...je].map(([n, x]) => ({ name: n, eingestellt: r1(med(x.soll)), gemessen: r1(med(x.ist)), rechtzeitig: x.ok, erledigt: x.erledigt, offen: x.offen, still: x.still, zuSpaet: x.zuSpaet })).filter((x) => x.eingestellt != null).sort((a, b) => b.erledigt - a.erledigt || b.offen - a.offen || (a.name < b.name ? -1 : 1))
}
