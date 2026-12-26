// Moteurs 1 à 5 : Ziel, Geht, Folgen, Plan, Halt (script d'origine : ausfuhr/f/motoren.js). Rien n'est recalculé ici : les résultats des modules de l'app sont écrits dans la forme de la page.
import { kwVon } from '../kontext.js'
import { nachWoche, ortFinder, vorgangOrt } from '../motoren/vorgangOrt.js'
import { kriseLage, mandatLage } from '../motoren/motorLage.js'
import { ORT, de, kopfVon, liste, mehrzahl, namenVon, objekte, ohneEuro, ohneKosten, plus, rund, schichtenDerWoche, std, wannVon, wochenStand } from '../motoren/hilfen.js'

const BED = Object.freeze({ person: 'bed.person_regel', einweisung: 'bed.einweisung', fahrzeug: 'bed.fahrzeug', fahrt: 'bed.fahrt', unterkunft: 'bed.unterkunft', material: 'bed.material', kraftstoff: 'bed.kraftstoff', system: 'bed.system' })
const ZAHL = ['keine', 'eine', 'zwei', 'drei', 'vier', 'fünf', 'sechs']
const NG = 'Nicht gelesen.'
// une absence se dit sans motif
const neutral = (t) => String(t || '').replace(/meldet sich krank/g, 'fällt aus').replace(/^krank$/, 'Ausfall')

/** Le titre de la crise vient de ses événements, jamais d'un cas choisi à la main. */
export function kriseTitel(krise) {
  const e = krise && krise.ergebnis, l = liste(e && e.ereignisse)
  if (!l.length) return 'Heute keine zwei Störungen zugleich'
  const teile = l.map((x) => {
    if (['ausfall', 'krank', 'unfall'].includes(x.art)) { const s = liste(e.schichten).filter((q) => liste(q.verloren).length), orte = [...new Set(s.map((q) => q.baustelle))]; return s.length ? `${ZAHL[s.length] || s.length} ${s.length === 1 ? 'Schicht' : 'Schichten'} in ${orte.join(' und ')} ohne Person` : 'eine Person fällt aus' }
    if (x.art === 'tuev_ab') return `${String(x.satz).split(':')[0]} ohne TÜV`
    return String(x.satz).replace(/\.$/, '')
  })
  return `${l.length === 1 ? 'Eine Störung' : `${(ZAHL[l.length] || String(l.length)).replace(/^./, (c) => c.toUpperCase())} Störungen zugleich`}: ${teile.join(', ')}`
}
/** Le titre comme dans la ville : les véhicules différents comptent, et dans combien de Schichten ils changent (ausfuhr/f/x4.js). */
export function optionsTitel(o) {
  const f = liste(o.schritte).filter((x) => x.fahrzeugId), n = new Set(f.map((x) => x.fahrzeugId)).size, muster = /\d+ Fahrzeuge? (?:wechsel[nt]|würden? wechseln)(?: \(in \d+ Schichten\))?/
  return n && muster.test(o.titel) ? o.titel.replace(muster, mehrzahl(n, 'Fahrzeug würde wechseln', 'Fahrzeuge würden wechseln') + (f.length > n ? ` (in ${f.length} Schichten)` : '')) : o.titel
}
/** Les deux semaines suivantes : un plan est là ou non ; sans lecture des semaines, on le dit. `zahl` : lundi → nombre de Schichten de toute la semaine, ou null. */
export function weitereWochen({ montag, wochen, gefallen, index, zahl = {} }) {
  return [7, 14].map((n) => {
    const mo = plus(montag, n), stand = wochenStand({ montag: mo, wochen, gefallen, index }), z = zahl[mo], kopf = { kw: 'KW ' + kwVon(mo), von: de(mo), bis: de(plus(mo, 6)) }
    if (stand === 'ng') return { ...kopf, stand: 'Der Wochenplan dieser Woche ist nicht gelesen.' }
    return { ...kopf, stand: stand === 'fehlt' ? 'Für diese Woche gibt es noch keinen Wochenplan. Der Zwilling kann nichts prüfen.' : `Der Wochenplan ist da${z == null ? '' : z ? `: ${mehrzahl(z, 'Schicht', 'Schichten')}` : ', noch ohne Schicht'}. Geprüft wird hier die laufende Woche.` }
  })
}

