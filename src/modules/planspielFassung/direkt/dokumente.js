// ============================================================
//  K4 · 23.12.2026 — DOCUMENTS EN DIRECT (contrat, ligne 33). PUR : aucune lecture, aucune horloge.
//  Le LIEU d'un document n'est pas décidé ici : c'est la maison et la pièce où le modèle de l'app l'a posé (BAU, le même que D1).
//  Ce module y ajoute deux choses que la page n'a pas : ce que chaque document RETIENT encore, et ce qu'un document qui vient de changer a LIBÉRÉ.
//    dokumenteAus({ BAU, schichten, sperren, heute, sonntag }) → { liste, nichtGelesen, nichtSichtbar, luecke }
//    vergleich(davor, jetzt, { heute, uhr })                    → `neu` : les documents arrivés ou changés depuis la lecture d'avant
//  `sperren` = { tor: Map personne → [{ dokumentId, fuer }], ersatz: Set d'ids } (teile/dokumente.js).
//  Règles tenues : une maison non lue ne se compare pas (elle est nommée, son dernier état comparable reste de côté dans `basis`) ; la première
//  lecture ne déclare rien nouveau ; « frei » se dit seulement quand la condition est remplie maintenant et qu'aucun autre document ne la retient.
//  Jamais repris : un document médical ou de paie (les modèles ne les livrent pas), un nom de fichier, un montant, un texte libre.
// ============================================================
const L = (v) => (Array.isArray(v) ? v.filter(Boolean) : [])
const bed = (o, id) => (L(o && o.bedingungen).find((b) => b.id === id) || {}).zustand
const zu = (o, art) => L(o && o.links).map((x) => (typeof x === 'string' ? x : x.id || '')).filter((x) => x.startsWith(art + ':'))
const de = (iso) => (/^\d{4}-\d\d-\d\d/.test(iso || '') ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : '')
const isoVon = (t) => { const m = /^(\d\d)\.(\d\d)\.(\d{4})/.exec(t || ''); return m ? `${m[3]}-${m[2]}-${m[1]}` : /^\d{4}-\d\d-\d\d/.test(t || '') ? t.slice(0, 10) : null }
const klein = (t) => String(t || '').trim().toLowerCase().replace(/\s+/g, ' ')
const teile = (name) => String(name || '').split(' – ')
export const HAEUSER = Object.freeze({ kraftstoff: 'Kraftstoff', fuhrpark: 'Fuhrpark', verwaltung: 'Verwaltung', berichte: 'Berichte und Nachweise' })
/** Ce qu'une maison ouverte peut taire : [le mot de son « nicht gelesen », le nom dit ici, les écrans dont un seul suffit]. Sans aucun de ces écrans, le profil n'a pas le droit : rien n'est tombé. */
const TEILE = { kraftstoff: [[/^Tankanfragen und Belege/, 'Tankbelege', ['fuel']]], fuhrpark: [[/^Führerscheine/, 'Führerscheine', ['fzfuehrerschein']]], berichte: [[/^Leistungsnachweise/, 'Leistungsnachweise', ['ln']]],
  verwaltung: [[/^Dokumente der Mitarbeiter/, 'Dokumente der Mitarbeiter', ['dokumente']], [/^Nachweise der Mitarbeiter/, 'Nachweise vom Handy', ['kategorie:ma_dokument']]] }
const RANG = { gut: 0, bald: 1, ungeprueft: 2, abgelehnt: 3, abgelaufen: 4, fehlt: 5 }   // le meilleur exemplaire dit l'état

/** Les Schichten d'une personne que l'échéance de SON document touche : la même règle que la maison Verwaltung (à partir d'aujourd'hui, ou après le dernier jour valable). */
function schichtenOhne(schichten, person, ab, nach, bis) {
  const gesehen = new Set()
  return L(schichten).filter((s) => String(s.ma) === person && s.datum <= bis && (nach ? s.datum > nach : s.datum >= ab)).sort((a, b) => a.datum.localeCompare(b.datum))
    .filter((s) => { const k = s.datum + '|' + s.kasten; return !gesehen.has(k) && gesehen.add(k) })
    .map((s) => ({ art: 'schicht', id: `schicht:${s.datum}|${s.kasten}`, datum: s.datum, kasten: s.kasten, haus: 'wochenplan', name: `${de(s.datum)}, ${s.baustelleName || s.baustelle}` }))
}

