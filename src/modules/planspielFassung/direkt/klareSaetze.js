// Ordre du Chef, 23.12., 18:42 : une ligne du Verlauf = un événement réel. Le journal écrit un remplacement en deux lignes (retrait, puis affectation) et un retrait
// parfois deux fois ; ici ces lignes redeviennent ce qui s'est passé : « {Neu} für {Alt}: {Baustelle}, Mi 23.12. (Sicherungsposten) ». Pur : rien n'est lu, le journal n'est pas réécrit.
/** Les mots des fonctions, jamais leur code. */
export const FUNKTION = Object.freeze({ 100: 'Sicherungsposten', 150: 'Sicherungsaufsicht', 175: 'Sicherungsaufsicht Weiche', 200: 'Helfer', 225: 'Arbeiter Weiche', 250: 'Bahnerder', 275: 'Monteur / Lokführer', 300: 'Schaltantragsteller', 325: 'Bahnübergangsposten', 350: 'Hilfs-Bahnübergangsposten', 375: 'Hilfsbediener', 400: 'ATWS-Bediener', 425: 'Weichenschließer / HFE' })
const KUERZEL = { SI: 100, SIPO: 100, SA: 150, SAKRA: 150, 'SA W': 175, HELFER: 200, 'ARB W': 225, BAE: 250, 'MO LF': 275, SAS: 300, 'BÜP': 325, 'HBÜP': 350, HIB: 375, 'ATWS BED': 400, 'WS HFE': 425 }
/** « 100 SI » → « Sicherungsposten » ; une fonction de la maison garde son nom, sans son numéro. */
export function funktionWort(f) {
  const t = String(f == null ? '' : f).trim(); if (!t) return ''
  const m = /^(\d{3})\b\s*[-–·:]?\s*(.*)$/.exec(t); if (m) return FUNKTION[m[1]] || m[2].trim()
  const k = KUERZEL[t.toUpperCase()]; return k ? FUNKTION[k] : t
}
const TAGN = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']
/** « Mi 23.12. » ; l'année seulement si ce n'est pas celle d'aujourd'hui. */
export const tagWort = (iso, jahr) => `${TAGN[(new Date(iso + 'T12:00:00Z').getUTCDay() + 6) % 7]} ${iso.slice(8, 10)}.${iso.slice(5, 7)}.${jahr && iso.slice(0, 4) !== String(jahr) ? iso.slice(0, 4) : ''}`
export const undListe = (l) => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' und ' + l[l.length - 1])
const klein = (n) => String(n || '').toLowerCase().replace(/\s+/g, ' ').trim(), sauber = (n) => String(n == null ? '' : n).replace(/\s+/g, ' ').trim()
const eins = (l) => [...new Set(l.filter(Boolean))]
const FRIST = 60000   // le remplacement tient dans la même minute
/** Les lignes du journal qui déplacent des personnes dans le plan. */
export const istEinteilung = (dom, akt) => /^plan(ung)?$/.test(dom) && /^(schicht_entfernt|aus_schicht_entfernt|schicht_zugewiesen|schicht_empfaenger_geaendert)$/.test(akt)
const namen = (t) => String(t || '').split(/\s*,\s*/).map(sauber).filter(Boolean)

/** Ce qu'une ligne enlève (raus) et met (rein) : [{ n, id, fn }]. */
function bewegung(z, d, nameVon, idVon) {
  const p = (n, id, fn) => { const i = id != null && id !== '' ? String(id) : idVon(n), name = sauber(n) || nameVon(i) || ''; return { n: name, id: i || null, fn: funktionWort(fn) } }
  const fn = d.funktion || ''
  if (z.aktion === 'schicht_zugewiesen') {
    // seuls les gestes du Planspiel et de Josan écrivent dans « vorher » la personne remplacée ; l'écran du plan y range la personne « abgerechnet als »
    const alt = d.ueber && sauber(z.vorher) && klein(z.vorher) !== klein(z.nachher) ? [p(z.vorher, null, fn)] : []
    return { rein: sauber(z.nachher) || d.maId ? [p(z.nachher, d.maId, fn)] : [], raus: alt }
  }
  if (z.aktion === 'schicht_empfaenger_geaendert') { const neu = Array.isArray(d.neu) ? d.neu : [], weg = Array.isArray(d.entfallen) ? d.entfallen : [], a = namen(z.nachher), b = namen(z.vorher); return { rein: a.map((n, i) => p(n, neu.length === a.length ? neu[i] : null, '')), raus: b.map((n, i) => p(n, weg.length === b.length ? weg[i] : null, '')) } }
  return { raus: [p(z.aktion === 'aus_schicht_entfernt' && !sauber(z.vorher) ? z.nachher : z.vorher, d.maId, fn)], rein: [] }
}
const gleich = (a, b) => (a.id && b.id ? a.id === b.id : !!a.n && klein(a.n) === klein(b.n))
/** Une même personne écrite deux fois ne compte qu'une fois ; la fonction vient de la ligne qui la connaît. */
function dazu(l, p, t) { const da = l.find((q) => gleich(q, p)); if (da) { if (!da.fn) da.fn = p.fn; if (!da.n) da.n = p.n; if (!da.id) da.id = p.id; da.bis = t } else l.push({ ...p, von: t, bis: t }) }