/** Depuis quand : la première mesure du fait le plus ancien d'un Vorgang (l'id du fait porte l'objet du dossier). */
export function seitAus(FAKT) {
  const je = new Map()
  for (const f of liste(FAKT)) { const m = /^ereignis:[a-z0-9_]+:(.+)$/.exec(String((f && f.id) || '').toLowerCase()), t = m && String(f.gemeldet_am || f.erste_am || '').slice(0, 10); if (t && (!je.has(m[1]) || t < je.get(m[1]))) je.set(m[1], t) }
  return (v) => liste(v.teile).map((t) => je.get(t.replace(/^dossier:/, ''))).filter(Boolean).sort()[0] || null
}
/** Les Vorgänge avec leur lieu et leurs heures, la semaine en cours d'abord. Un registre qui tombe laisse « Ort nicht eingetragen », jamais une liste vide. */
async function vorgaengeMitOrt(K, { vg, ROH, APPSTAND, projekte, tagVon, berlinMinuten }) {
  if (!vg) return []
  const R = ROH || {}, A = APPSTAND || {}, schichten = R.schichten || {}, [{ aktuellerLeser }, { ablaufVorschau }] = await Promise.all([import('../../../v2/anschluss/sicht.js'), import('../../../../lib/vorschauAblauf.js')])
  let nachweise = null
  if (vg.some((v) => liste(v.teile).some((t) => t.startsWith('dossier:dokument:')) && !liste(v.schichten).length)) try {
    const r = ablaufVorschau({ weeks: A.weeks, sd: A.sd, maDokumente: A.maDokumente, dokumentTypen: A.dokumentTypen, qualis: Array.isArray(A.qualis) ? A.qualis : null, maFunktionen: A.maFunktionen, jetzt: new Date(K.jetzt) })
    const je = new Map(Object.entries(schichten).map(([id, s]) => [`${tagVon(s.von)}|${s.baustelle}`, id]))
    nachweise = liste(r && r.dossiers).map((d) => ({ id: d.id, person: (d.person && d.person.maId) || null, schichten: [...new Set(d.schichten.map((s) => je.get(`${s.tag}|${String(s.baustelle).trim()}`)).filter(Boolean))] }))
  } catch { nachweise = null }
  const personen = liste(A.sd && A.sd.mitarbeiter).map((m) => m && String(m.id || '')).filter(Boolean), da = new Set(personen)
  const L = aktuellerLeser(), finde = ortFinder({ schichten, leute: R.leute, projekte, personen, fahrzeuge: liste(A.fuhrpark && A.fuhrpark.fahrzeuge).map((f) => f && f.id).filter(Boolean), nachweise })
  const jetzt = Math.floor(K.jetzt / 60000), plan = !!(L && L.darf && L.darf.plan === true)
  return nachWoche(vg.map((v) => ({ v, ort: vorgangOrt(v, { finde, schichten, leute: R.leute, jetzt, tagVon, plan, istPerson: (p) => da.has(String(p)) || /^name:/.test(String(p)) }) })), { von: berlinMinuten(K.montag, '00:00'), bis: berlinMinuten(plus(K.montag, 7), '00:00') })
}

