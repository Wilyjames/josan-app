// PLANSPIEL-FASSUNG, DIRECT · K5, ligne 35 — ein echter Wechsel und sein Weg durch die Stadt: Gebäude → Brücke → Baustelle. PUR.
//  Nichts ist erfunden: Die Brücken sind die acht Bedingungen der Schicht, wie die App sie rechnet (RESS, « profil/einsatzleiter »).
//    Baustelle  eine kommende Schicht dort hat eine Bedingung gewechselt, eine Ressource getauscht oder ist neu geplant
//    Brücke     genau diese Bedingung
//    Gebäude    wo die Sache steht, die sich geändert hat und an dieser Schicht hängt ; ist keine gefunden, beginnt der Weg an der Brücke
//  Ein Handgriff = EIN Weg: Folgen derselben Sache (Panne → Fahrt fällt mit aus) und alle Schichten daran zählen zusammen.
//  Kein Weg: vergangene Schichten, ein neuer Tag (dann läuft nur die Uhr), eine Lesung, die gefallen ist.
const L = (x) => (Array.isArray(x) ? x : []), id = (x) => (typeof x === 'string' ? x : (x && x.id) || '')
const PLAN = 'profil/einsatzleiter', RANG = { ok: 0, ohne: 0, offen: 1, blockiert: 2 }
/** Bedingung der Schicht → Gebäude, in dem ihre Sachen stehen. Die Reihenfolge ist die der Ursachen: Eine Fahrt hängt am Fahrzeug, nicht umgekehrt. */
export const HAUS_VON = Object.freeze({ person: 'mitarbeiter', einweisung: null, fahrzeug: 'fuhrpark', unterkunft: 'unterkunft', material: 'material', kraftstoff: 'kraftstoff', fahrt: 'fahrgemeinschaft', system: null })
const REIHE = Object.keys(HAUS_VON), HAEUSER = Object.values(HAUS_VON).filter(Boolean)
/** Was eine Schicht trägt → ihre Bedingung (für einen Tausch, der keine Bedingung öffnet oder schließt). */
const TRAEGT = { fahrzeug: 'fahrzeug', haus: 'unterkunft' }