/** Les lignes d'une case à moins de 60 s l'une de l'autre → remplacements, retraits et affectations. */
function paareAus(raus, rein) {
  const aus = [], R = [...raus], E = [...rein]
  // enlevée puis remise dans la même minute : elle est toujours là ; mise puis enlevée : elle n'y est plus
  for (const r of [...R]) { const e = E.find((q) => gleich(q, r)); if (!e) continue
    R.splice(R.indexOf(r), 1); E.splice(E.indexOf(e), 1)
    if (e.bis >= r.bis) aus.push(r.fn && e.fn && r.fn !== e.fn ? { art: 'funktion', neu: e, fn: e.fn, vorher: r.fn } : { art: 'bleibt', neu: e, fn: e.fn || r.fn }); else aus.push({ art: 'kurz', neu: e, fn: e.fn || r.fn }) }
  const nimm = (f) => { for (const r of [...R]) { const e = E.find((q) => f(r, q)); if (!e) continue; R.splice(R.indexOf(r), 1); E.splice(E.indexOf(e), 1); aus.push({ art: 'tausch', neu: e, alt: r, fn: e.fn || r.fn, vorher: r.fn && e.fn && r.fn !== e.fn ? r.fn : '' }) } }
  nimm((r, e) => r.fn && r.fn === e.fn); nimm((r, e) => !r.fn || !e.fn); nimm(() => true)
  for (const r of R) aus.push({ art: 'raus', alt: r, fn: r.fn }); for (const e of E) aus.push({ art: 'rein', neu: e, fn: e.fn })
  // rien d'autre ne s'est passé que ce va-et-vient : on le dit ; sinon il ne raconte rien
  return aus.some((x) => !/^(bleibt|kurz)$/.test(x.art)) ? aus.filter((x) => !/^(bleibt|kurz)$/.test(x.art)) : aus
}
const NAME = (p) => (p && p.n) || 'Eine Person', name2 = (p) => (p && p.n) || 'eine Person'
const ART = { tausch: 'plan.schicht_getauscht', raus: 'plan.schicht_entfernt', rein: 'plan.schicht_zugewiesen', funktion: 'plan.schicht_funktion_geaendert', bleibt: 'plan.schicht_unveraendert', kurz: 'plan.schicht_unveraendert' }

/**
 * Pur : les événements du Verlauf (ordre du temps), dont les lignes d'affectation portent `roh` = { z, d, woche, b, ti } → la même liste, où chaque ligne est un événement réel.
 * `welt` : jahr, nameVon(id), idVon(name), zusage(woche, b, ti, person) → true | false | null, ersetzt(kw, t) → la semaine a été remplacée plus tard.
 * Chaque événement garde t, wer, art, baustelle, tag, kw, objekt ; en plus : tage, objekte, tausch / raus / rein, folge (ce que ça change encore).
 */
