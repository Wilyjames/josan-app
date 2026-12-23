// ============================================================
//  JOSAN UND ZWILLING, EIN KOPF · EIN GEDÄCHTNIS (S7-EINS, 23.12.2026). PUR.
//  Il n'y en a qu'un : celui de la ville. Ce que les personnes ont répondu (Z_ged), ce qui a été décidé, avec sa raison et ce qui en est sorti
//  (ENTSCHIEDEN : la mesure de la chaîne avant et après). Josan ne garde rien à côté : il lit ces deux Teile et dit leurs phrases.
//  La raison d'une personne n'est qu'un mot de la ville ; une raison protégée reste protégée ; pas lu : dit, jamais « aucune ».
// ============================================================
const L = (x) => (Array.isArray(x) ? x : []), Z = (n, e, v) => `${n.toLocaleString('de-DE')} ${n === 1 ? e : v}`
const zeit = (iso) => { const t = Date.parse(iso); return Number.isFinite(t) ? new Date(t).toLocaleString('de-DE', { timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', '') + ' Uhr' : 'Zeit nicht gelesen' }
const punkt = (t) => String(t).trim().replace(/[.\s]+$/, '') + '.'

/** L'expérience avec une personne, dans les mots et avec les seuils de la ville (seite/gelernt.js#erf) ; null : rien de connu ou pas lu. */
export function erfahrungSatz(ged, i, bs = null) {
  const e = ged && ged.p && ged.p[i]; if (!e) return null
  const g = L(e.g8), w = g[0] === 1 ? 'in der letzten Woche' : `in den letzten ${g[0]} Wochen`, auf = bs == null ? null : L(e.bs).find((x) => x[0] === bs)
  if (L(e.dw)[1]) return `hat diese Woche ${e.dw[1] === 1 ? 'eine Schicht' : e.dw[1] + ' Schichten'} abgelehnt`
  if (g[0] && g[1] >= 4 && g[2] / g[1] >= 0.25) return `hat ${w} ${g[2]} von ${g[1]} Schichten abgelehnt`
  if (g[0] && g[4] >= 2 && g[5] / g[4] >= 0.5) return `antwortet meist erst nach mehr als 24 Std. (${g[5]} von ${g[4]} Antworten)`
  if (g[0] && g[3] >= 2) return `war ${w} ${g[3]}-mal unsicher`
  if (auf && auf[2]) return `hat auf dieser Baustelle ${auf[2]} von ${auf[1]} Schichten abgelehnt`
  return e.n ? `hat ${e.zu} von ${e.n} Schichten zugesagt` : null
}

const grund = (g) => (!g ? '' : g.t ? `Grund: ${punkt(g.t)}` : `Grund: geschützt (${g.zu}).`)
/** Les choix des quatorze derniers jours en cartes, le plus récent d'abord : ce qui a été décidé, pourquoi, et ce qui en est sorti. */
export function entschiedenKarten(E) {
  return [...L(E && E.wahlen)].sort((a, b) => String(b.um).localeCompare(String(a.um))).map((w) => ({ name: w.titel, pastille: w.zurueck ? 'zurückgenommen' : w.stand || '', zeile: [
    `Entschieden: ${zeit(w.um)}${w.von ? ` · ${w.von}` : ''}.`, [w.person, w.baustelle].filter(Boolean).join(' · '), grund(w.grund), w.zurueck ? `Zurückgenommen${w.zurueck.um ? ` am ${zeit(w.zurueck.um)}` : ''}. ${grund(w.zurueck.grund)}`.trim() : '',
    w.zurueck ? '' : `Ergebnis: ${w.wirkung ? punkt(w.wirkung) : 'noch nicht gemessen.'}`, w.offen ? punkt(w.offen) : '',
  ].filter(Boolean).join('\n') }))
}
/** La réponse à « Was haben wir entschieden, und was wurde daraus? » → { kopf, karten, nichtGelesen } */
export function entschiedenAntwort(E) {
  if (!E || !Array.isArray(E.wahlen)) return { kopf: 'Die Entscheidungen sind gerade nicht gelesen.', karten: [], nichtGelesen: L(E && E.nichtGelesen) }
  const k = entschiedenKarten(E), n = k.length, mit = E.wahlen.filter((w) => w.wirkung && !w.zurueck).length, rueck = E.wahlen.filter((w) => w.zurueck).length
  return { kopf: n ? `${Z(n, 'Entscheidung', 'Entscheidungen')} in den letzten ${E.tage} Tagen: ${mit} mit gemessenem Ergebnis, ${rueck} zurückgenommen.` : `In den letzten ${E.tage} Tagen ist keine Entscheidung festgehalten.`, karten: k, nichtGelesen: L(E.nichtGelesen) }
}
