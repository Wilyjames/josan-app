// PLANSPIEL-FASSUNG, DIRECT : les règles qui trouvent un Fall dans les données. Fonctions pures, sans date, chantier ni personne écrits en dur.
const zwei = (n) => String(n).padStart(2, '0')
const WORT = ['null', 'eine', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf'], TAGE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag']
export const zahlwort = (n) => WORT[n] || String(n)
export const gross = (s) => String(s).charAt(0).toUpperCase() + String(s).slice(1)
export const wochentag = (iso) => TAGE[new Date(iso + 'T12:00:00Z').getUTCDay()]
export const zahl = (n) => String(Math.round(n * 10) / 10).replace('.', ',')
export const de = (iso) => (iso ? String(iso).slice(0, 10).split('-').reverse().join('.') : null)
/** Instant → ISO, ou null ; accepte Date (base) et texte (réponse du serveur). */
export const iso = (d) => (d ? new Date(d).toISOString() : null)
/** Le nom technique d'une semaine du plan : « 21.12-27.12.26 » (l'année est celle du dimanche). */
export function wochenTag(montag) {
  const a = new Date(montag + 'T12:00:00Z'), b = new Date(a.getTime() + 6 * 864e5)
  return `${zwei(a.getUTCDate())}.${zwei(a.getUTCMonth() + 1)}-${zwei(b.getUTCDate())}.${zwei(b.getUTCMonth() + 1)}.${String(b.getUTCFullYear()).slice(2)}`
}
/** Une partie d'identifiant stable d'un passage à l'autre, tirée d'un nom. */
export const kennung = (name) => String(name || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '') || 'ohnename'
/** « Dienstag bis Sonntag », « Dienstag », « Dienstag, Donnerstag und Freitag » */
export function tageText(isos) {
  const t = [...new Set(isos)].sort(), folge = t.every((x, i) => !i || Date.parse(x) - Date.parse(t[i - 1]) === 864e5)
  if (t.length === 1) return wochentag(t[0])
  if (folge && t.length > 2) return `${wochentag(t[0])} bis ${wochentag(t[t.length - 1])}`
  return t.slice(0, -1).map(wochentag).join(', ') + ' und ' + wochentag(t[t.length - 1])
}
/**
 * Les Schichten de la semaine qui manquent de monde, à partir d'aujourd'hui.
 *  . « niemand » : aucune personne dans la Schicht ;
 *  . « posten » : des personnes, mais moins que ce que le plan demande pour une fonction.
 * `min` : maintenant, dans la même mesure que `segment` ; une Schicht d'aujourd'hui déjà finie n'a plus besoin de personne (JUMEAU-2, 25.12.2026).
 * Sans demande écrite au plan et avec des personnes : rien n'est inventé, la Schicht ne sort pas.
 */
export function offeneSchichten(welt, wk, heute, tagVon, min = null) {
  const je = new Map(); for (const z of welt.personal.zuteilungen) { if (!je.has(z.engagementId)) je.set(z.engagementId, []); je.get(z.engagementId).push(z) }
  const niemand = [], posten = []
  for (const e of welt.engagements) {
    if (!String(e.engagementId).startsWith(wk + '|')) continue
    const tag = tagVon(e.segment.von); if (tag < heute || (min != null && e.segment.bis <= min)) continue
    const da = je.get(e.engagementId) || [], x = { id: e.engagementId, baustelle: e.baustelle, tag, von: e.segment.von, dauer: e.segment.bis - e.segment.von, da: da.length }
    if (!da.length) { niemand.push(x); continue }
    const fehlt = (e.posten || []).map((p) => ({ funktion: p.funktion, soll: p.anzahl, ist: da.filter((z) => z.rolle === p.funktion).length })).filter((p) => p.ist < p.soll)
    if (fehlt.length) posten.push({ ...x, fehlt })
  }
  const nach = (a, b) => a.von - b.von || String(a.id).localeCompare(String(b.id)); return { niemand: niemand.sort(nach), posten: posten.sort(nach) }
}
/** Une Schicht est pressante si elle commence dans les 24 heures : elle passe avant une plus lourde de plus tard. Rend une fonction de tri (la plus proche d'abord), 0 quand aucune ne presse. */
export const eiligZuerst = (min, von) => (a, b) => { const e = (x) => { const t = von(x).filter((v) => v > min && v <= min + 1440); return t.length ? Math.min(...t) : Infinity }, x = e(a), y = e(b); return x === y ? 0 : x - y }
/**
 * Les Schichten pas encore finies où une personne eingeteilt est abwesend (K8, 23.12.). Une personne absente reste dans les `zuteilungen` ; seules les `sperren` de sa
 * ressource le disent, et `offeneSchichten` la compte donc présente. fehlt : par fonction, ce qui tombe à cause de l'absence ; une place jamais prise reste à « posten ».
 */
