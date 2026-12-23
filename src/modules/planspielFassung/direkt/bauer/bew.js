// PLANSPIEL-FASSUNG, DIRECT · Bauer « bew » → Z_bew : la visite de référence (script d'origine : bauer/bezug-bauen.mjs).
// Le moteur de l'app (simkern) calcule la PROCHAINE vraie Schicht comme si la personne du premier Posten n'était pas disponible. Rien n'est inventé :
//   . la Schicht est trouvée par une règle : la première qui commence dans au moins VORLAUF minutes, avec une personne, une Baustelle et un premier Posten connus de la ville ;
//   . l'heure de la visite suit la Schicht : VORLAUF minutes avant son début, puis les écarts de SCHRITTE, puis sa vraie fin ;
//   . personnes et Baustellen sont des indices de D1 ; dans les textes du moteur, leur nom devient {MA:i} ou {BS:i} (la page le remet à l'écran).
// Lecture seule. Le motif d'une absence n'est jamais lu ni montré.
import { magasin } from '../schluessel.js'
import { kernMerk } from '../kern/merk.js'
import { montagVon } from '../kontext.js'
import { sperreIn } from '../../../v2/ressourcen/sperreIn1223.js'
import { abwesenheitInKraft } from '../../../abwesenheit/regeln.js'

/** Minutes entre l'heure de la visite et le début de la Schicht. */
export const VORLAUF = 20
/** [seconde de la visite, minutes après l'heure de la visite] : avant, Ausfall, Suche, Vorschlag, Zusage angefragt, Zusage da, Kontrolle. */
const SCHRITTE = [[0, -1], [5, 0], [12, 1], [20, 3], [28, 4], [36, 8], [45, 12]]
/** [seconde, minutes après la fin de la Schicht] : travail fait, Nachweis arrivé. */
const SCHLUSS = [[54, 0], [60, 2]]
const WOCHEN = 3, VERSUCHE = 12
/** À pied, une hypothèse de la Probe seulement (la règle de l'app ne parle que de la voiture). */
const FUSS_KMH = 5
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

/** L'absence en vigueur de cette personne qui touche ces jours (mêmes sortes que le plan de l'app). */
const abwesend = (id, name, von, bis) => (a) => !!a && ['urlaub', 'krank', 'abwesend'].includes(a.typ) && abwesenheitInKraft(a) && (a.maId ? String(a.maId) === String(id) : klein(a.name) === klein(name)) && !!a.von && a.von <= bis && (a.bis || a.von) >= von
/**
 * Une absence déjà réelle : le moteur ne trouve rien à perdre quand la personne manque déjà, et la Schicht était sautée. On lui rend donc l'état d'avant (ces jours-là
 * ôtés de l'absence, les autres jours restent), puis on rejoue la même absence. Les autres personnes ne changent pas.
 */
export function ohneAbwesenheit(stand, id, name, von, bis) {
  const trifft = abwesend(id, name, von, bis)
  return { ...stand, antraege: L(stand.antraege).flatMap((a) => (!trifft(a) ? [a] : [...(a.von < von ? [{ ...a, bis: plusTage(von, -1) }] : []), ...((a.bis || a.von) > bis ? [{ ...a, von: plusTage(bis, 1) }] : [])])) }
}

/** Les domaines du verdict de l'app, en mots ; et les raisons qui disent « c'est bon » : elles n'expliquent pas une porte fermée. */
const DOMAENE = { personal: 'Team', fahrzeug: 'Fahrzeug', bett: 'Bett', material: 'Material', projekt: 'Projekt', inventar: 'Inventar', anfahrt: 'Fahrt' }
const GUT = new Set(['NUR_PERSONAL', 'FZ_ZUGETEILT', 'FAHRER_OK', 'BETT_NACHGEWIESEN', 'MAT_REICHT'])
/** Ces domaines restent écrits à côté comme point ouvert ; ils ne retiennent pas l'équipe (décision de C4, 23.12.2026) : ils comptent pour le Leistungsnachweis et la facture. */
const DANEBEN = new Set(['projekt'])
// 23.12. (ordre du Chef : ohne Sperre kein Blockieren) : l'app dit « nicht gesperrt » ; un rappel à côté, jamais un arrêt
const ERINNERUNG = new Set(['NACHWEIS_OFFEN', 'NACHWEIS_ABGELAUFEN_OFFEN', 'NACHWEIS_FEHLT_OFFEN'])
const UHR = /^([01]?\d|2[0-3]):[0-5]\d$/, txt = (x) => String(x == null ? '' : x).trim()

