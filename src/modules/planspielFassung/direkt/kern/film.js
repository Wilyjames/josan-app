// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT · Z_kern.film — CE QUE L'APP A CONSTATÉ OU CONVENU, POUR LE FILM (ZEITFILM-1225, JUMEAU-2, 25.12.2026). PUR : rien n'est lu ici.
//   · fahrten : les Fahrgemeinschaften confirmées et les Fahrten inscrites à la main, avec leur heure de départ ;
//   · ist     : les heures réelles VALIDÉES (« ok », avec début et fin), jamais une heure seulement annoncée.
//  La page (seite/film-pisten.js) en fait les pistes. Ce que le compte n'a pas le droit de lire arrive null : `nichtGelesen` le dit, rien n'est inventé.
// ============================================================
const L = (x) => (Array.isArray(x) ? x : []), txt = (x) => String(x ?? '').trim(), klein = (x) => txt(x).replace(/\s+/g, ' ').toLowerCase(), UHR = /^([01]?\d|2[0-3]):([0-5]\d)$/
const uhr = (x) => { const m = UHR.exec(txt(x).slice(0, 5)); return m ? m[1].padStart(2, '0') + ':' + m[2] : '' }

/**
 * @param q { fgs, hand, ist (null : pas lu), weeks }
 * @param o { person(id, name) → N | -1, ort(name) → N | -1, fahrzeug(id) → place dans le Fuhrpark | -1, minuten(tag, 'HH:MM'), plusTage, tage: [von, bis], einsaetze(week) → [{ e, datum }], gehoert(zelle, e) }
 */
export function filmFakten(q, o) {
  const nichtGelesen = [], drin = (t) => t >= o.tage[0] && t <= o.tage[1], fahrten = [], da = new Set()
  const fahrt = (f, fahrer, mit) => {
    const tag = txt(f.datum).slice(0, 10), b = o.ort(txt(f.baustelle) || txt(f.zielOrt)); if (!/^\d{4}-\d\d-\d\d$/.test(tag) || !drin(tag) || b < 0 || fahrer < 0) return
    const k = `${tag}|${b}|${fahrer}`; if (da.has(k)) return; da.add(k)
    const ab = uhr(f.abfahrtZeit), beginn = uhr(f.uhrzeit), vorher = +f.abfahrtTageVorher > 0 ? +f.abfahrtTageVorher : 0
    fahrten.push({ tag, b, fahrer, mit: [...new Set(mit)].filter((n) => n >= 0 && n !== fahrer).sort((x, y) => x - y), ab: ab ? o.minuten(vorher ? o.plusTage(tag, -vorher) : tag, ab) : null, beginn: beginn ? o.minuten(tag, beginn) : null, fzi: f.fahrzeugId ? o.fahrzeug(String(f.fahrzeugId)) : -1 })
  }
  const pers = (p) => (p ? o.person(p.maId || p.id || null, p.name) : -1)
  if (!Array.isArray(q.fgs)) nichtGelesen.push('Fahrgemeinschaften')
  for (const f of L(q.fgs)) if (f && !f.deletedAt && (f.status === 'Bestätigt' || (f.status === 'Beendet' && f.durchgefuehrt === true)) && !(f.fahrer && f.fahrer.weg)) fahrt(f, pers(f.fahrer), L(f.mitfahrer).filter((m) => m && !m.weg).map(pers))
  if (!Array.isArray(q.hand)) nichtGelesen.push('Fahrten')
  for (const f of L(q.hand)) if (f && !f.deletedAt) fahrt(f, o.person(f.fahrerId, f.fahrerName), L(f.mitfahrer).map(pers))
  const ist = []
  if (!q.ist || typeof q.ist !== 'object') nichtGelesen.push('Ist-Zeiten')
  else for (const w of L(q.weeks)) for (const { e, datum } of o.einsaetze(w)) {
    const z = q.ist[e.id]; if (!z || !drin(datum)) continue
    const v = uhr(z.von), a = uhr(z.bis), plan = uhr(e.von); if (String(z.st ?? z.abgleich ?? '') !== 'ok' || !v || !a || !o.gehoert(z, e)) continue
    const p = o.person(e.maId, e.name), b = o.ort(e.baustelle); if (p < 0 || b < 0) continue
    // 23:50 pour une Schicht prévue à 00:00 : la veille. Le jour vécu est celui dont le début est le plus près du plan.
    const soll = plan ? o.minuten(datum, plan) : null, tag = soll == null ? datum : [0, -1, 1].map((n) => o.plusTage(datum, n)).sort((x, y) => Math.abs(o.minuten(x, v) - soll) - Math.abs(o.minuten(y, v) - soll))[0]
    const von = o.minuten(tag, v), bis = o.minuten(a <= v ? o.plusTage(tag, 1) : tag, a); if (Number.isFinite(von) && bis > von) ist.push({ p, b, von, bis })
  }
  const nach = (a, b) => (a.tag || '').localeCompare(b.tag || '') || a.b - b.b || a.fahrer - b.fahrer
  return { fahrten: fahrten.sort(nach), ist: ist.sort((a, b) => a.von - b.von || a.p - b.p), nichtGelesen }
}
export const kleinName = klein