export function abwesendeSchichten(welt, wk, min, tagVon) {
  const sperren = new Map((welt.personal.ressourcen || []).map((x) => [String(x.id), ((x.eigenschaften || {}).sperren) || []])), je = new Map(), aus = []
  for (const z of welt.personal.zuteilungen) { if (!je.has(z.engagementId)) je.set(z.engagementId, []); je.get(z.engagementId).push(z) }
  for (const e of welt.engagements) {
    if (!String(e.engagementId).startsWith(wk + '|') || e.segment.bis <= min) continue
    const plan = je.get(e.engagementId) || [], weg = plan.filter((z) => (sperren.get(String(z.ressourceId)) || []).some((s) => s.von < e.segment.bis && s.bis > e.segment.von)); if (!weg.length) continue
    const fehlt = [...new Set(weg.map((z) => z.rolle))].map((funktion) => { const da = plan.filter((z) => z.rolle === funktion && !weg.includes(z)).length, w = weg.filter((z) => z.rolle === funktion).length, p = (e.posten || []).find((q) => q.funktion === funktion), soll = p ? p.anzahl : da + w; return { funktion, soll, ist: Math.max(da, soll - w) } }).filter((f) => f.ist < f.soll)
    if (fehlt.length) aus.push({ id: e.engagementId, baustelle: e.baustelle, tag: tagVon(e.segment.von), von: e.segment.von, dauer: e.segment.bis - e.segment.von, da: plan.length, fehlt })
  }
  return aus.sort((a, b) => a.von - b.von || String(a.id).localeCompare(String(b.id)))
}
/**
 * Les « Kann nicht » du téléphone que le plan ne connaît pas encore (K8, 23.12.) : { p, id, baustelle, tag, von, ts }, une ligne par personne et Schicht, l'imminente d'abord.
 * Une ligne disparaît d'elle-même : absence inscrite (`sperren`), personne plus dans la Schicht (remplacée), message effacé, Schicht finie, ou refus déjà dit par l'app (`nein`).
 */