/**
 * Les trajets fixés pour ce jour et cette Baustelle : [{ fahrer, leute, minuten, uhr }]. Une Fahrgemeinschaft compte si elle est « Bestätigt », une Fahrt du plan parce qu'elle y est posée ;
 * toujours avec un conducteur et SON heure de départ (`abfahrtZeit` ; l'heure seulement recommandée n'est pas une confirmation). minuten : du départ au début de la Schicht, en instants.
 */
export function festeFahrten({ gemeinschaften, fahrten }, { tag, baustelle, beginn, berlinMinuten }) {
  const alle = [...L(gemeinschaften).filter((f) => f && f.status === 'Bestätigt').map((f) => ({ ...f, fahrerId: f.fahrer && f.fahrer.maId })), ...L(fahrten).filter(Boolean)]
  return alle.filter((f) => txt(f.datum).slice(0, 10) === tag && klein(f.baustelle) === klein(baustelle) && txt(f.fahrerId) && UHR.test(txt(f.abfahrtZeit))).map((f) => {
    const vorher = Number.isInteger(f.abfahrtTageVorher) && f.abfahrtTageVorher > 0 ? f.abfahrtTageVorher : 0
    return { fahrer: txt(f.fahrerId), leute: [txt(f.fahrerId), ...L(f.mitfahrer).map((m) => txt(m && m.maId))].filter(Boolean), uhr: txt(f.abfahrtZeit), minuten: beginn - berlinMinuten(plusTage(tag, -vorher), txt(f.abfahrtZeit)) }
  }).filter((f) => f.minuten > 0)
}
/**
 * Le trajet de ceux qui viennent en remplacement, dans l'ordre : le départ confirmé de leur Fahrgemeinschaft ; sinon la règle de l'app (fahrzeit.js) sur les km lus, Tankanfragen puis matrice ;
 * sinon null : « nicht gelesen ». minuten : la route seule, pour l'arrivée ; vorlauf : avec la marge de l'app, pour le départ recommandé (la marge n'est pas de la route). À plusieurs, le plus long compte ; un seul trajet inconnu, et le tout l'est. → { minuten, vorlauf, km, art, text } ou null.
 */
const fahrtenJe = (M, { personen, baustelle, aus, fest, km, kmMatrix }) => personen.map((p0) => {
    const p = txt(p0), f = L(fest).find((q) => q.leute.includes(p) && q.fahrer !== txt(aus))
    if (f) return { minuten: f.minuten, vorlauf: f.minuten, km: null, art: 'fahrgemeinschaft', text: `bestätigte Fahrgemeinschaft, Abfahrt ${f.uhr} Uhr` }
    for (const [liste, art] of [[km, 'anfrage'], [kmMatrix, 'matrix']]) { const z = L(liste).find((q) => txt(q[0]) === p && klein(q[1]) === klein(baustelle)); if (z && Number(z[2]) > 0) return { minuten: M.fahrMinuten(Number(z[2])), vorlauf: M.vorlaufMinuten(Number(z[2])), km: Number(z[2]), art, text: `geschätzt aus ${Number(z[2]).toLocaleString('de-DE')} km` } }
    return null
  })
export function fahrtLesen(M, x) {
  const je = fahrtenJe(M, x)
  return je.length && je.every(Boolean) ? je.reduce((a, b) => (b.minuten > a.minuten ? b : a)) : null
}

/**
 * Le lit de ceux qui viennent en remplacement : la règle de l'Unterkunft (`kandidatPruefen`, km ou minutes, réglages de la direction) sur le trajet lu. Les « jours de suite » de cette règle décident s'il
 * vaut la peine de louer ; ici la question est : après cette route, la personne dort-elle sur place ? Ils ne lèvent donc pas le besoin (même règle que la page). Attribué = prouvé par `bettenPruefen` pour la nuit de la Schicht.
 * → { noetig: true | false | null (trajet non lu), vergeben, gruende } ; à plusieurs, le cas le plus grave.
 */
