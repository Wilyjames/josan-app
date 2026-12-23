// PLANSPIEL-FASSUNG, DIRECT · Bauer « bew » → Z_bew : la visite de référence (script d'origine : bauer/bezug-bauen.mjs).
// Le moteur de l'app (simkern) calcule la PROCHAINE vraie Schicht comme si la personne du premier Posten n'était pas disponible. Rien n'est inventé :
//   . la Schicht est trouvée par une règle : la première qui commence dans au moins VORLAUF minutes, avec une personne, une Baustelle et un premier Posten connus de la ville ;
//   . l'heure de la visite suit la Schicht : VORLAUF minutes avant son début, puis les écarts de SCHRITTE, puis sa vraie fin ;
//   . personnes et Baustellen sont des indices de D1 ; dans les textes du moteur, leur nom devient {MA:i} ou {BS:i} (la page le remet à l'écran).
// Lecture seule. Le motif d'une absence n'est jamais lu ni montré.
import { magasin } from '../schluessel.js'
import { montagVon } from '../kontext.js'

/** Minutes entre l'heure de la visite et le début de la Schicht. */
export const VORLAUF = 20
/** [seconde de la visite, minutes après l'heure de la visite] : avant, Ausfall, Suche, Vorschlag, Zusage, Abfahrt, Ankunft. */
const SCHRITTE = [[0, -1], [5, 0], [12, 1], [20, 3], [28, 4], [36, 8], [45, 12]]
/** [seconde, minutes après la fin de la Schicht] : travail fait, Nachweis arrivé. */
const SCHLUSS = [[54, 0], [60, 2]]
const WOCHEN = 3, VERSUCHE = 12
const L = (x) => (Array.isArray(x) ? x : [])
const klein = (x) => String(x == null ? '' : x).replace(/\s+/g, ' ').trim().toLowerCase()
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '|': '/' }
/** Un nom tel que D1 l'écrit. */
const wieD1 = (x) => String(x == null ? '' : x).replace(/[&<>"|]/g, (c) => ESC[c]).replace(/\s+/g, ' ').trim()
const deTag = (iso) => String(iso || '').split('-').reverse().join('.')
const plusTage = (tag, n) => { const [j, m, t] = tag.split('-').map(Number); return new Date(Date.UTC(j, m - 1, t + n)).toISOString().slice(0, 10) }

/** personne du moteur → indice dans D1.ma. L'ordre de D1 est celui d'IQ.mitarbeiter ; qui n'est que dans le plan est après, par son nom. -1 : inconnu. */
export function personenIndex(ma, mitarbeiter) {
  const id = new Map(), name = new Map()
  L(mitarbeiter).forEach((m, i) => { if (m && ma[i] && klein(ma[i].n) === klein(wieD1(m.name))) id.set(String(m.id), i) })
  ma.forEach((m, i) => { const k = klein(m.n); name.set(k, name.has(k) ? -1 : i) })   // un nom porté deux fois ne désigne personne
  return (pid, n) => { const p = String(pid); if (id.has(p)) return id.get(p); const i = name.get(klein(wieD1(n || (p.startsWith('name:') ? p.slice(5) : '')))); return i == null ? -1 : i }
}

/** Les Schichten encore à venir de cette semaine, dans l'ordre, avec leurs personnes rangées par Posten. */
export function kommende(welt, ab) {
  const je = new Map()
  for (const z of L(welt.personal && welt.personal.zuteilungen)) { if (!je.has(z.engagementId)) je.set(z.engagementId, []); je.get(z.engagementId).push(z) }
  return L(welt.engagements).filter((e) => e.segment && e.segment.von >= ab)
    .map((e) => { const alle = je.get(e.engagementId) || []; return { e, erste: L(e.posten).map((p) => alle.find((z) => z.rolle === p.funktion)).filter(Boolean), alle: [...new Set([...L(e.posten).flatMap((p) => alle.filter((z) => z.rolle === p.funktion)), ...alle])] } })
    .filter((x) => x.erste.length).sort((a, b) => a.e.segment.von - b.e.segment.von || (a.e.engagementId < b.e.engagementId ? -1 : 1))
}

/** Les domaines du verdict de l'app, en mots ; et les raisons qui disent « c'est bon » : elles n'expliquent pas une porte fermée. */
const DOMAENE = { personal: 'Team', fahrzeug: 'Fahrzeug', bett: 'Bett', material: 'Material', projekt: 'Projekt', inventar: 'Inventar', anfahrt: 'Fahrt' }
const GUT = new Set(['NUR_PERSONAL', 'FZ_ZUGETEILT', 'FAHRER_OK', 'BETT_NACHGEWIESEN', 'MAT_REICHT'])
/**
 * Le départ, après l'accord : une Zusage n'est pas une Abfahrt. Le premier Weg est posé dans une copie de la semaine, puis jugé par `gesamtPruefen`.
 * Ouvert seulement si tout est « bereit » ET si le temps de trajet est lu (le verdict de l'app ne regarde pas le trajet, et l'app n'enregistre aucune durée).
 * → { offen, zustand, gruende: [[domaine, texte]] } ; `offen: false` a toujours au moins une raison.
 */
export function abfahrtPruefen(M, { stand, r, ereignisse, id, montag, heute, aus }) {
  const o = r.optionen[0], gruende = [], zu = (d, t) => { if (!gruende.some((q) => q[0] === d && q[1] === t)) gruende.push([d, t]) }
  let zustand = null
  if (!o) zu('Team', 'Kein Ersatz gefunden')
  else {
    const n = M.aktionenNachspielen(M.fakten(stand, ereignisse.map((e, i) => ({ id: `e${i + 1}`, ...e })), { sonntag: r.gerechnetFuer.bis }), o.aktionen, { heute }), W = M.weltLesen(n.stand, [montag])
    const v = W.gelesen ? M.gesamtPruefen(W.welt).jeEngagement.find((x) => x.engagementId === id) : null
    if (n.abgelehnt.length || !W.gelesen || L(W.welt.personal.zuteilungen).some((z) => z.engagementId === id && String(z.ressourceId) === String(aus))) zu('Team', 'Der Ersatz ist noch nicht im Wochenplan eingetragen')
    if (!v) zu('Prüfung', 'nicht gelesen')
    else {
      zustand = v.zustand
      for (const [d, x] of Object.entries(v.domaene)) if (x && x.zustand !== 'bereit') { const g = x.gruende.filter((q) => !GUT.has(q.code)); for (const q of g.length ? g : [{ text: x.zustand === 'nicht_moeglich' ? 'nicht möglich' : 'noch zu bestätigen' }]) zu(DOMAENE[d] || d, String(q.text).replace(/\.$/, '')) }
      for (const [k, d] of [['fahrzeug', 'Fahrzeug'], ['betten', 'Bett'], ['material', 'Material']]) if (!W.welt[k]) zu(d, 'nicht gelesen')
      if (zustand !== 'bereit' && !gruende.length) zu('Prüfung', 'noch zu bestätigen')
    }
  }
  zu('Fahrt', 'Fahrzeit nicht gelesen')
  return { offen: !gruende.length, zustand, gruende }
}

const lage = (l, text) => ({ gefordert: l.minutenGefordert, gedeckt: l.minutenGedeckt, offen: l.minutenOffen, zuBestaetigen: l.minutenZuBestaetigen, schichten: l.schichten, schichtenOffen: l.schichtenOffen, text: text(l.stunden) })

/**
 * Le calcul, PUR. M : les outils de l'app { rechnen, weltLesen, berlinTeile, kandidatPruefen, standard, fakten, aktionenNachspielen, gesamtPruefen } ;
 * D : { stand (appStand), D1, KENN, mitarbeiter (IQ), regel (Unterkunft, brute ou null), jetzt (ms) }.
 */
export function bezugRechnen(M, D) {
  const { D1: H, KENN } = D, MA = H.ma, BS = H.bs, OBJ = H.o, minute = Math.floor(D.jetzt / 60000), hm = (m) => M.berlinTeile(m).uhr
  const heute = M.berlinTeile(minute).tag, montag = montagVon(heute), nr = personenIndex(MA, D.mitarbeiter)
  const bsVon = new Map(); BS.forEach((b, i) => { if (!bsVon.has(klein(b.n))) bsVon.set(klein(b.n), i) })
  let fall = null, versucht = 0
  for (let w = 0; w < WOCHEN && !fall; w++) {
    const W = M.weltLesen(D.stand, [plusTage(montag, 7 * w)]); if (!W.gelesen) throw new Error(W.grund)
    for (const x of kommende(W.welt, minute + VORLAUF)) {
      const { e } = x, z0 = x.erste[0], bs = bsVon.get(klein(wieD1(e.baustelle))), name = (id) => W.namen.get(String(id)), aus = nr(z0.ressourceId, name(z0.ressourceId))
      if (bs == null || aus < 0 || versucht >= VERSUCHE) continue
      versucht++
      const um = e.segment.von - VORLAUF, tag = M.berlinTeile(e.segment.von).tag, tagUm = M.berlinTeile(um).tag
      const ereignisse = [{ art: 'ausfall', personId: z0.ressourceId, von: tag, bis: tag }], r = M.rechnen({ stand: D.stand, heute: tagUm, jetzt: um, wege: null, gruppen: null, huellen: null, ln: null, katalog: null }, ereignisse, { anzahl: 3 })
      if (r.schreibt) throw new Error('Der Rechenkern will schreiben')
      const s = r.gelesen ? r.schichten.find((q) => q.schichtId === e.engagementId) : null
      if (s) { fall = { ...x, r, s, ereignisse, bs, aus, um, tag, tagUm, name, welt: W.welt }; break }
    }
  }
  if (!fall) return { da: false, grund: versucht ? 'Der Rechenkern konnte keine der nächsten Schichten rechnen.' : 'In den gelesenen Wochen steht keine besetzte Schicht mehr bevor.' }
  const { e, r, s, welt, bs: bsI, tag, um, name } = fall, ID = e.engagementId, ma = (id) => nr(id, name(id)), ende = e.segment.bis

  /* ---------- les noms sortent des textes du moteur ---------- */
  const paare = new Map()
  const merke = (n, p) => { if (n && !paare.has(n)) paare.set(n, p) }
  MA.forEach((m, i) => merke(m.n, `{MA:${i}}`)); BS.forEach((b, i) => merke(b.n, `{BS:${i}}`))
  L(D.mitarbeiter).forEach((m) => { const i = m ? nr(m.id, m.name) : -1; if (i >= 0) merke(String(m.name || '').trim(), `{MA:${i}}`) }); merke(e.baustelle, `{BS:${bsI}}`)
  // le moteur écrit parfois l'identifiant d'une personne au lieu de son nom (« pourquoi » d'une option) : la même marque
  for (const q of L(welt.personal && welt.personal.ressourcen)) if (String(q.id).length > 5) { const i = ma(q.id); merke(String(q.id), i >= 0 ? `{MA:${i}}` : 'eine Person') }
  const GANZ = [...paare].sort((a, b) => b[0].length - a[0].length)
  const ohne = (t0) => { let t = String(t0); for (const [n, p] of GANZ) if (t.includes(n)) t = t.split(n).join(p); return t }
  const text = (v) => (typeof v === 'string' ? ohne(v) : Array.isArray(v) ? v.map(text) : v)

  /* ---------- les vraies choses de la ville ---------- */
  const wo = (k) => L(KENN[k]).map((q) => ({ haus: q[0], raum: q[1], obj: q[2] }))
  // la clé courte « bloc-jour » vaut pour la semaine en cours, mais bauen.mjs y range aussi des Schichten datées d'autres semaines : celles-là sont écartées
  const kurz = ID.split('|').slice(1).join('-'), mo = montagVon(tag), genau = wo(`schicht:${mo}:${kurz}`), DATIERT = /^schicht:(\d{4}-\d\d-\d\d):(\d+-\d+)$/
  const fremd = new Set(Object.keys(KENN).flatMap((k) => { const d = DATIERT.exec(k); return d && d[2] === kurz && d[1] !== mo ? wo(k).map((q) => q.haus + '|' + q.obj) : [] }))
  const schichtO = mo === montag ? wo('schicht:' + kurz).filter((q) => !fremd.has(q.haus + '|' + q.obj)) : genau
  const raeume = (h) => (/^bs\.\d+$/.test(h) ? H.achseBs.map((a, k) => ({ n: a[0], d: BS[+h.slice(3)].r[k] || [] })) : L((H.h[h] || {}).r).map((q) => ({ n: q.n, d: q.d || [] })))
  const inHaus = (h, f) => raeume(h).flatMap((q, i) => q.d.map((d, k) => ({ raum: i, k, obj: d })).filter((x) => OBJ[x.obj] && f(OBJ[x.obj], x)))
  const raumNr = (h, re) => Math.max(0, raeume(h).findIndex((q) => re.test(q.n)))
  const zuBs = (o) => L(o.l).includes('bs.' + bsI), tagDe = deTag(tag)
  const funkLager = inHaus('material', (o) => o.a === 'funk' && (zuBs(o) || ohne(o.n).includes(`{BS:${bsI}}`))), funkBau = inHaus('bs.' + bsI, (o) => o.a === 'funk')
  const mat = welt.material || {}, artikel = funkLager.length ? L(mat.artikel).find((a) => OBJ[funkLager[0].obj].n.startsWith(a.name)) : null
  const reserviert = Array.isArray(mat.reservierungen) ? mat.reservierungen.filter((q) => q.engagementId === ID).length : null
  const fzB = L((welt.fahrzeug || {}).belegt).find((q) => q.engagementId === ID), fzO = fzB ? wo('fahrzeug:' + fzB.ressourceId) : []
  const fzHaus = raeume('fuhrpark'), fzBereit = fzHaus.findIndex((q) => /^Bereit/.test(q.n)), fzAnfrage = fzHaus.findIndex((q) => /^Anfrage/.test(q.n))
  const lnBlatt = inHaus('berichte', (o) => o.a === 'blatt' && zuBs(o) && (String(o.u).includes(tagDe) || String(o.f).includes(tagDe)) && L(o.l).includes('ma.' + fall.aus))
  const FAHRT = /Fahrt am .*? km/, fahrten = OBJ.flatMap((o, i) => { const q = (o.a === 'brief' || o.a === 'beleg') && zuBs(o) ? L(o.q)[0] || '' : '', km = FAHRT.test(q) ? /, ([\d.,]+) km/.exec(q) : null; return km ? [{ obj: i, km: +km[1].replace('.', '').replace(',', '.') }] : [] })
  const regel = D.regel || null, tageInFolge = 1   // la personne qui remplace n'est proposée que pour ce jour
  const bett = M.kandidatPruefen({ entfernung: null, tageInFolge, regeln: regel }), betten = welt.betten || {}, STD = M.standard
  const jetztTeile = M.berlinTeile(minute), ab = abfahrtPruefen(M, { stand: D.stand, r, ereignisse: fall.ereignisse, id: ID, montag: mo, heute: fall.tagUm, aus: fall.erste[0].ressourceId })
  return {
    stand: `${deTag(jetztTeile.tag)}, ${jetztTeile.uhr} Uhr`,
    quelle: { heute: fall.tagUm, um: hm(um), jetzt: um, einsatz: ID, ereignis: 'ausfall', vertrag: r.vertrag, schreibt: r.schreibt, kopie: new Date(D.jetzt).toISOString(), gerechnetFuer: r.gerechnetFuer },
    schicht: { obj: schichtO.map((q) => q.obj), orte: schichtO.map((q) => [q.haus, q.raum]), bs: bsI, tag: tagDe, von: hm(e.segment.von), bis: hm(ende), posten: e.posten.map((p) => [p.funktion, p.anzahl]), personen: fall.alle.map((z) => ma(z.ressourceId)), wann: text(s.wann), minuten: s.minuten, vorher: s.vorher, danach: s.danach, grund: text(s.gruende.map((g) => g.text)),
      bedingungen: schichtO.length ? L(OBJ[schichtO[0].obj].b) : null },   // celles de CETTE Schicht : [nom, état, qui] ; null = pas lues
    aus: fall.aus, rolle: fall.erste[0].rolle,
    ereignis: text(r.ereignisse.map((x) => [x.titel, x.satz])),
    lage: { vor: lage(r.lage.vorher, text), nach: lage(r.lage.danach, text), mit: r.optionen[0] ? lage(r.optionen[0].lage, text) : null },
    summe: { minuten: r.summe.minuten, text: text(r.summe.text) },
    kette: r.kette.map((k) => ({ nr: k.nr, label: k.label, minuten: k.minuten, text: text(k.text) })),
    marken: r.marken.map((m) => ({ an: m.an, zustand: m.zustand, text: text(m.text) })),
    profile: r.profile.map((p) => ({ key: p.key, label: p.label, rolle: p.rolle, grund: text(p.grund), ziel: p.ziel })),
    bruecken: r.bedingungen.map((b) => ({ key: b.key, label: b.label, vorher: b.vorher, danach: b.danach })),
    nichtGelesen: text(r.nichtGelesen), suche: r.suche,
    optionen: r.optionen.map((o) => ({ rang: o.rang, titel: text(o.titel), satz: text(o.satz), gerettet: o.minutenGerettet, sicher: o.minutenSicher, ma: [...new Set(o.schritte.filter((q) => q.personId != null).map((q) => ma(q.personId)))], schritte: text(o.schritte.map((q) => q.text)), zuBestaetigen: text(o.schritte.flatMap((q) => q.zuBestaetigen || [])), handarbeit: text(o.handarbeit.map((h) => h.text)), warum: text(o.warum), effekte: text(o.effekte.map((x) => x.text)), aktionen: o.aktionen.length })),
    fahrzeug: fzO.length ? fzO[0].obj : null, fzBereit: fzBereit >= 0 ? fzHaus[fzBereit].d.length : null, fzGesamt: H.fz.length,
    funk: { lager: funkLager.map((q) => q.obj), lagerRaum: funkLager.length ? funkLager[0].raum : raumNr('material', /Lager/), baustelle: funkBau.map((q) => q.obj), bauRaum: funkBau.length ? funkBau[0].raum : null, imLager: artikel ? artikel.imLager : null, bestand: artikel ? artikel.bestand : null, reserviert },
    bett: { stand: bett.stand, kandidat: bett.kandidat, gruende: text(bett.gruende), tageReichen: bett.tageReichen, tageInFolge, regel: regel ? { km: regel.kandidatAbKm, min: regel.kandidatAbMinuten, verkn: regel.kandidatVerknuepfung, tage: regel.mindestTageInFolge, bestaetigtAm: deTag(regel.bestaetigtAm) } : null, standard: { km: STD.kandidatAbKm, min: STD.kandidatAbMinuten, tage: STD.mindestTageInFolge }, unterkuenfte: Array.isArray(betten.unterkuenfte) ? betten.unterkuenfte.length : null, quelle: (betten.quellen || {})['Unterkünfte'] || 'nicht gelesen', fahrten },
    ln: { blatt: lnBlatt.map((q) => q.obj), raum: lnBlatt.length ? lnBlatt[0].raum : raumNr('berichte', /Nachweis einholen/) },
    abfahrt: { ...ab, gruende: ab.gruende.map(([d, g]) => [d, text(g)]) },
    // sans temps de trajet lu, l'arrivée n'est jamais prouvée : la page ne la montre pas comme faite
    ankunft: { belegt: ab.offen, uhr: hm(um + SCHRITTE[SCHRITTE.length - 1][1]), spaetestens: hm(e.segment.von), grund: ab.offen ? null : 'Die Abfahrt ist gesperrt.' },
    uhr: [...SCHRITTE.map(([t, m]) => [t, hm(um + m)]), ...SCHLUSS.map(([t, m]) => [t, hm(ende + m)])],
    halte: [[12.7, 'einsatzleitung', raumNr('einsatzleitung', /^Besetzung/)], [28.5, 'unterkunft', raumNr('unterkunft', /^Bedarf/)], [33, 'material', funkLager.length ? funkLager[0].raum : raumNr('material', /Lager/)],
      [36.5, 'fuhrpark', fzO.length ? fzO[0].raum : fzBereit >= 0 && fzHaus[fzBereit].d.length ? fzBereit : Math.max(0, fzAnfrage)], [46, 'bs.' + bsI, raumNr('bs.' + bsI, /^Einsatz/)], [58.5, 'berichte', lnBlatt.length ? lnBlatt[0].raum : raumNr('berichte', /Nachweis einholen/)]],
  }
}

/** La dernière visite calculée : tant que rien de lu n'a changé et que son heure n'est pas passée, elle reste valable (la minute qui passe ne recalcule rien). */
let letzte = null
export const teil = {
  name: 'bew', braucht: ['D1', 'KENN', 'IQ', 'AS'], liefert: ['Z_bew'],
  tabellen: ['plan_wochen', 'schichten', 'schicht_zeilen', ...magasin(['state:unterkunft_entscheidung_regeln']), 'unterkunft_kv_eintraege', 'uhr'],
  schluessel: ['state:unterkunft_entscheidung_regeln'],   // tout le reste vient d'AS, D1 et IQ
  async rechne(K) {
    const [{ rechnen }, { weltLesen }, { berlinTeile }, { kandidatPruefen, ENTSCHEIDUNG_PARAMETER_STANDARD: standard }, { sGet }, { fakten }, { aktionenNachspielen }, { gesamtPruefen }] = await Promise.all([import('../../../planspiel1215/host/plan1222/simkern/index.js'), import('../../../planspiel1215/host/plan1222/simkern/lesen.js'), import('../../../v2/kern/zeit.js'), import('../../../unterkunft/entscheidung.js'), import('../../../../lib/storage.js'),
      import('../../../planspiel1215/host/plan1222/simkern/ereignisse.js'), import('../../../planspiel1215/host/plan1222/simkern/nachspielen.js'), import('../../../v2/szenario/gesamt.js')])
    const stand = K.AS.appStand(); if (!stand || !Array.isArray(stand.weeks)) throw new Error('Der Wochenplan ist nicht gelesen.')
    const regel = await sGet('state:unterkunft_entscheidung_regeln', null)
    const D = { stand, D1: K.D1, KENN: K.KENN, mitarbeiter: K.IQ.mitarbeiter, regel, jetzt: K.jetzt }, von = [stand, K.D1, K.KENN, K.IQ, K.heute, JSON.stringify(regel)]
    if (letzte && letzte.jetzt <= K.jetzt && K.jetzt <= letzte.bis && letzte.von.every((x, i) => x === von[i])) return { Z_bew: letzte.wert }
    await new Promise((r) => setTimeout(r, 0))   // le calcul du moteur est d'un seul bloc : l'écran respire avant
    const wert = bezugRechnen({ rechnen, weltLesen, berlinTeile, kandidatPruefen, standard, fakten, aktionenNachspielen, gesamtPruefen }, D)
    letzte = { von, wert, jetzt: K.jetzt, bis: wert.quelle ? wert.quelle.jetzt * 60000 : Infinity }
    return { Z_bew: wert }
  },
}
