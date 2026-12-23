// L8 « Le passé » (23.12.2026) : une semaine passée, pour toute la ville. PUR. Les heures de la chaîne viennent de la fonction du Leitstand
// (planspiel1215/host/quellenLeser.js#ketteAus, à la position « w:-N » de son curseur) ; les chantiers, du plan de CETTE semaine et de ses constats.
// Rien d'aujourd'hui n'est montré sous le nom d'une autre semaine : ce qui n'est pas lu pour elle vaut null et porte sa raison dans `ng`.
export const ZURUECK = 12
const L = (v) => (Array.isArray(v) ? v : []), zahl = (x) => (typeof x === 'number' && Number.isFinite(x) ? x : null), rund = (n) => Math.round(n * 10) / 10
export const plusTage = (tag, n) => new Date(Date.parse(tag + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10)
/** Les douze lundis passés, le plus récent d'abord. */
export const montage = (montag, n = ZURUECK) => Array.from({ length: n }, (_, i) => plusTage(montag, -7 * (i + 1)))
/** La position du curseur du Leitstand pour N semaines en arrière. */
export const stelle = (n) => (n === 1 ? 'vorwoche' : `w:-${n}`)
/** Un Leistungsnachweis accepté, pas seulement déposé. */
export const BELEGT = new Set(['akzeptiert', 'unterschrieben', 'abgeleitet'])

/** Les sept gares : heures prouvées. La gare 6 (Freigabe) touche à la paie : jamais un nombre ici. */
export function bahnAus(kette) {
  const g = kette && kette.kette && L(kette.kette.glieder); if (!g || !g.length) return null
  return g.slice(0, 7).map((x) => (x.nr === 6 ? { nr: 6, name: x.label, std: null, weil: 'geschlossen' } : { nr: x.nr, name: x.label, std: x.gemessen ? zahl(x.istQuelle !== undefined ? x.istQuelle : x.wirksam) : null, ...(x.gemessen && zahl(x.istQuelle !== undefined ? x.istQuelle : x.wirksam) != null ? {} : { weil: 'nicht gelesen' }) }))
}
/** Les chantiers d'une semaine. `einsaetze` : une ligne par personne et par Schicht ; durch, ln : (ligne) → true, false ou null (pas lu). */
export function baustellenAus(einsaetze, { zaehlt, durch = null, ln = null }) {
  const m = new Map()
  for (const e of einsaetze) {
    const n = String(e.baustelle || '').trim() || 'Ohne Namen'; if (!m.has(n)) m.set(n, { n, s: new Map(), p: new Set(), std: 0, aus: 0 })
    const b = m.get(n), k = `${e.block}|${e.tag}`; if (!b.s.has(k)) b.s.set(k, [])
    if (!zaehlt(e)) { b.aus++; continue }
    b.s.get(k).push(e); if (e.name) b.p.add(e.name); b.std += (zahl(e.net) || 0) / 60
  }
  return [...m.values()].map((b) => {
    const s = [...b.s.values()].filter((l) => l.length), D = durch && s.map((l) => l.map(durch)), N = ln && s.map((l) => ln(l[0]))
    // une Schicht est faite quand chaque personne l'a faite ; un constat « pas fait » la rend manquée ; sinon rien n'est inscrit
    const fest = D && D.filter((l) => l.every((x) => x === true)).length, nicht = D && D.filter((l) => l.some((x) => x === false)).length, belegt = N && N.filter((x) => x === true).length
    return { n: b.n, sch: s.length, std: rund(b.std), leute: [...b.p].sort((a, c) => a.localeCompare(c, 'de')), aus: b.aus, fest, nicht, belegt, z: !s.length ? 's' : !D || !N ? 's' : nicht ? 'x' : fest < s.length || belegt < s.length ? 'w' : 'ok' }
  }).sort((a, b) => b.std - a.std || a.n.localeCompare(b.n, 'de'))
}
/**
 * L'histoire d'une semaine : { n, tage[7], haus, l, ab } ; `ab` = le premier jour connu quand l'histoire commence au milieu de la semaine.
 * null quand elle ne remonte pas jusque-là : le journal commence un jour précis, avant lui « aucun » serait faux.
 */
export function ereignisseAus(verlauf, von, bis, berlinTag, hoechstens = 60) {
  if (!verlauf || !Array.isArray(verlauf.ereignisse) || !(verlauf.von || verlauf.seit)) return null
  const beginn = berlinTag(verlauf.seit ? new Date(verlauf.seit).toISOString() : verlauf.von).tag;   // `seit` : gelesen ist erst ab diesem Tag, davor steht vielleicht noch etwas
  if (beginn > bis) return null
  // l'heure de Berlin coûte cher : elle n'est demandée que pour les entrées proches de cette semaine (e.t est en UTC, un jour de marge), pas douze fois pour tout le journal
  const l = [], tage = [0, 0, 0, 0, 0, 0, 0], haus = {}, ab = plusTage(von, -1), zu = plusTage(bis, 2)
  for (const e of verlauf.ereignisse) { if (e.t < ab || e.t >= zu) continue; const { tag, uhr } = berlinTag(e.t); if (tag < von || tag > bis) continue; tage[Math.round((Date.parse(tag) - Date.parse(von)) / 864e5)]++; haus[e.nach] = (haus[e.nach] || 0) + 1; l.push({ d: tag, z: uhr, l: e.text, wer: e.wer || null, von: e.von, nach: e.nach }) }
  return { n: l.length, ab: beginn > von ? beginn : null, tage, haus, l: l.slice(-hoechstens).reverse() }
}
/** Tout : la liste des douze semaines, la plus récente d'abord. `jeWoche(n, montag)` → { kette, einsaetze, durch, ln } ou null (semaine pas dans le plan lu). */
export function wochenAus({ montag, jeWoche, zaehlt, verlauf, berlinTag, kwVon, n = ZURUECK }) {
  return montage(montag, n).map((m, i) => {
    const bis = plusTage(m, 6), q = jeWoche(i + 1, m), ng = [], ev = ereignisseAus(verlauf, m, bis, berlinTag), basis = { n: -(i + 1), montag: m, bis, kw: kwVon(m), ev }
    if (!ev) ng.push('Verlauf')
    if (!q || !q.einsaetze) return { ...basis, da: false, weil: 'Der Wochenplan dieser Woche ist nicht gelesen.', bahn: null, bs: null, ng: ['Wochenplan', ...ng] }
    const bahn = bahnAus(q.kette), bs = baustellenAus(q.einsaetze, { zaehlt, durch: q.durch, ln: q.ln })
    if (!bahn) ng.push('Stunden der Bahnhöfe'); if (!q.durch) ng.push('Durchführung'); if (!q.ln) ng.push('Leistungsnachweise')
    return { ...basis, da: true, bahn, bs, sch: bs.reduce((s, b) => s + b.sch, 0), std: rund(bs.reduce((s, b) => s + b.std, 0)), leute: new Set(bs.flatMap((b) => b.leute)).size, ng }
  })
}