export function bettPruefen(M, { fahrten, personen, betten, id, baustelle, tag, regel }) {
  const je = personen.map((personId, i) => {
    const f = fahrten[i], k = M.kandidatPruefen({ entfernung: M.entfernungLesen({ routeKm: f && f.km, routeMinuten: f && f.minuten }), tageInFolge: Infinity, regeln: regel || null })
    if (k.stand === 'pruefen') return { noetig: null, vergeben: false, gruende: k.gruende }
    if (!k.kandidat) return { noetig: false, vergeben: false, gruende: k.gruende }
    const v = betten ? M.bettenPruefen({ unterkuenfte: betten.unterkuenfte, quellen: betten.quellen || {}, bedarfe: [{ engagementId: id, baustelle, naechte: [tag], personen: [{ personId }] }] }).verdikte[0] : null
    return { noetig: true, vergeben: !!v && v.zustand === 'bereit', gelesen: !!v && !v.gruende.some((g) => g.code === 'BETT_NICHT_GELESEN'), gruende: k.gruende }
  }), rang = (b) => (b.noetig && !b.vergeben ? 3 : b.noetig == null ? 2 : b.noetig ? 1 : 0)
  return je.length ? je.reduce((a, b) => (rang(b) > rang(a) ? b : a)) : { noetig: null, vergeben: false, gruende: ['Entfernung und Dauer unbekannt'] }
}

/**
 * Le départ, après l'accord : une Zusage n'est pas une Abfahrt. Le premier Weg est posé dans une copie de la semaine, puis jugé par `gesamtPruefen`.
 * Ouvert seulement si les personnes, le véhicule, le lit, le matériel et le trajet sont bons. Le trajet est jugé ici : le verdict de l'app ne le regarde pas.
 * wege : { ab (minute du départ), beginn, ende, baustelle, tag, regel (Unterkunft), fest, km, kmMatrix, vorher: Set des personnes d'avant, luecken }.
 * → { offen, zustand, gruende: [[domaine, texte]], daneben: [[domaine, texte]], fahrt, bett } ; `offen: false` a toujours au moins une raison ; `daneben` ne ferme rien.
 */
export function abfahrtPruefen(M, { stand, r, ereignisse, id, montag, heute, aus, wege = {} }) {
  const o = r.optionen[0], gruende = [], daneben = [], betten = { gelesen: null }, in_ = (l, d, t) => { if (!l.some((q) => q[0] === d && q[1] === t)) l.push([d, t]) }, zu = (d, t) => in_(gruende, d, t)
  let zustand = null, neue = []
  if (!o) zu('Team', 'Kein Ersatz gefunden')
  else {
    const n = M.aktionenNachspielen(M.fakten(stand, ereignisse.map((e, i) => ({ id: `e${i + 1}`, ...e })), { sonntag: r.gerechnetFuer.bis }), o.aktionen, { heute }), W = M.weltLesen(n.stand, [montag])
    const v = W.gelesen ? M.gesamtPruefen(W.welt).jeEngagement.find((x) => x.engagementId === id) : null
    if (n.abgelehnt.length || !W.gelesen || L(W.welt.personal.zuteilungen).some((z) => z.engagementId === id && String(z.ressourceId) === String(aus))) zu('Team', 'Der Ersatz ist noch nicht im Wochenplan eingetragen')
    if (W.gelesen) neue = [...new Set(L(W.welt.personal.zuteilungen).filter((z) => z.engagementId === id && !(wege.vorher && wege.vorher.has(String(z.ressourceId)))).map((z) => String(z.ressourceId)))]
    if (W.gelesen) betten.gelesen = W.welt.betten || null
    if (!v) zu('Prüfung', 'nicht gelesen')
    else {
      zustand = v.zustand
      for (const [d, x] of Object.entries(v.domaene)) if (x && x.zustand !== 'bereit') { const g = x.gruende.filter((q) => !GUT.has(q.code)); for (const q of g.length ? g : [{ text: x.zustand === 'nicht_moeglich' ? 'nicht möglich' : 'noch zu bestätigen' }]) in_(DANEBEN.has(d) || ERINNERUNG.has(q.code) ? daneben : gruende, DOMAENE[d] || d, String(q.text).replace(/\.$/, '')) }
      for (const [k, d] of [['fahrzeug', 'Fahrzeug'], ['betten', 'Bett'], ['material', 'Material']]) if (!W.welt[k]) zu(d, 'nicht gelesen')
      if (zustand !== 'bereit' && !gruende.length && !daneben.length) zu('Prüfung', 'noch zu bestätigen')
    }
  }
  const fahrt = fahrtLesen(M, { ...wege, personen: neue, aus }); for (const t of L(wege.luecken)) in_(daneben, 'Fahrt', t)
  if (!fahrt) zu('Fahrt', 'Fahrzeit nicht gelesen')
  else if (wege.ab + fahrt.minuten >= wege.ende) zu('Fahrt', 'Die Fahrt dauert länger als die Schicht')
  else if (wege.ab + fahrt.minuten > wege.beginn) in_(daneben, 'Fahrt', `Ankunft voraussichtlich ${wege.ab + fahrt.minuten - wege.beginn} Minuten nach Schichtbeginn`)
  const bett = bettPruefen(M, { fahrten: fahrtenJe(M, { ...wege, personen: neue, aus }), personen: neue, betten: betten.gelesen, id, baustelle: wege.baustelle, tag: wege.tag, regel: wege.regel })
  if (neue.length && bett.noetig == null) zu('Bett', 'nicht geprüft: Entfernung nicht gelesen')
  else if (neue.length && bett.noetig && !bett.vergeben && betten.gelesen) zu('Bett', `${bett.gelesen ? 'nötig und nicht vergeben' : 'nötig, Unterkünfte nicht gelesen'}: ${bett.gruende.join(', ')}`)
  return { offen: !gruende.length, zustand, gruende, daneben, fahrt, bett }
}