/** Le Beleg refusé est « fehlt » pour l'app ; seule la phrase de la maison dit qu'il y en avait un (domaenen/kraftstoff.js, tenu par le test). */
export const ABGELEHNT = /Beleg wurde abgelehnt/
/** @returns un document { id, schluessel, sorte, haus, raum, name, wer, lage, grund, haelt } */
const SORTEN = {
  kraftstoff(o) {
    if (o.art !== 'beleg' || !/^anfrage:/.test(o.id)) return null
    const b = bed(o, 'beleg'), g = bed(o, 'geprueft'); if (b === undefined || (b === 'ohne' && g === undefined)) return null
    const lage = g === 'ok' ? 'gut' : b === 'ok' && g !== undefined ? 'ungeprueft' : b === 'ok' ? 'gut' : ABGELEHNT.test(o.grund || '') ? 'abgelehnt' : 'fehlt'
    return { sorte: 'tankbeleg', schluessel: 'tankbeleg|' + o.id, name: 'Tankbeleg', wer: teile(o.name)[0].split(' · ')[0], lage, haelt: lage === 'gut' ? [] : [{ art: 'anfrage', id: o.id, haus: 'kraftstoff', name: 'Tankanfrage von ' + o.name.split(' · ')[0] }] }
  },
  fuhrpark(o, { objekte }) {
    if (!/^schein:/.test(o.id)) return null
    const person = o.id.slice(7), g = bed(o, 'gueltig'), lage = o.zustand === 'ok' ? 'gut' : g === 'blockiert' ? 'abgelaufen' : 'fehlt'
    const wagen = lage === 'gut' ? [] : zu(o, 'fahrzeug').map((id) => objekte.get(id)).filter((f) => f && bed(f, 'schein') === 'blockiert').map((f) => ({ art: 'fahrzeug', id: f.id, haus: 'fuhrpark', name: f.name }))
    return { sorte: 'fuehrerschein', schluessel: 'fuehrerschein|' + person, name: 'Führerschein', wer: o.name.replace(/^Führerschein von /, ''), lage, haelt: wagen }
  },
  verwaltung(o, { schichten, sperren, heute, sonntag }) {
    const quali = /^beleg:quali:/.test(o.id); if (!quali && !/^dokument:/.test(o.id)) return null
    if (/^dokument:dok-fs-/.test(o.id)) return null   // le Führerschein : sa maison est le Fuhrpark, il ne compte pas deux fois
    const person = (zu(o, 'mitarbeiter')[0] || '').slice(12), t = teile(o.name), wer = t.length > 1 ? t.at(-1) : '', name = (quali ? t.slice(1, person ? -1 : undefined) : t.slice(0, person ? -1 : undefined)).join(' – ') || 'Nachweis'
    const g = bed(o, 'geprueft'), aus = !quali && bed(o, 'gueltig') === 'blockiert', woche = !quali && bed(o, 'woche') === 'blockiert'
    const lage = g === 'blockiert' ? 'abgelehnt' : aus ? 'abgelaufen' : g !== 'ok' ? 'ungeprueft' : o.stufe === 'gueltig' || quali ? 'gut' : 'bald'
    // un exemplaire neuf, pas encore contrôlé, à la place d'un exemplaire échu : la maison ne montre plus que le neuf, mais les Schichten attendent toujours
    const ersatz = lage === 'ungeprueft' && !!sperren && sperren.ersatz.has(o.id.slice(9)), voll = aus || lage === 'abgelehnt' || ersatz   // 23.12. : une Schicht n'est tenue que si la porte la refuse (`woche`)
    const haelt = person && (woche || ersatz) ? schichtenOhne(schichten, person, heute, voll ? null : isoVon(o.frist), sonntag) : []
    // la porte de planification de l'app (maPlanbar) : tant que CE document ne compte pas, la personne n'est pas einplanbar
    const sperre = sperren && lage !== 'gut' && L(sperren.tor.get(person)).find((x) => 'dokument:' + x.dokumentId === o.id)
    if (sperre) haelt.push({ art: 'person', id: 'mitarbeiter:' + person, haus: 'mitarbeiter', name: wer, fuer: sperre.fuer || '' })
    return { sorte: 'nachweis', schluessel: `nachweis|${person || o.id}|${klein(name)}`, name, wer: person ? wer : '', lage, haelt }
  },
  berichte(o) {
    if (!/^ln:/.test(o.id) || o.zustand === 'ohne') return null   // pas encore dû, ou Schicht annulée : rien n'est retenu
    const t = /^ln:(\d{4}-\d\d-\d\d):\d+-(\d+)$/.exec(o.id), ort = o.name + (t ? ' am ' + de(new Date(Date.parse(t[1]) + t[2] * 864e5).toISOString()) : '')
    const lage = o.zustand === 'ok' ? 'gut' : o.stufe === 'pruefung' ? 'ungeprueft' : o.stufe === 'korrektur' ? 'abgelehnt' : 'fehlt'
    return { sorte: 'leistungsnachweis', schluessel: 'ln|' + o.id, name: 'Leistungsnachweis', wer: ort, lage, haelt: lage === 'gut' ? [] : zu(o, 'schicht').map((id) => ({ art: 'stunden', id, haus: 'berichte', name: 'Die Stunden für ' + ort })) }
  },
}