export function echteEreignisse(liste, { jahr, heute = '', nameVon = () => null, idVon = () => null, zusage = () => null, ersetzt = () => false } = {}) {
  const gruppen = [], offen = new Map()
  liste.forEach((e, i) => {
    if (!e.roh) return
    const { woche, b, ti } = e.roh, ort = woche && b != null && ti != null ? `${woche}|${b}|${ti}` : e.baustelle && e.tag ? `${klein(e.baustelle)}|${e.tag}` : null, t = Date.parse(e.t)
    let g = ort && offen.get(ort); if (!g || t - g.bis > FRIST) { g = { ort, i, e, von: t, bis: t, raus: [], rein: [], wer: [], zurueck: [], folgen: 0 }; gruppen.push(g); if (ort) offen.set(ort, g) }
    g.bis = t; if (e.wer) g.wer.push(e.wer); if (!g.e.baustelle && e.baustelle) g.e = { ...g.e, baustelle: e.baustelle }
    const m = bewegung(e.roh.z, e.roh.d, nameVon, idVon); for (const p of m.raus) dazu(g.raus, p, t + g.folgen / 1000); g.folgen++; for (const p of m.rein) dazu(g.rein, p, t + g.folgen / 1000); g.folgen++
    const w = e.roh.d.wirkung; if (w && +w.bestaetigungenZurueck > 0) for (const p of m.raus) g.zurueck.push(p)
  })
  // qui est venu plus tard dans la même case : chaque arrivée ne remplit qu'une place
  const faelle = gruppen.flatMap((g) => paareAus(g.raus, g.rein).map((x) => ({ ...x, g }))), jeOrt = new Map(); for (const x of faelle) if (x.g.ort) (jeOrt.get(x.g.ort) || jeOrt.set(x.g.ort, []).get(x.g.ort)).push(x)
  for (const x of faelle) if (x.art === 'raus' && x.g.ort) { const n = jeOrt.get(x.g.ort).find((y) => y.art === 'rein' && !y.fuer && y.g.von > x.g.von && (!x.fn || !y.fn || x.fn === y.fn)); if (n) { n.fuer = x; x.danach = n.neu } }
  // plusieurs jours, même personne, même geste, même minute : une seule ligne
  const zeilen = [], je = new Map()
  for (const x of faelle) {
    const e = x.g.e, wer = undListe(eins(x.g.wer)), k = [x.art, x.neu ? x.neu.id || klein(x.neu.n) : '', x.alt ? x.alt.id || klein(x.alt.n) : '', klein(e.baustelle), x.fn, x.vorher || '', wer].join('|'), da = e.tag && je.get(k)
    if (da && x.g.von - da.bis <= FRIST && !da.f.some((y) => y.g.e.tag === e.tag)) { da.f.push(x); da.bis = x.g.von; continue }
    const z = { f: [x], bis: x.g.von, wer }; je.set(k, z); zeilen.push(z)
  }
  const anStelle = new Map(); for (const z of zeilen) { const i = z.f[0].g.i; (anStelle.get(i) || anStelle.set(i, []).get(i)).push(form(z)) }
  return liste.flatMap((e, i) => (e.roh ? anStelle.get(i) || [] : [e]))

  function form(z) {
    const x = z.f[0], e = x.g.e, f = [...z.f].sort((p, q) => String(p.g.e.tag).localeCompare(String(q.g.e.tag))), tage = f.map((y) => y.g.e.tag).filter(Boolean), n = f.length, person = x.neu || x.alt, wo = e.baustelle || 'Baustelle steht nicht im Verlauf'
    const wann = tage.length ? undListe(tage.map((t) => tagWort(t, jahr))) : e.kw || 'der Tag steht nicht im Verlauf', fn = x.fn ? ` (${x.fn}${x.vorher ? ', vorher ' + x.vorher : ''})` : '', ort = `${wo}, ${wann}${fn}`
    const vorn = { tausch: `${NAME(x.neu)} für ${name2(x.alt)}`, raus: n > 1 ? `${NAME(x.alt)} aus ${n} Schichten genommen` : `${NAME(x.alt)} aus der Schicht genommen`, rein: n > 1 ? `${NAME(x.neu)} in ${n} Schichten eingeteilt` : `${NAME(x.neu)} eingeteilt`, funktion: `${NAME(x.neu)} mit anderer Funktion eingeteilt`, bleibt: `${NAME(x.neu)} herausgenommen und gleich wieder eingeteilt`, kurz: `${NAME(x.neu)} eingeteilt und gleich wieder herausgenommen` }[x.art]
    const hat = (y) => y.g.zurueck.some((p) => y.alt && gleich(p, y.alt))
    const folge = []; if (x.alt && f.some(hat)) folge.push(`Die Zusage von ${name2(x.alt)} gilt nicht mehr`)
    if (x.neu && /^(tausch|rein|funktion)$/.test(x.art)) { const q = f.map((y) => (y.g.e.roh.b == null || y.g.e.roh.platzSicher === false ? null : zusage(y.g.e.roh.woche, y.g.e.roh.b, y.g.e.roh.ti, y.neu))).filter((v) => v != null); if (q.length) folge.push(`${NAME(x.neu)} hat ${q.every(Boolean) ? 'zugesagt' : q.some(Boolean) ? 'erst für einen Teil zugesagt' : 'noch nicht zugesagt'}`) }
    const pl = x.art === 'raus' ? platz(f) : '', o = { ...e, art: ART[x.art], text: `${vorn}: ${ort}${pl ? (ort.endsWith('.') ? ' ' : '. ') + pl : ''}`, wer: z.wer || null, was: x.art, kopf: vorn + fn }
    if (pl) o.platz = pl
    delete o.roh; delete o.person; delete o.personId; if (person && person.n) o.person = person.n; if (person && person.id) o.personId = person.id
    if (x.alt && x.neu) { o.alt = x.alt.n || null; if (x.alt.id) o.altId = x.alt.id }
    if (tage.length) o.tage = tage; const ob = f.map((y) => y.g.e.objekt).filter(Boolean); if (ob.length) { o.objekt = ob[0]; if (ob.length > 1) o.objekte = ob } else delete o.objekt
    if (folge.length) o.folge = folge.join(', ') + '.'
    return o
  }
  /** Ce qu'est devenue la place : reprise par quelqu'un, encore ouverte, ou rien si la semaine a été remplacée depuis. */
  function platz(f) {
    const q = f.map((y) => ({ tag: y.g.e.tag, neu: y.danach, weg: !y.danach && (!y.g.e.kw || !y.g.ort || ersetzt(y.g.e.kw, y.g.e.t)) })); if (q.some((y) => y.weg)) return ''
    const frei = q.filter((y) => !y.neu), neu = eins(q.map((y) => y.neu && name2(y.neu))), vorbei = frei.length && frei.every((y) => heute && y.tag && y.tag < heute)
    if (!frei.length) return `${q.length > 1 ? 'Die Plätze sind' : 'Der Platz ist'} neu besetzt mit ${undListe(neu)}.`
    if (frei.length === q.length) return q.length > 1 ? `Die Plätze ${vorbei ? 'blieben' : 'sind'} offen.` : `Der Platz ${vorbei ? 'blieb' : 'ist'} offen.`
    return `Offen ${vorbei ? 'blieb' : 'ist noch'} ${undListe(frei.map((y) => tagWort(y.tag, jahr)))}, sonst neu besetzt mit ${undListe(neu)}.`
  }
}
/** Un événement concerne-t-il cette Schicht ? (il peut en porter plusieurs) */
export const gehtUm = (e, id) => e.objekt === id || !!(e.objekte && e.objekte.includes(id))