const lage = (l, text) => ({ gefordert: l.minutenGefordert, gedeckt: l.minutenGedeckt, offen: l.minutenOffen, zuBestaetigen: l.minutenZuBestaetigen, schichten: l.schichten, schichtenOffen: l.schichtenOffen, text: text(l.stunden) })

/**
 * Les faits de CETTE Schicht (audit du 23.12., priorité 2) : ses conditions avant, après et avec le premier Weg ; les huit conditions sur la semaine ; véhicule, permis, trajet et lit des personnes ;
 * la cour ; et ce qu'une arrivée tardive coûte. Tout vient du juge de l'app ; ce que le moteur ne rend pas est null, jamais deviné.
 * `gerettet[n]` : les minutes sauvées si la personne arrive n minutes après le début. C'est la règle du moteur elle-même (nettoMinuten × places, simkern/index.js), pas une seconde.
 */
export function schichtTatsachen(M, { stand, fall, ma, wo, text, uhr, hofBereit }) {
  const { e, r, s, welt } = fall, ID = e.engagementId, SEG = e.segment, dauer = SEG.bis - SEG.von, F = welt.fahrzeug || {}, L2 = (l) => L(l).filter((b) => b && b.rolle !== 'ausfall')
  const quer = (a, b) => !!a && !!b && a.von < b.bis && a.bis > b.von, geplant = new Map()
  for (const z of L(welt.personal && welt.personal.zuteilungen)) { if (!geplant.has(z.engagementId)) geplant.set(z.engagementId, []); geplant.get(z.engagementId).push({ ressourceId: z.ressourceId, rolle: String(z.rolle || '') }) }
  const lies = (w) => (w ? M.schichtenLesen(w, { geplant }) : null), kurz = (x) => (x ? { zustand: x.zustand, offen: x.minutenOffen, minuten: x.minuten, bed: x.bed, gruende: text(x.gruende.map((g) => g.text)) } : null)
  const o1 = r.optionen[0], nach = lies(r._danach), mitW = o1 && o1._o && r._a ? M.fahrerSetzen(M.optionAnwenden(r._a, r._st, o1._o, { fuehrerschein: r._schein }), stand) : null, mit = lies(mitW), alleNach = nach ? [...nach.values()] : []
  const schichtBed = { vor: kurz(lies(welt).get(ID)), nach: nach ? kurz(nach.get(ID)) : { zustand: s.danach, offen: s.minutenOffen, minuten: s.minuten, bed: null, gruende: text(s.gruende.map((g) => g.text)) }, mit: mit ? kurz(mit.get(ID)) : null }
  const wocheBed = nach ? r.bedingungen.map((b) => {
    const n = { rot: 0, achtung: 0, gut: 0, ohne: 0 }; for (const x of alleNach) n[x.bed[b.key] || 'ohne']++
    const rote = alleNach.filter((x) => x.bed[b.key] === 'rot'), diese = nach.get(ID)
    return { key: b.key, ...n, schichten: alleNach.length, diese: (diese && diese.bed[b.key]) || null, roteAndere: rote.filter((x) => x.id !== ID).length, gruende: text([...new Set(rote.flatMap((x) => x.gruende.filter((g) => g.bedingung === b.key).map((g) => g.text)))]) }
  }) : null
  // un véhicule est rangé dans deux maisons ; celui du Fuhrpark est aussi sur la carte
  const fzObj = (id) => { const l = wo('fahrzeug:' + id), q = l.find((x) => x.haus === 'fuhrpark') || l[0]; return q ? q.obj : null }, schein = M.scheinVon(stand, SEG.bis)
  const person = (id) => ({ ma: ma(id), haelt: L2(F.belegt).filter((b) => String(b.personId) === String(id) && quer(b.segment, SEG)).map((b) => fzObj(b.ressourceId)).filter((x) => x != null), schein: schein(id) || null })
  const kandidaten = r.optionen.map((o) => {
    const erste = o.schritte.find((q) => q.personId != null); if (!erste) return null
    const w = o._o ? L(o._o.wahl).find((x) => x.engagementId === ID) : null, b = w ? L(w.besetzung).find((x) => x.neu) : null
    return { ...person(erste.personId), fahrt: b && b.fahrt ? { art: b.fahrt.art, minuten: b.fahrt.minuten == null ? null : b.fahrt.minuten, text: text(b.fahrt.text) } : null, bett: b && b.unterkunft ? { art: b.unterkunft.art, text: b.unterkunft.art === 'nicht_noetig' ? 'in der App ist kein Bettbedarf eingetragen' : text(b.unterkunft.text) } : null, zustand: w ? w.zustand : null }
  }).filter(Boolean)
  const flotte = L(F.fahrzeuge).map((f) => { const E = f.eigenschaften || {}; return { obj: fzObj(f.id), status: E.status || null, sperre: !!sperreIn(E, SEG), sitze: E.sitze == null ? null : E.sitze, belegt: L2(F.belegt).filter((b) => b.ressourceId === f.id && quer(b.segment, SEG)).length } })
  const status = {}; for (const f of flotte) status[f.status || 'ohne'] = (status[f.status || 'ohne'] || 0) + 1
  const hof = { gesamt: flotte.length, status, sperre: flotte.filter((f) => f.sperre).length, belegtInDerSchicht: flotte.filter((f) => f.belegt).length, bereit: hofBereit,
    frei: flotte.filter((f) => f.obj != null && f.status === 'verfuegbar' && !f.sperre && !f.belegt).map((f) => ({ obj: f.obj, sitze: f.sitze, bereit: hofBereit.includes(f.obj) })), schichtenMitFahrzeug: welt.engagements.filter((x) => x.fahrzeug).length, schichten: welt.engagements.length, dieseSchicht: !!e.fahrzeug, fahrgemeinschaften: 'nicht gelesen' }
  const plaetze = M.plaetzeVon(e), netto = M.nettoMinuten(SEG), rest = (n) => Math.max(0, s.minutenOffen - Math.min(s.minuten, (netto - M.nettoMinuten({ von: SEG.von + n, bis: SEG.bis })) * plaetze))
  const zuMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m }, von = zuMin(uhr(SEG.von))
  const antwort = SCHRITTE[5][1] - SCHRITTE[4][1], zusage = fall.um + SCHRITTE[5][1]
  return { schichtBed, wocheBed, kandidaten, kollegen: fall.alle.filter((z) => z !== fall.erste[0]).map((z) => person(z.ressourceId)), hof,
    zeit: { von, bis: von + dauer, dauer, minuten: s.minuten, plaetze, antwort, antwortA: uhr(zusage), antwortB: uhr(zusage + antwort), fussKmh: FUSS_KMH, gerettet: Array.from({ length: dauer + 1 }, (_, n) => (n < dauer ? rest(n) : 0)), geprueft: [] } }
}