export function gemeldeteAbsagen(welt, wk, min, tagVon, meldungen, nein = () => false) {
  const sperren = new Map((welt.personal.ressourcen || []).map((x) => [String(x.id), ((x.eigenschaften || {}).sperren) || []])), je = new Map(), glatt = (s) => String(s || '').trim().replace(/\s+/g, ' ')
  const plan = new Set(welt.personal.zuteilungen.map((z) => `${z.engagementId}#${z.ressourceId}`))
  for (const e of welt.engagements) {
    if (!String(e.engagementId).startsWith(wk + '|') || e.segment.bis <= min) continue
    const tag = tagVon(e.segment.von)
    for (const m of meldungen) {
      if (m.tag !== tag || glatt(m.baustelle) !== glatt(e.baustelle) || !plan.has(`${e.engagementId}#${m.personId}`) || nein(m.personId, tag)) continue
      if ((sperren.get(m.personId) || []).some((s) => s.von < e.segment.bis && s.bis > e.segment.von)) continue
      const k = `${e.engagementId}#${m.personId}`, alt = je.get(k); if (!alt || String(m.ts || '') < String(alt.ts || '')) je.set(k, { p: m.personId, id: e.engagementId, baustelle: e.baustelle, tag, von: e.segment.von, dauer: e.segment.bis - e.segment.von, ts: m.ts })
    }
  }
  const eilig = eiligZuerst(min, (x) => [x.von]); return [...je.values()].sort((a, b) => eilig(a, b) || a.von - b.von || a.id.localeCompare(b.id) || a.p.localeCompare(b.p))
}
/** Réunit les Schichten d'un même chantier (deux Kästen du même nom = un seul chantier) ; d'abord celui qui a le plus d'heures en danger, puis le plus proche. */
export function jeBaustelle(liste) {
  const m = new Map(); for (const x of liste) { if (!m.has(x.baustelle)) m.set(x.baustelle, []); m.get(x.baustelle).push(x) }
  const st = (g) => g.reduce((n, x) => n + x.dauer * (x.fehlt ? x.fehlt.reduce((s, f) => s + f.soll - f.ist, 0) : 1), 0)
  return [...m.values()].sort((a, b) => st(b) - st(a) || a[0].von - b[0].von || String(a[0].baustelle).localeCompare(String(b[0].baustelle)))
}
export const plusTage = (tag, n) => new Date(Date.parse(tag + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10)
/** Le dimanche de la semaine de ce jour. */
export const sonntagVon = (tag) => plusTage(tag, (7 - new Date(tag + 'T12:00:00Z').getUTCDay()) % 7)
const vonDe = (d) => d.split('.').reverse().join('-')
const nachStunden = (a, b) => (b.stunden || 0) - (a.stunden || 0) || String(a.id).localeCompare(String(b.id))
/** Les personnes qui n'ont pas répondu au plan (une Schicht à venir attend, si la maison le dit : `antwortFehlt` ; qui a refusé a répondu), celles qui ont le plus de Stunden d'abord. */
export const zusagenOffen = (objekte) => objekte.filter((x) => x.stufe === 'bestaetigung' && x.zustand === 'offen' && !(Array.isArray(x.antwortFehlt) && !x.antwortFehlt.length)).sort(nachStunden)
/**
 * Les personnes qui ont REFUSÉ une Schicht à venir. « blockiert » ne suffit pas : une absence bloque aussi. Le refus et ses jours sont dits par la
 * condition « Bestätigt: abgelehnt am … » de la maison Mitarbeiter. laeufe : les jours refusés, réunis en suites [von, bis].
 * D'abord une Schicht des prochaines 24 heures, puis le plus d'heures : un seul cas sort par sorte.
 */
export function absagen(objekte, wk, eng, tagVon, min) {
  const aus = []
  for (const o of objekte) {
    const b = (o.bedingungen || []).find((x) => x.id === 'bestaetigt' && /abgelehnt am/.test(x.name)); if (!b) continue
    const nein = new Set((b.name.match(/\d\d\.\d\d\.\d{4}/g) || []).map(vonDe)), alle = (o.links || []).filter((x) => /^schicht:/.test(x)).map((x) => `${wk}|${x.split(':').pop().replace('-', '|')}`)
    const ids = alle.filter((x) => eng.has(x) && eng.get(x).segment.von > min && nein.has(tagVon(eng.get(x).segment.von))).sort((a, c) => eng.get(a).segment.von - eng.get(c).segment.von); if (!ids.length) continue
    const tage = [...new Set(ids.map((x) => tagVon(eng.get(x).segment.von)))], laeufe = []
    for (const t of tage) { const l = laeufe[laeufe.length - 1]; if (l && plusTage(l[1], 1) === t) l[1] = t; else laeufe.push([t, t]) }
    aus.push({ o, ids, tage, laeufe, stunden: o.stunden != null ? Math.round((o.stunden / alle.length) * ids.length * 10) / 10 : null })
  }
  const eilig = eiligZuerst(min, (x) => x.ids.map((i) => eng.get(i).segment.von))
  return aus.sort((a, b) => eilig(a, b) || (b.stunden || 0) - (a.stunden || 0) || a.tage[0].localeCompare(b.tage[0]) || String(a.o.id).localeCompare(String(b.o.id)))
}
/** Les véhicules dont le TÜV est passé : { o, fz, bis }. */
export const tuevAbgelaufen = (objekte) => objekte.map((o) => ({ o, fz: String(o.id).replace(/^fahrzeug:/, ''), bis: ((/abgelaufen am (\d\d\.\d\d\.\d{4})/.exec(((o.bedingungen || []).find((b) => b.id === 'tuev' && b.zustand === 'blockiert') || {}).name || '') || [])[1] || '') })).filter((x) => /^fahrzeug:/.test(x.o.id) && x.bis).map((x) => ({ ...x, bis: vonDe(x.bis) }))