const plus = (tag, n) => new Date(Date.parse(tag + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10)
/** Das Wenige, das man sich merken muss, um die nächste Lesung zu vergleichen. */
export function abdruck(RESS, { heute, montag }) {
  const da = (h) => !!(RESS && RESS[h] && RESS[h].m && Array.isArray(RESS[h].m.objekte)), dinge = {}, schichten = {}
  for (const h of HAEUSER) dinge[h] = !da(h) ? null : Object.fromEntries(RESS[h].m.objekte.map((o) => [o.id, { name: String(o.name || ''), z: `${o.stufe || ''}/${o.zustand || ''}`, links: L(o.links).map(id).filter(Boolean) }]))
  if (da(PLAN)) for (const o of RESS[PLAN].m.objekte) {
    const m = o.art === 'schicht' && /^schicht:(.+)-(\d+)$/.exec(o.id); if (!m) continue
    schichten[o.id] = { ort: String(o.name || ''), tag: plus(montag, +m[2]), links: L(o.links).map(id).filter(Boolean).sort(), bed: Object.fromEntries(L(o.bedingungen).map((b) => [b.id, { z: b.zustand, titel: b.titel || b.name || '', text: b.text || '' }])) }
  }
  return { heute, montag, dinge, schichten: da(PLAN) ? schichten : null }
}

/** Die Wege zwischen zwei Abdrücken. Verschiedener Tag oder nichts zum Vergleichen: keine. */
export function wege(alt, neu) {
  if (!alt || !neu || !alt.schichten || !neu.schichten || alt.heute !== neu.heute || alt.montag !== neu.montag) return []
  // die Sachen, die sich selbst geändert haben (neu, weg oder anderer Stand), je Gebäude
  const anders = {}; for (const h of HAEUSER) { const a = alt.dinge[h], b = neu.dinge[h], m = new Map(); anders[h] = m; if (!a || !b) continue
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (!a[k] || !b[k] || a[k].z !== b[k].z) m.set(k, { id: k, haus: h, name: (b[k] || a[k]).name, zustand: (b[k] || a[k]).z.split('/')[1], links: [...new Set([...(a[k] ? a[k].links : []), ...(b[k] ? b[k].links : [])])] }) }
  const quelle = (x, weg = new Set()) => {   // hängt sie an einer Sache weiter oben, die sich auch geändert hat, dann beginnt es dort
    weg.add(x.id); for (const h of HAEUSER.slice(0, HAEUSER.indexOf(x.haus))) for (const l of x.links) { const y = anders[h].get(l); if (y && !weg.has(y.id)) return quelle(y, weg) }
    return x
  }
  const sache = (h, k) => { const y = anders[h].get(k), o = (neu.dinge[h] || {})[k] || (alt.dinge[h] || {})[k]; return y || (o ? { id: k, haus: h, name: o.name, links: [] } : null) }, aus = new Map()
  for (const k of new Set([...Object.keys(alt.schichten), ...Object.keys(neu.schichten)])) {
    const a = alt.schichten[k], b = neu.schichten[k], s = b || a; if (s.tag < neu.heute) continue
    const la = new Set(a ? a.links : []), lb = new Set(b ? b.links : []), tausch = [...lb].filter((l) => !la.has(l)).concat([...la].filter((l) => !lb.has(l)))
    const geplant = !a || !b || tausch.some((l) => /^(mitarbeiter|baustelle):/.test(l)), schritte = []
    if (a && b) for (const c of REIHE) { const x = a.bed[c], y = b.bed[c]; if (x && y && x.z !== y.z) schritte.push({ b: c, von: x.z, nach: y.z, text: y.text, sache: tausch.find((l) => TRAEGT[l.split(':')[0]] === c) }) }
    // ein Tausch: anderes Fahrzeug, anderes Bett. Ohne gewechselte Bedingung geht der Weg trotzdem über seine Brücke.
    if (a && b && !geplant) for (const l of tausch) { const c = TRAEGT[l.split(':')[0]]; if (c && !schritte.some((x) => x.b === c)) schritte.push({ b: c, von: null, nach: null, text: '', sache: l }) }   // das Neue steht vorn in `tausch`
    if (!geplant && !schritte.length) continue
    const merke = (schluessel, von, name, teil) => {
      const w = aus.get(schluessel) || { id: schluessel, von, name, bruecken: [], orte: new Map(), text: '', schlecht: 0, gut: 0, schwer: 0 }; aus.set(schluessel, w)
      for (const x of teil) { if (!w.bruecken.includes(x.b)) w.bruecken.push(x.b); const d = (RANG[x.nach] ?? 0) - (RANG[x.von] ?? 0); w.schwer = Math.max(w.schwer, RANG[x.nach] ?? 0); if (d > 0) w.schlecht++; if (d < 0) w.gut++; if (x.text && (!w.text || (d > 0 && !w.klar))) { w.text = x.text; w.klar = d > 0 } }
      const o = w.orte.get(s.ort) || { name: s.ort, n: 0, tag: s.tag, k: new Set() }; if (!o.k.has(k)) { o.k.add(k); o.n++ } if (s.tag < o.tag) o.tag = s.tag; w.orte.set(s.ort, o)
    }
    if (geplant) { merke('plan|' + s.ort, 'wochenplan', a && b ? 'Einteilung geändert' : b ? 'Schicht neu geplant' : 'Schicht aus dem Plan genommen', schritte); continue }
    for (const x of schritte) {
      const h = HAUS_VON[x.b], hier = h ? [...anders[h].values()].sort((p, q) => (q.zustand === x.nach) - (p.zustand === x.nach)) : [], alle = new Set([...la, ...lb]), leute = new Set([...alle].filter((l) => /^(mitarbeiter|fahrzeug):/.test(l)))
      const da = h && x.sache ? sache(h, x.sache) : null, ding = (x.nach === null && da) || hier.find((o) => alle.has(o.id)) || da || hier.find((o) => o.links.includes(k)) || hier.find((o) => o.links.some((l) => leute.has(l))) || null, q = ding && quelle(ding)
      merke(q ? q.id : `${x.b}|${s.ort}`, q ? q.haus : null, q ? q.name : '', [x])
    }
  }
  // eine Bedingung ohne eigene Ursache gehört zu dem Weg, der dieselbe Brücke zur selben Baustelle schon geht
  for (const [k, x] of aus) if (x.von === null) { const y = [...aus.values()].find((q) => q.von && q.bruecken.includes(x.bruecken[0]) && [...x.orte.keys()].every((n) => q.orte.has(n))); if (y) { for (const [n, q] of x.orte) { const z = y.orte.get(n); for (const m of q.k) if (!z.k.has(m)) { z.k.add(m); z.n++ } if (q.tag < z.tag) z.tag = q.tag } y.schlecht += x.schlecht; y.gut += x.gut; y.schwer = Math.max(y.schwer, x.schwer); aus.delete(k) } }
  const art = (w) => (w.schlecht ? 'zu' : w.gut ? 'frei' : 'anders'), ARTEN = ['zu', 'frei', 'anders']
  return [...aus.values()].map((w) => {
    const orte = [...w.orte.values()].map((q) => ({ name: q.name, n: q.n, tag: q.tag })).sort((a, b) => b.n - a.n || a.tag.localeCompare(b.tag) || a.name.localeCompare(b.name))
    return { id: w.id, von: w.von, name: w.name, bruecken: w.bruecken.sort((a, b) => REIHE.indexOf(a) - REIHE.indexOf(b)), orte, text: w.text, art: art(w), schwer: w.schwer, schichten: orte.reduce((n, q) => n + q.n, 0) }
  }).sort((a, b) => ARTEN.indexOf(a.art) - ARTEN.indexOf(b.art) || b.schwer - a.schwer || b.schichten - a.schichten || a.id.localeCompare(b.id))
}