/** `ansichten` = les écrans du profil (ansichtenVon) ; null = droits non lus : on ne dit alors jamais « nicht sichtbar ». */
export function dokumenteAus({ BAU, schichten = null, sperren = null, ansichten = null, heute, sonntag }) {
  const liste = [], nichtGelesen = [], nichtSichtbar = [], luecke = new Set(), zu = (h) => !!BAU && !!BAU[h] && BAU[h].art === 'verweigert'
  for (const haus of Object.keys(HAEUSER)) {
    const m = BAU && BAU[haus] && BAU[haus].m
    if (zu(haus)) { nichtSichtbar.push(HAEUSER[haus]); luecke.add(haus); continue }
    if (!m || !Array.isArray(m.objekte)) { nichtGelesen.push(HAEUSER[haus]); luecke.add(haus); continue }
    for (const [re, name, schirme] of TEILE[haus]) if (L(m.nichtGelesen).some((x) => re.test(typeof x === 'string' ? x : x.name || x.text || ''))) { if (ansichten && !schirme.some((a) => ansichten.includes(a))) nichtSichtbar.push(name); else { nichtGelesen.push(name); luecke.add(haus) } }
    if (L(BAU[haus].fehlt).length) { nichtGelesen.push(HAEUSER[haus]); luecke.add(haus) }   // l'état d'une lecture passée : montré, mais il ne prouve aucun changement
    const raum = new Map(L(m.achse && m.achse.stufen).map((s) => [s.id, s.name])), ctx = { objekte: new Map(m.objekte.map((o) => [o.id, o])), schichten, sperren, heute, sonntag }
    for (const o of m.objekte) { const d = SORTEN[haus](o, ctx); if (d) liste.push({ id: o.id, haus, raum: raum.get(o.stufe) || '', grund: o.grund || '', frist: o.frist || null, ...d }) }
  }
  if (liste.some((d) => d.sorte === 'nachweis')) {
    if (!schichten) nichtGelesen.push('Schichten')
    if (!sperren) nichtGelesen.push('Regel der Nachweise')
  }
  // deux exemplaires de la même pièce (l'ancien échu, le neuf encore à contrôler) : le neuf porte ce que l'ancien retient
  const je = new Map(); for (const d of liste) je.set(d.schluessel, [...(je.get(d.schluessel) || []), d])
  for (const l of je.values()) if (l.length > 1) { const alles = [...new Map(l.flatMap((d) => d.haelt).map((h) => [h.id, h])).values()]; for (const d of l) d.haelt = d.lage === 'gut' ? [] : alles }
  // une chose retenue dans une maison fermée à ce profil : comptée, jamais nommée
  for (const d of liste) { const weg = d.haelt.filter((h) => zu(h.haus)); if (weg.length) d.haelt = [...d.haelt.filter((h) => !zu(h.haus)), { art: 'verborgen', id: 'verborgen:' + d.id, haus: d.haus, n: weg.length }] }
  return { liste, nichtGelesen, nichtSichtbar, luecke: [...luecke] }
}

/** Une ligne par pièce : le meilleur exemplaire dit l'état. */
const stand = (liste) => { const m = new Map(); for (const d of L(liste)) { const a = m.get(d.schluessel); if (!a || RANG[d.lage] < RANG[a.lage]) m.set(d.schluessel, d) } return m }
const WORT = { tankbeleg: 'Der Tankbeleg', fuehrerschein: 'Der Führerschein', nachweis: 'Der Nachweis', leistungsnachweis: 'Der Leistungsnachweis' }
const WAS = {
  ungeprueft: 'ist da und noch nicht geprüft', gut: 'ist gültig', bald: 'ist geprüft und läuft bald ab', abgelehnt: 'ist abgelehnt', abgelaufen: 'ist abgelaufen', fehlt: 'fehlt',
}
export const GUT = { tankbeleg: 'ist geprüft', fuehrerschein: 'ist gültig', nachweis: 'ist geprüft und gültig', leistungsnachweis: 'ist angenommen' }
/** Ce que la chose retenue attend, ou ce qu'elle peut faire maintenant. */
const FREI = { verborgen: (h) => `${h.n} weitere: für dein Profil nicht sichtbar.`, schicht: (h) => `Schicht am ${h.name}: Der Nachweis gilt jetzt.`, fahrzeug: (h) => `${h.name}: Der Führerschein sperrt es nicht mehr.`, person: (h) => `${h.name} ist wieder einplanbar${h.fuer ? ' als ' + h.fuer : ''}.`, anfrage: (h) => `${h.name}: abgeschlossen.`, stunden: (h) => `${h.name}: belegt.` }
const WARTET = { verborgen: (h) => `${h.n} weitere: für dein Profil nicht sichtbar`, schicht: (h) => `Schicht am ${h.name}`, fahrzeug: (h) => `${h.name} darf nicht fahren`, person: (h) => `${h.name} ist nicht einplanbar${h.fuer ? ' als ' + h.fuer : ''}`, anfrage: (h) => `${h.name} ist noch offen`, stunden: (h) => `${h.name} sind noch nicht belegt` }
export const wartetSatz = (h) => WARTET[h.art](h)
export const freiSatz = (h) => FREI[h.art](h)
export const dokumentSatz = (d) => d.sorte === 'leistungsnachweis' && d.lage === 'abgelehnt' ? `Zurückgegeben${d.wer ? `: ${d.wer}` : ''}. Der neue Nachweis fehlt noch.` : `${WORT[d.sorte]}${d.sorte === 'nachweis' && d.name !== 'Nachweis' ? ` „${d.name}“` : ''}${d.wer ? (d.sorte === 'leistungsnachweis' ? ` für ${d.wer}` : ` von ${d.wer}`) : ''} ${d.lage === 'gut' ? GUT[d.sorte] : d.sorte === 'tankbeleg' && d.lage === 'abgelehnt' ? 'ist abgelehnt, ein neuer fehlt noch' : WAS[d.lage]}.`