export const teil = {
  name: 'motoren',
  // un résultat amont qui manque n'éteint pas les cinq moteurs : sa partie dit « nicht gelesen »
  braucht: ['WERTE', 'MOTORENZ'], gern: ['Q', 'ST', 'BAU', 'ABL', 'ROH', 'VORG', 'FAELLE', 'VORSCHLAG', 'ZIEL', 'FRAG', 'KRISE', 'KRISEECHT', 'SCHWACH', 'ZIELERG', 'MACH', 'SZERG', 'EIN', 'MOTLES', 'APPSTAND', 'FAKT'],
  liefert: ['MOTTEIL'], tabellen: [],
  async rechne(K) {
    const [{ berlinTeile, tagVon, berlinMinuten }, { funktionName }, { punktName }, { lageVon }, { betraegeSicht }] = await Promise.all([import('../../../v2/kern/zeit.js'), import('../../../planspiel1215/host/plan1222/simkern/ereignisse.js'), import('../../../planspiel1215/host/plan1222/optimum/zwillingModell.js'), import('../../../planspiel1215/host/plan1222/simkern/lage.js'), import('../../../planspiel1215/host/wirtschaftGeld1222.js')])
    const [Q, ST, BAU, ABL, ROH, VORG, FAELLE, V0, ZIEL0, FRAG, KRISE0, KE, SW, ZIELERG, MACH, SZERG, EIN, MOTLES, APPSTAND, FAKT] = teil.gern.map((n) => (K.werte.has(n) ? K.werte.get(n) : null))
    const darf = betraegeSicht(K.profil).darf, ZIEL = darf ? ZIEL0 : ohneKosten(ZIEL0), KRISE = darf ? KRISE0 : ohneKosten(KRISE0)
    const V = V0 || {}, Z = ZIEL || {}, KR = KRISE || {}, SCHWACH = SW || {}, ng = (...l) => { const f = l.filter(([x]) => x == null).map(([, t]) => t + ': nicht gelesen'); return f.length ? { nichtGelesen: f } : {} }, mitNg = (l, ...x) => [...liste(l), ...liste(ng(...x).nichtGelesen)]
    const { maName, fzName, bauId, optVon } = namenVon({ BAU, ST, montag: K.montag }), wann = wannVon(berlinTeile), kopf = kopfVon(K)
    const LS = (Q && Q.leitstand) || {}, plaene = { wochen: LS.weeks, gefallen: LS.wochenGefallen, index: MOTLES && MOTLES.index }, woche = liste(V.woche).filter((x) => bauId(x.schichtId))

    // 1 · Vom Ziel her rechnen
    const ziele = liste(ZIELERG).map(({ ziel, u }) => {
      const per = new Map(), fz = new Map(), nimm = (m, k, neu) => { if (!m.has(k)) m.set(k, neu()); m.get(k).schichten++ }
      for (const x of liste((u.option || {}).wahl)) {
        for (const b of liste(x.besetzung)) if (b.neu) nimm(per, b.personId, () => ({ name: maName(b.personId), personId: b.personId, funktion: funktionName(b.funktion), schichten: 0, offen: b.gruende.map((g) => g.text) }))
        if (x.fahrzeug && x.fahrzeug.art === 'neu') nimm(fz, x.fahrzeug.fahrzeugId, () => ({ name: fzName(x.fahrzeug.fahrzeugId), fahrzeugId: x.fahrzeug.fahrzeugId, schichten: 0, offen: x.fahrzeug.text }))
      }
      return { id: ziel.id, titel: 'Ziel: ' + ziel.titel, erreichbar: u.erreichbar === 'mit_uns', wie: u.erreichbar, satz: u.satz, stunden: { ziel: std(u.minuten.ziel), offen: std(u.minuten.offen), mitUns: std(u.minuten.mitUns), mitVerstaerkung: std(u.minuten.mitZusatz) },
        braucht: { personen: [...per.values()], fahrzeuge: [...fz.values()], fehlt: liste(u.fehlt).map((f) => f.text || f.satz || JSON.stringify(f).slice(0, 160)) },
        schritte: u.schritte.map((s) => ({ objekt: bauId(s.engagementId), wo: `${s.baustelle}, ${wann(s.segment)}`, text: s.text, ort: ORT[s.rolle] || null, sicher: s.sicher, stunden: rund((s.segment.bis - s.segment.von) / 60) })),
        nicht: liste(u.nicht).map((n) => ({ objekt: bauId(n.engagementId), baustelle: n.baustelle, grund: n.gruende.map((g) => g.text).join(' ') })),
        uebernehmen: u.uebernehmen ? { titel: u.uebernehmen.titel, stunden: std(u.uebernehmen.minuten), aktionen: u.uebernehmen.aktionen.map((a) => a.art), handarbeit: u.uebernehmen.handarbeit.map((h) => ({ text: h.text, ort: ORT[h.profil] || null })) } : null, nichtGelesen: u.nichtGelesen || [] }
    })
    const ziel = kopf('ziel', { woche: { lage: mandatLage(liste(ZIELERG).find((x) => x.ziel && x.ziel.id === 'woche'), { wann, um: K.uhr }), mandat: liste(Z.mandat), varianten: liste(Z.varianten), satz: Z.satz || NG, hinweise: liste(Z.hinweise), nichtGelesen: mitNg(Z.nichtGelesen, [ZIEL, 'Wege zum Ziel'], [ZIELERG, 'Einzelne Ziele']) }, ziele })

    // 2 · Geht das überhaupt?
    const schichten = objekte(BAU, 'profil/einsatzleiter').filter((o) => o.art === 'schicht'), mach = MACH ? MACH.fuer(K.montag) : {}
    const baustellen = [...new Set(schichten.map((o) => o.name))].map((n) => {
      const s = schichten.filter((o) => o.name === n), m = MACH ? MACH.fuer(K.montag, n) : {}, v = woche.filter((x) => x.baustelle === n), bed = {}, zu = s.filter((o) => o.zustand === 'blockiert').length
      for (const [k, ziel1] of Object.entries(BED)) {
        const je = {}, tx = {}
        for (const o of s) { const b = liste(o.bedingungen).find((x) => x.id === k); if (!b) continue; je[b.zustand] = (je[b.zustand] || 0) + 1; if (b.zustand !== 'ok') (tx[b.text] ||= []).push(o.id) }
        bed[ziel1] = { je, fehlt: Object.entries(tx).sort((a, b) => b[1].length - a[1].length).slice(0, 4).map(([text, ids]) => ({ text, zahl: ids.length, objekte: ids.slice(0, 8) })) }
      }
      const offen = v.reduce((q, x) => q + (x.minutenOffen || 0), 0)
      return { name: n, schichten: s.length, stunden: v.length ? std(v.reduce((q, x) => q + x.minuten, 0)) : null, offen: v.length ? std(offen) : null, geht: !v.length ? 'nicht gerechnet' : offen ? 'geht so nicht ganz' : zu ? `geht noch nicht: ${mehrzahl(zu, 'Schicht ist', 'Schichten sind')} blockiert` : 'geht, wenn alles bestätigt wird', blockiert: zu,
        posten: liste((m.baustelle || {}).zeilen).map((z) => ({ wann: z.wann, funktion: z.funktion, benoetigt: z.benoetigt, offen: z.offen, status: z.status, text: z.text, frei: z.mobilisierbar, zuBestaetigen: z.zuBestaetigen })), bedingungen: bed }
    }).sort((a, b) => (b.offen || 0) - (a.offen || 0) || b.stunden - a.stunden)
    // la fenêtre du Rechenkern va plus loin que dimanche dès le vendredi : ici, seulement les Schichten de la semaine en cours
    const mehr = liste(V.woche).length > woche.length, da = wochenStand({ montag: K.montag, ...plaene }), ungelesen = !woche.length && da === 'ng'
    const L = ungelesen || !(V.lage && V.lage.danach) ? null : mehr ? lageVon(woche) : V.lage.danach
    const ende = mehr ? de(berlinTeile(Math.max(...V.woche.map((x) => x.segment.von))).tag) : null, ueber = V.ueberblick || V.grund || NG
    // une semaine sans aucune Schicht n'est pas « jede Stunde besetzt »
    const lageSatz = ungelesen && V0 ? V.grund || 'Der Wochenplan dieser Woche ist nicht gelesen.' : L && !L.schichten ? (da === 'fehlt' ? 'Für diese Woche gibt es noch keinen Wochenplan. Es gibt nichts zu prüfen.' : 'Für diese Woche steht noch keine Schicht im Plan. Es gibt nichts zu prüfen.')
      : ende ? `Gerechnet bis ${ende}: ${ueber.replace(/^Diese Woche ist jede Stunde besetzt/, 'Jede Stunde ist besetzt')}` : ueber
    const zahl = {}
    for (const n of [7, 14]) { const mo = plus(K.montag, n), l = await schichtenDerWoche(K, mo, { Q, EIN }); zahl[mo] = l ? l.length : null }
    const geht = kopf('geht', { kw: 'KW ' + K.kw, satz: lageSatz, schichten: L ? L.schichten : null, schichtenOffen: L ? L.schichtenOffen : null, stunden: L ? L.stunden : null, zuBestaetigen: L ? std(L.minutenZuBestaetigen) : null, sicher: L ? std(L.minutenGedeckt - L.minutenZuBestaetigen) : null, posten: mach.kurz, baustellen,
      bedingungen: liste(V.bedingungen).map((b) => ({ id: 'bed.' + b.key, name: b.label, ort: ORT[b.profil] || null, zustand: b.danach == null ? (b.hinweis ? 'nichts eingetragen' : 'nicht gelesen') : { gut: 'in Ordnung', achtung: 'zu prüfen', rot: 'nicht erfüllt' }[b.danach], faelle: b.faelle, hinweis: b.hinweis || null })), nichtGelesen: mitNg(V.nichtGelesen, [V0 && !ungelesen ? 1 : null, 'Wochenplan'], [MACH, 'Freie Personen je Posten'], [BAU, 'Baustellen']),
      weitere: weitereWochen({ montag: K.montag, ...plaene, zahl }) })

    // 3 · Was folgt daraus? (sans les droits ou sans lecture : null, jamais zéro)
    const punkte = liste(ABL && ABL.punkte), vg = VORG ? liste(VORG.vorgaenge) : null, jeName = {}, jeArt = {}
    for (const p of punkte) jeName[p.name] = (jeName[p.name] || 0) + 1
    for (const v of vg || []) for (const u of v.ursachen) jeArt[u.titel] = (jeArt[u.titel] || 0) + 1
    const vgOrt = await vorgaengeMitOrt(K, { vg, ROH, APPSTAND, projekte: LS.projekte, tagVon, berlinMinuten }), seitVon = seitAus(FAKT)
    const folgen = kopf('folgen', { ereignisse: ROH ? ROH.dossiers.length : null, vorgaenge: vg ? vg.length : null, jeArt,
      liste: vgOrt.slice(0, 200).map(({ v, ort: o }) => ({ id: v.id, titel: v.titel, wo: o.wo, ort: v.ort, stunden: std(o.minuten), ab: o.ab ? wann(o.ab) : null, ohne: o.grund, seit: de(seitVon(v)), person: o.person ? maName(o.person) : null, team: o.team, schichten: o.ids.map((id) => bauId(id) || id), weitereSchichten: v.folge, frist: v.fristText, profile: v.profile.map((p) => ({ ort: ORT[p.id] || null, name: p.name, rolle: p.rolle })), pruefen: v.pruefen, fertigWenn: v.abschluss })),
      laufend: Object.entries(jeName).map(([name, zahl]) => ({ name, zahl })), wartetBeiSchritt: punkte.map((p) => ({ name: p.name, schritt: p.schritt.position, von: p.schritt.von, titel: p.schritt.titel, ort: ORT[liste(p.schritt.profile)[0]] || null, frist: de(p.frist && p.frist.tag), text: p.frist && p.frist.text, wo: p.wo || null, stunden: p.stunden ? rund(p.stunden.wert) : null, ohne: p.stunden && p.stunden.wert == null ? p.stunden.grund || null : null, seit: de(p.seit) })),
      faelle: liste(FAELLE).filter((f) => f.folgen && f.folgen.length > 1).map((f) => ({ id: f.id, titel: f.titel, orte: [...new Set(f.folgen.map((x) => x.ort).filter(Boolean))], stunden: f.stunden })), verbindungen: ABL ? liste(ABL.links).length : null, ...ng([vg, 'Folgen der Ereignisse'], [ABL, 'Laufende Abläufe'], [FAELLE, 'Offene Fälle']) })

    // 4 · Der beste Plan
    const ruhig = K.werte.has('KRISEECHT') && !!L   // gelesen, und keine Störung zum Durchspielen
    const krLage = kriseLage(KE, { titel: kriseTitel(KE), um: K.uhr, titelVon: optionsTitel })
    const plan = kopf('plan', { satz: lageSatz, suche: V.suche || { vollstaendig: false, knoten: null }, optionen: liste(V.optionen).map((o) => ({ ...optVon(o), schritte: o.schritte.map((s) => ({ text: s.text, objekt: bauId(s.schichtId), person: s.personId ? maName(s.personId) : null, fahrzeug: s.fahrzeugId ? fzName(s.fahrzeugId) : null, zuBestaetigen: s.zuBestaetigen })), handarbeit: o.handarbeit.map((h) => ({ text: h.text, ort: ORT[h.profil] || null })) })),
      krise: { titel: KE || ruhig ? kriseTitel(KE) : 'Störungen: nicht gelesen', satz: KE ? KE.satz : ruhig ? 'Es gibt nichts durchzuspielen.' : NG, ohneHandeln: KE ? KE.ohneHandeln : null, fristen: liste(KE && KE.fristen).map((f) => ({ objekt: bauId(f.schichtId), baustelle: f.baustelle, wann: f.wann, rest: f.restText, stunden: std(f.minutenOffen), gruende: f.gruende, ort: ORT[f.profil] || null })), plaene: liste(KE && KE.plaene).map((p) => ({ id: p.key, titel: p.titel, fehlt: p.fehlt, grund: p.grund || null, option: p.option ? optVon(p.option) : null })), empfohlen: KE ? KE.empfohlen : null, lage: krLage },
      engsteNacht: { ausgang: KR.ausgang || { text: NG, datum: null }, verstehen: KR.verstehen, engpass: KR.goulot, stoerung: KR.stoerung, plaene: KR.plaene, satz: KR.satz || NG, nichtGelesen: KR.nichtGelesen }, ...ng([V0, 'Bester Plan'], [KRISE, 'Engste Nacht']) })

    // 5 · Was hält die Woche aus?
    const szenarien = Object.entries(SZERG || {}).map(([id, x]) => ({ id, titel: x.r.titel, gelesen: x.r.gelesen, grund: x.r.grund, gespielt: x.r.schritte.length > 0, schritte: x.r.schritte.map((s) => { const e = s.ergebnis, o = e && e.optionen && e.optionen[0]; return { t: neutral(s.t), satz: neutral(s.satz), verloren: e && e.summe ? std(e.summe.minuten) : null, offen: e && e.lage ? std(e.lage.danach.minutenOffen) : null, orte: liste(e && e.profile).map((p) => ORT[p.key]).filter(Boolean), bester: o ? { titel: optionsTitel(o), satz: o.satz } : null, ohne: e && e.ohneOption ? e.ohneOption.text : null } }) }))
    const w = SCHWACH.wert
    const halt = kopf('halt', { satz: w ? w.satz : SCHWACH.grund || NG, geprueft: w ? w.geprueft : null, vollstaendig: w ? w.vollstaendig : false, nichtGelesen: mitNg(w && w.nichtGelesen, [w, 'Schwachstellen der Woche'], [SZERG || (K.spaet && K.spaet.has('SZERG')) || null, 'Szenarien'], [FRAG, 'Einzelpunkte']),
      punkte: liste(w && w.punkte).map((p) => ({ art: p.art, name: punktName(p, SCHWACH.welt, maName), id: p.id, einzelpunkt: p.einzelpunkt, knapp: p.knapp, verloren: std(p.minutenVerloren), betroffen: std(p.minutenBetroffen), baustellen: p.baustellen, objekte: p.engagementIds.map(bauId), funktionen: liste(p.funktionen).map(funktionName), text: p.text })),
      baustellen: liste(w && w.baustellen).map((b) => ({ name: b.baustelle, punkte: b.punkte, stunden: std(b.minuten) })), einzelpunkte: { satz: FRAG ? FRAG.text : NG, geprueft: FRAG ? FRAG.geprueft : null, zeilen: liste(FRAG && FRAG.zeilen) }, szenarien })
    const aus = { ziel, geht, folgen, plan, halt }
    return { MOTTEIL: darf ? aus : ohneEuro(aus) }
  },
}