/**
 * Le calcul, PUR. M : les outils de l'app { rechnen, weltLesen, berlinTeile, kandidatPruefen, entfernungLesen, bettenPruefen, standard, fakten, aktionenNachspielen, gesamtPruefen, berlinMinuten, fahrMinuten, vorlaufMinuten, fahrtRegel,
 *   schichtenLesen, nettoMinuten, plaetzeVon, scheinVon, fahrerSetzen, optionAnwenden } ;
 * D : { stand (appStand), D1, KENN, mitarbeiter (IQ), regel (Unterkunft, brute ou null), jetzt (ms), fahrt: { km, kmMatrix, gemeinschaften, fahrten, luecken } }.
 */
export function bezugRechnen(M, D) {
  const { D1: H, KENN } = D, MA = H.ma, BS = H.bs, OBJ = H.o, minute = Math.floor(D.jetzt / 60000), hm = (m) => M.berlinTeile(m).uhr
  const heute = M.berlinTeile(minute).tag, montag = montagVon(heute), nr = personenIndex(MA, D.mitarbeiter)
  const bsVon = new Map(); BS.forEach((b, i) => { if (!bsVon.has(klein(b.n))) bsVon.set(klein(b.n), i) })
  let fall = null, versucht = 0
  for (let w = 0; w < WOCHEN && !fall; w++) {
    const W = M.weltLesen(D.stand, [plusTage(montag, 7 * w)]); if (!W.gelesen) throw new Error(W.grund)
    for (const x of kommende(W.welt, minute + VORLAUF)) {
      const { e } = x, t0 = M.berlinTeile(e.segment.von).tag, t1 = M.berlinTeile(e.segment.bis - 1).tag, fehlt = (z) => L(D.stand.antraege).some(abwesend(z.ressourceId, W.namen.get(String(z.ressourceId)), t0, t1))
      const echt = x.alle.find(fehlt) || null, z0 = echt || x.erste[0], stand = echt ? ohneAbwesenheit(D.stand, z0.ressourceId, W.namen.get(String(z0.ressourceId)), t0, t1) : D.stand, bs = bsVon.get(klein(wieD1(e.baustelle))), name = (id) => W.namen.get(String(id)), aus = nr(z0.ressourceId, name(z0.ressourceId))
      if (bs == null || aus < 0 || versucht >= VERSUCHE) continue
      versucht++
      const um = e.segment.von - VORLAUF, tag = M.berlinTeile(e.segment.von).tag, tagUm = M.berlinTeile(um).tag
      const ereignisse = [{ art: 'ausfall', personId: z0.ressourceId, von: tag, bis: tag }], r = M.rechnen({ stand, heute: tagUm, jetzt: um, wege: null, gruppen: null, huellen: null, ln: null, katalog: null }, ereignisse, { anzahl: 3, roh: true })
      if (r.schreibt) throw new Error('Der Rechenkern will schreiben')
      const s = r.gelesen ? r.schichten.find((q) => q.schichtId === e.engagementId) : null
      if (s) { fall = { ...x, erste: [z0, ...x.erste.filter((z) => z !== z0)], stand, echt: !!echt, r, s, ereignisse, bs, aus, um, tag, tagUm, name, welt: echt ? M.weltLesen(stand, [plusTage(montag, 7 * w)]).welt : W.welt }; break }
    }
  }
  if (!fall) return { da: false, fahrtRegel: M.fahrtRegel, grund: versucht ? 'Der Rechenkern konnte keine der nächsten Schichten rechnen.' : 'In den gelesenen Wochen steht keine besetzte Schicht mehr bevor.' }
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
  const fzB = L((welt.fahrzeug || {}).belegt).find((q) => q.engagementId === ID), fzO = fzB ? ((l) => [...l.filter((q) => q.haus === 'fuhrpark'), ...l.filter((q) => q.haus !== 'fuhrpark')])(wo('fahrzeug:' + fzB.ressourceId)) : []
  const fzHaus = raeume('fuhrpark'), fzBereit = fzHaus.findIndex((q) => /^Bereit/.test(q.n)), fzAnfrage = fzHaus.findIndex((q) => /^Anfrage/.test(q.n))
  const lnBlatt = inHaus('berichte', (o) => o.a === 'blatt' && zuBs(o) && (String(o.u).includes(tagDe) || String(o.f).includes(tagDe)) && L(o.l).includes('ma.' + fall.aus))
  const FAHRT = /Fahrt am .*? km/, fahrten = OBJ.flatMap((o, i) => { const q = (o.a === 'brief' || o.a === 'beleg') && zuBs(o) ? L(o.q)[0] || '' : '', km = FAHRT.test(q) ? /, ([\d.,]+) km/.exec(q) : null; return km ? [{ obj: i, km: +km[1].replace('.', '').replace(',', '.') }] : [] })
  const regel = D.regel || null, tageInFolge = 1   // la personne qui remplace n'est proposée que pour ce jour
  const betten = welt.betten || {}, STD = M.standard
  const jetztTeile = M.berlinTeile(minute), LOS = um + SCHRITTE[5][1], F = D.fahrt || {}
  const ab = abfahrtPruefen(M, { stand: fall.stand, r, ereignisse: fall.ereignisse, id: ID, montag: mo, heute: fall.tagUm, aus: fall.erste[0].ressourceId, wege: { ab: LOS, beginn: e.segment.von, ende, baustelle: e.baustelle, tag, regel, km: F.km, kmMatrix: F.kmMatrix, luecken: F.luecken, vorher: new Set(fall.alle.map((z) => String(z.ressourceId))),
    fest: festeFahrten(F, { tag, baustelle: e.baustelle, beginn: e.segment.von, berlinMinuten: M.berlinMinuten }) } })
  const { bett, ...abfahrt } = ab, mindest = Number((regel && regel.mindestTageInFolge) || STD.mindestTageInFolge)
  const an = ab.offen ? LOS + ab.fahrt.minuten : null   // la page calcule la suite ; la table des heures garde la Kontrolle fixe
  const tat = schichtTatsachen(M, { stand: fall.stand, fall, ma, wo, text, uhr: hm, hofBereit: fzBereit >= 0 ? fzHaus[fzBereit].d : [] })
  return {
    stand: `${deTag(jetztTeile.tag)}, ${jetztTeile.uhr} Uhr`,
    quelle: { heute: fall.tagUm, um: hm(um), jetzt: um, einsatz: ID, ereignis: 'ausfall', vertrag: r.vertrag, schreibt: r.schreibt, kopie: new Date(D.jetzt).toISOString(), gerechnetFuer: r.gerechnetFuer },
    schicht: { obj: schichtO.map((q) => q.obj), orte: schichtO.map((q) => [q.haus, q.raum]), bs: bsI, tag: tagDe, von: hm(e.segment.von), bis: hm(ende), posten: e.posten.map((p) => [p.funktion, p.anzahl]), personen: fall.alle.map((z) => ma(z.ressourceId)), wann: text(s.wann), minuten: s.minuten, vorher: s.vorher, danach: s.danach, grund: text(s.gruende.map((g) => g.text)),
      bedingungen: schichtO.length ? L(OBJ[schichtO[0].obj].b) : null },   // celles de CETTE Schicht : [nom, état, qui] ; null = pas lues
    aus: fall.aus, rolle: fall.erste[0].rolle, ...(fall.echt ? { ausfallEcht: true } : {}),   // ausfallEcht : l'absence est déjà dans l'app, ce n'est pas une supposition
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
    bett: { stand: bett.noetig == null ? 'pruefen' : bett.noetig ? 'kandidat' : 'kein_kandidat', kandidat: bett.noetig === true, vergeben: bett.vergeben, gruende: text(bett.gruende), tageReichen: tageInFolge >= mindest, tageInFolge, regel: regel ? { km: regel.kandidatAbKm, min: regel.kandidatAbMinuten, verkn: regel.kandidatVerknuepfung, tage: regel.mindestTageInFolge, bestaetigtAm: deTag(regel.bestaetigtAm) } : null, standard: { km: STD.kandidatAbKm, min: STD.kandidatAbMinuten, tage: STD.mindestTageInFolge }, unterkuenfte: Array.isArray(betten.unterkuenfte) ? betten.unterkuenfte.length : null, quelle: (betten.quellen || {})['Unterkünfte'] || 'nicht gelesen', fahrten },
    ln: { blatt: lnBlatt.map((q) => q.obj), raum: lnBlatt.length ? lnBlatt[0].raum : raumNr('berichte', /Nachweis einholen/) },
    fahrtRegel: M.fahrtRegel,   // la règle de l'app { kmh, puffer } : la page n'en écrit pas une seconde
    abfahrt: { ...abfahrt, gruende: ab.gruende.map(([d, g]) => [d, text(g)]), daneben: ab.daneben.map(([d, g]) => [d, text(g)]), empfohlen: ab.fahrt ? hm(e.segment.von - ab.fahrt.vorlauf) : null },   // empfohlen : l'heure de départ que l'app aurait conseillée
    // l'arrivée est une estimation (départ + trajet), jamais prouvée : personne ne l'a confirmée
    ankunft: { belegt: false, stand: an != null ? 'geschätzt' : 'nicht gelesen', uhr: an != null ? hm(an) : null, spaetestens: hm(e.segment.von), nachBeginn: an != null ? Math.max(0, an - e.segment.von) : null, grund: ab.offen ? null : 'Die Abfahrt ist gesperrt.' },
    ...tat,
    uhr: [...SCHRITTE.map(([t, m]) => [t, hm(um + m)]), ...SCHLUSS.map(([t, m]) => [t, hm(ende + m)])],
    halte: [[12.7, 'einsatzleitung', raumNr('einsatzleitung', /^Besetzung/)], [28.5, 'unterkunft', raumNr('unterkunft', /^Bedarf/)], [33, 'material', funkLager.length ? funkLager[0].raum : raumNr('material', /Lager/)],
      [36.5, 'fuhrpark', fzO.length ? fzO[0].raum : fzBereit >= 0 && fzHaus[fzBereit].d.length ? fzBereit : Math.max(0, fzAnfrage)], [46, 'bs.' + bsI, raumNr('bs.' + bsI, /^Einsatz/)], [58.5, 'berichte', lnBlatt.length ? lnBlatt[0].raum : raumNr('berichte', /Nachweis einholen/)]],
  }
}