/** Le petit Verlauf d'un cas : la même case dans la même minute devient une ligne (« 2 Personen getauscht: … »), avec une phrase par paire dessous. */
export function fuerFall(e) {
  const o = { t: e.t, text: e.text, wer: e.wer || null }; if (e.folge) o.folge = e.folge
  if (e.art) o.von = { art: e.art, von: e.von, nach: e.nach, baustelle: e.baustelle || null }; return o
}
export function zusammen(liste, { jahr } = {}) {
  const aus = []
  for (const e of liste) {
    const v = aus[aus.length - 1], l = v && v[v.length - 1]
    if (e.was && l && l.was === e.was && /^(tausch|raus|rein)$/.test(e.was) && klein(l.baustelle) === klein(e.baustelle) && String(l.tage) === String(e.tage) && l.wer === e.wer && Date.parse(e.t) - Date.parse(v[0].t) <= FRIST) v.push(e); else aus.push([e])
  }
  return aus.map((g) => {
    if (g.length === 1) return fuerFall(g[0])
    const e = g[0], wort = { tausch: 'Personen getauscht', raus: 'Personen aus der Schicht genommen', rein: 'Personen eingeteilt' }[e.was]
    return { ...fuerFall(e), text: `${g.length} ${wort}: ${e.baustelle || 'Baustelle steht nicht im Verlauf'}${e.tage ? ', ' + undListe(e.tage.map((t) => tagWort(t, jahr))) : e.kw ? ', ' + e.kw : ''}`, mehr: g.map((x) => x.kopf + (x.platz ? '. ' + x.platz.replace(/\.$/, '') : '')), folge: eins(g.map((x) => x.folge)).join(' ') || undefined }
  })
}