/** Après un Leistungsnachweis accepté : où en est la Rechnung de cette Schicht (LNGELD, Teil `lnGeld` de K2). Réglée, inutile ou non lue : rien à dire. */
export function rechnungSatz(h, geld) {
  const m = /^schicht:(\d{4}-\d\d-\d\d):(\d+-\d+)$/.exec(h.id || ''), s = m && geld && geld.montag === m[1] ? L(geld.schichten).find((x) => x.id === 'schicht:' + m[2]) : null
  return !s || s.rechnung == null || s.zahlung === 'bezahlt' ? [] : [`${h.name.replace(/^Die Stunden für /, '')}: ${s.rechnungText}`]
}

/**
 * `davor` = le résultat de la lecture d'avant (null : la première, rien n'est nouveau). `jetzt` = dokumenteAus(). `offen(h)` = les autres obstacles d'une chose libérée.
 * `erledigt(schluessel)` : true quand la maison range la pièce parmi les closes (une Anfrage soldée quitte la liste).
 */
export function vergleich(davor, jetzt, { heute, uhr, erledigt = () => false, offen = () => [] } = {}) {
  const alleHaeuser = Object.keys(HAEUSER), gelesen = new Set(alleHaeuser.filter((h) => !jetzt.luecke.includes(h))), basis = {}
  for (const h of alleHaeuser) basis[h] = gelesen.has(h) ? jetzt.liste.filter((d) => d.haus === h) : (davor && davor.basis && davor.basis[h]) || null
  const neu = []
  if (davor && davor.basis) for (const h of gelesen) {
    if (!davor.basis[h]) continue
    const a = stand(davor.basis[h]), b = stand(basis[h]), noch = new Set(basis[h].flatMap((d) => d.haelt.map((x) => x.id)))
    for (const k of new Set([...a.keys(), ...b.keys()])) {
      const x = a.get(k), y = b.get(k)
      if (x && y && x.lage === y.lage && x.id === y.id) continue
      if (!y) { if (x.lage === 'gut' || !erledigt(k)) continue }   // retiré, archivé, hors de la semaine : ce n'est pas une arrivée
      if (!x && RANG[y.lage] > RANG.abgelehnt) continue             // une lacune nouvelle n'est pas un document
      if (x && y && x.lage === y.lage && y.lage !== 'ungeprueft') continue
      const d = y || { ...x, lage: 'gut', haelt: [] }, gut = d.lage === 'gut' || d.lage === 'bald'
      const frei = gut && x ? x.haelt.filter((q) => !noch.has(q.id)) : []
      neu.push({ schluessel: k, id: d.id, sorte: d.sorte, haus: h, raum: y ? y.raum : '', um: uhr, satz: dokumentSatz(d), lage: d.lage, frei: frei.map((q) => ({ id: q.id, art: q.art, haus: q.haus, satz: freiSatz(q) })), wartet: [...d.haelt.map((q) => ({ id: q.id, art: q.art, haus: q.haus, satz: wartetSatz(q) })), ...frei.flatMap((q) => offen(q).map((satz) => ({ id: q.id, art: q.art, haus: q.haus, satz })))] })
    }
  }
  const alt = davor && davor.heute === heute ? L(davor.neu).filter((e) => !neu.some((n) => n.schluessel === e.schluessel)) : []
  return { heute, basis, neu: [...neu, ...alt].slice(0, 20) }
}