/** La dernière visite calculée : tant que rien de lu n'a changé et que son heure n'est pas passée, elle reste valable (la minute qui passe ne recalcule rien). */
let letzte = null
const SCHLUESSEL = ['state:unterkunft_entscheidung_regeln', 'state:fahrgemeinschaften', 'state:fahrgemeinschaft']
export const teil = {
  name: 'bew', braucht: ['D1', 'KENN', 'IQ', 'AS'], gern: ['KOSTENWELT'], liefert: ['Z_bew'],
  tabellen: ['plan_wochen', 'schichten', 'schicht_zeilen', ...magasin(SCHLUESSEL), 'unterkunft_kv_eintraege', 'fahrgemeinschaft_kv_eintraege', 'uhr'],
  schluessel: SCHLUESSEL,   // tout le reste vient d'AS, D1, IQ et KOSTENWELT
  kopieSelbst: ['state:fahrgemeinschaften', 'state:fahrgemeinschaft'],   // lies() le dit déjà : « nicht gelesen » dans les Lücken du trajet
  async rechne(K) {
    const [{ rechnen }, { weltGemerkt, scheinVon, fahrerSetzen }, { berlinTeile, berlinMinuten }, { kandidatPruefen, entfernungLesen, ENTSCHEIDUNG_PARAMETER_STANDARD: standard }, { sGet, sGetStand }, { fakten }, { aktionenNachspielen }, { gesamtPruefen }, { FAHRT_REGEL: fahrtRegel, fahrMinuten, vorlaufMinuten }, { schichtenLesen, nettoMinuten, plaetzeVon }, { optionAnwenden }, { bettenPruefen }] = await Promise.all([import('../../../planspiel1215/host/plan1222/simkern/index.js'), import('../../../planspiel1215/host/plan1222/simkern/lesen.js'), import('../../../v2/kern/zeit.js'), import('../../../unterkunft/entscheidung.js'), import('../../../../lib/storage.js'),
      import('../../../planspiel1215/host/plan1222/simkern/ereignisse.js'), import('../../../planspiel1215/host/plan1222/simkern/nachspielen.js'), import('../../../v2/szenario/gesamt.js'), import('../../../fahrgemeinschaft/fahrzeit.js'),
      import('../../../planspiel1215/host/plan1222/simkern/lage.js'), import('../../../planspiel1215/host/plan1222/optimum/weltStoerung.js'), import('../../../v2/ressourcen/betten.js')])
    const stand = K.AS.appStand(); if (!stand || !Array.isArray(stand.weeks)) throw new Error('Der Wochenplan ist nicht gelesen.')
    // une clé tombée n'est pas « aucun trajet » : elle est dite à côté
    const lies = (k, feld) => sGetStand(k, null).then((x) => (x.gefallen ? null : L(x.wert && x.wert[feld])), () => null), KW = K.werte.has('KOSTENWELT') ? K.werte.get('KOSTENWELT') : null
    const [regel, gemeinschaften, fahrten] = await Promise.all([sGet('state:unterkunft_entscheidung_regeln', null), lies('state:fahrgemeinschaften', 'fahrgemeinschaften'), lies('state:fahrgemeinschaft', 'fahrten')])
    const fahrt = { km: KW && KW.km, kmMatrix: KW && KW.kmMatrix, gemeinschaften, fahrten, luecken: [!gemeinschaften && 'Fahrgemeinschaften nicht gelesen', !fahrten && 'Fahrten nicht gelesen', !KW && 'Entfernungen nicht gelesen'].filter(Boolean) }
    const D = { stand, D1: K.D1, KENN: K.KENN, mitarbeiter: K.IQ.mitarbeiter, regel, jetzt: K.jetzt, fahrt }, von = [stand, K.D1, K.KENN, K.IQ, K.heute, JSON.stringify([regel, fahrt])]
    if (letzte && letzte.jetzt <= K.jetzt && K.jetzt <= letzte.bis && letzte.von.every((x, i) => x === von[i])) return { Z_bew: letzte.wert }
    await new Promise((r) => setTimeout(r, 0))   // le calcul du moteur est d'un seul bloc : l'écran respire avant
    const merk = await kernMerk(K), wert = bezugRechnen({ rechnen: (e, x, o) => rechnen(e, x, { ...o, merk }), weltLesen: (s, m) => weltGemerkt(s, m, merk), berlinTeile, kandidatPruefen, entfernungLesen, bettenPruefen, standard, fakten, aktionenNachspielen, gesamtPruefen, berlinMinuten, fahrMinuten, vorlaufMinuten, fahrtRegel, schichtenLesen, nettoMinuten, plaetzeVon, scheinVon, fahrerSetzen, optionAnwenden }, D)
    letzte = { von, wert, jetzt: K.jetzt, bis: wert.quelle ? wert.quelle.jetzt * 60000 : Infinity }
    return { Z_bew: wert }
  },
}
