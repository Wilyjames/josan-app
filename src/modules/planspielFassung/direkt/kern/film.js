// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT · Z_kern.film — CE QUE L'APP A CONSTATÉ OU CONVENU, POUR LE FILM (ZEITFILM-1225, JUMEAU-2, 25.12.2026). PUR : rien n'est lu ici.
//   · fahrten : les Fahrgemeinschaften confirmées et les Fahrten inscrites à la main, avec leur heure de départ ;
//   · ist     : les heures réelles VALIDÉES (« ok », avec début et fin), jamais une heure seulement annoncée.
//   · meldungen : ce que chacun a signalé pour SA Schicht (unterwegs, vor Ort, Feierabend) ou que le bureau a constaté (anwesend) ; null : pas lisible pour ce compte, et la page le dit au lieu de « nicht gemeldet ».
//   · vorgaenge : Leistungsnachweise, messages, tâches, ordres du Zwilling, chacun avec ses étapes et l'heure que l'app a gardée. Jamais le texte d'un message.
//  RIEN D'INVENTÉ (Chef, 25.12.) : chaque ligne porte `quelle: { art, id, zeit }`, la donnée de l'app qui la fonde (zeit en minutes, null si l'app ne l'a pas gardée).
//  La page (seite/film-pisten.js) en fait les pistes. Ce que le compte n'a pas le droit de lire arrive null : `nichtGelesen` le dit, rien n'est inventé.
// ============================================================
const L = (x) => (Array.isArray(x) ? x : []), txt = (x) => String(x ?? '').trim(), klein = (x) => txt(x).replace(/\s+/g, ' ').toLowerCase(), UHR = /^([01]?\d|2[0-3]):([0-5]\d)$/
const uhr = (x) => { const m = UHR.exec(txt(x).slice(0, 5)); return m ? m[1].padStart(2, '0') + ':' + m[2] : '' }

/**
 * @param q { fgs, hand, ist (null : pas lu), weeks }
 * @param o { person(id, name) → N | -1, ort(name) → N | -1, fahrzeug(id) → place dans le Fuhrpark | -1, minuten(tag, 'HH:MM'), plusTage, tage: [von, bis], einsaetze(week) → [{ e, datum }], gehoert(zelle, e) }
 */
export function filmFakten(q, o) {
  const nichtGelesen = [], drin = (t) => t >= o.tage[0] && t <= o.tage[1], fahrten = [], da = new Set(), zeit = (x) => { const m = o.minutenVon ? o.minutenVon(x) : null; return Number.isFinite(m) ? m : null }
  const fahrt = (art, f, fahrer, mit) => {
    const tag = txt(f.datum).slice(0, 10), b = o.ort(txt(f.baustelle) || txt(f.zielOrt)); if (!/^\d{4}-\d\d-\d\d$/.test(tag) || !drin(tag) || b < 0 || fahrer < 0) return
    const k = `${tag}|${b}|${fahrer}`; if (da.has(k)) return; da.add(k)
    const ab = uhr(f.abfahrtZeit), beginn = uhr(f.uhrzeit), vorher = +f.abfahrtTageVorher > 0 ? +f.abfahrtTageVorher : 0
    fahrten.push({ tag, b, fahrer, mit: [...new Set(mit)].filter((n) => n >= 0 && n !== fahrer).sort((x, y) => x - y), ab: ab ? o.minuten(vorher ? o.plusTage(tag, -vorher) : tag, ab) : null, beginn: beginn ? o.minuten(tag, beginn) : null, fzi: f.fahrzeugId ? o.fahrzeug(String(f.fahrzeugId)) : -1, ...(f.durchgefuehrt === true ? { durch: 1 } : {}), quelle: { art, id: txt(f.id) || k, zeit: zeit(f.ts ?? f.updatedAt ?? f.createdAt) } })
  }
  const pers = (p) => (p ? o.person(p.maId || p.id || null, p.name) : -1)
  if (!Array.isArray(q.fgs)) nichtGelesen.push('Fahrgemeinschaften')
  for (const f of L(q.fgs)) if (f && !f.deletedAt && (f.status === 'Bestätigt' || (f.status === 'Beendet' && f.durchgefuehrt === true)) && !(f.fahrer && f.fahrer.weg)) fahrt('Fahrgemeinschaft', f, pers(f.fahrer), L(f.mitfahrer).filter((m) => m && !m.weg).map(pers))
  if (!Array.isArray(q.hand)) nichtGelesen.push('Fahrten')
  for (const f of L(q.hand)) if (f && !f.deletedAt) fahrt('Fahrt', f, o.person(f.fahrerId, f.fahrerName), L(f.mitfahrer).map(pers))
  const ist = []
  if (!q.ist || typeof q.ist !== 'object') nichtGelesen.push('Ist-Zeiten')
  else for (const w of L(q.weeks)) for (const { e, datum } of o.einsaetze(w)) {
    const z = q.ist[e.id]; if (!z || !drin(datum)) continue
    const v = uhr(z.von), a = uhr(z.bis), plan = uhr(e.von); if (String(z.st ?? z.abgleich ?? '') !== 'ok' || !v || !a || !o.gehoert(z, e)) continue
    const p = o.person(e.maId, e.name), b = o.ort(e.baustelle); if (p < 0 || b < 0) continue
    // 23:50 pour une Schicht prévue à 00:00 : la veille. Le jour vécu est celui dont le début est le plus près du plan.
    const soll = plan ? o.minuten(datum, plan) : null, tag = soll == null ? datum : [0, -1, 1].map((n) => o.plusTage(datum, n)).sort((x, y) => Math.abs(o.minuten(x, v) - soll) - Math.abs(o.minuten(y, v) - soll))[0]
    const von = o.minuten(tag, v), bis = o.minuten(a <= v ? o.plusTage(tag, 1) : tag, a); if (Number.isFinite(von) && bis > von) ist.push({ p, b, von, bis, quelle: { art: 'Ist-Zeit', id: String(e.id), zeit: zeit(z.ts ?? z.am) } })
  }
  const nach = (a, b) => (a.tag || '').localeCompare(b.tag || '') || a.b - b.b || a.fahrer - b.fahrer
  return { fahrten: fahrten.sort(nach), ist: ist.sort((a, b) => a.von - b.von || a.p - b.p), nichtGelesen }
}

/**
 * Ce qui a été signalé pour chaque Schicht : [{ p, b, id: '<Woche>|<Kasten>|<Tag>', ab, da, ende, anwesend?, quelle }] ; ab = parti, da = sur place, ende = fini, en minutes ou null.
 * @param q { status (ma_status_lesen, null : pas lisible), checkins (state:sonstige_antraege), anwesen (state:anwesen) } ; l'un des deux derniers pas lu → null : « personne n'a signalé » ne se dirait plus sans mentir
 * @param o { platz(woche, kasten, tag, maId, name) → { p, b, von } | null, minutenVon }
 */
export function filmMeldungen(q, o) {
  if (!Array.isArray(q.checkins) || !q.anwesen || typeof q.anwesen !== 'object') return null
  const je = new Map(), zeit = (x) => { const m = o.minutenVon(x); return Number.isFinite(m) ? m : null }
  const dazu = (art, qid, woche, kasten, tag, maId, name, x) => {
    const w = o.platz(woche, +kasten, +tag, maId, name); if (!w || w.p < 0 || w.b < 0) return; const id = `${woche}|${+kasten}|${+tag}`, k = id + '|' + w.p, v = je.get(k)
    if (!v) { je.set(k, { p: w.p, b: w.b, id, ab: x.ab ?? null, da: x.da ?? null, ende: x.ende ?? null, ...(x.anwesend ? { anwesend: 1 } : {}), quelle: { art, id: qid, zeit: x.da ?? x.ab ?? x.ende ?? x.am ?? null } }); return }
    for (const f of ['ab', 'da', 'ende']) if (v[f] == null && x[f] != null) v[f] = x[f]; if (x.anwesend) v.anwesend = 1   // la première source garde ses heures : le téléphone d'abord, puis les autres complètent
  }
  const teil = (ref) => { const [w, b, d, ...ma] = txt(ref).split(':'); return ma.length && /^\d+$/.test(b) && /^\d+$/.test(d) ? [w, b, d, ma.join(':')] : null }
  for (const r of L(q.status)) { const x = teil(r && r.ref); if (x) dazu('Vor-Ort-Meldung', txt(r.ref), x[0], x[1], x[2], txt(r.mitarbeiterId) || x[3], '', { ab: zeit(r.unterwegsAm), da: zeit(r.vorOrtAm), ende: zeit(r.feierabendAm) }) }
  for (const c of q.checkins) { const x = teil(c && c.zuweisungRef); if (x) dazu('Check-in', txt(c.id) || txt(c.zuweisungRef), x[0], x[1], x[2], x[3], '', { da: zeit(c.am ?? c.ts), anwesend: 1 }) }
  for (const [k, z] of Object.entries(q.anwesen)) {
    const m = /^(.+)_(\d+)_(\d+)_\d+$/.exec(k), st = z && z.st, ts = z && zeit(z.ts); if (!m || !['unterwegs', 'vorort', 'feierabend', 'anwesend'].includes(st)) continue
    dazu('Anwesenheit', k, m[1], m[2], m[3], z.maId, z.name, st === 'unterwegs' ? { ab: ts } : st === 'vorort' ? { da: ts, anwesend: 1 } : st === 'feierabend' ? { da: zeit(z.vorOrtAm), ende: ts, anwesend: 1 } : { anwesend: 1, am: ts })
  }
  return [...je.values()].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : a.p - b.p))
}

const kurz = (x) => { const t = txt(x).replace(/\s+/g, ' '); return t.length > 80 ? t.slice(0, 79) + '…' : t }, HAUS = /^[a-z]{3,20}$/
const AUFGABE = { offen: ['offen', 'offen'], zugewiesen: ['offen', 'offen'], unzureichend: ['offen', 'zurückgegeben'], in_arbeit: ['laeuft', 'in Arbeit'], blockiert: ['wartet', 'geht gerade nicht weiter'], erledigt: ['erledigt', 'erledigt'], geprueft: ['erledigt', 'geprüft'], storniert: ['weg', 'abgesagt'], verworfen: ['weg', 'abgesagt'] }
const LN_WORT = { eingereicht: 'eingereicht, wird geprüft', angenommen: 'angenommen', abgelehnt: 'abgelehnt' }
const ORDER = { ausgefuehrt: ['erledigt', 'ausgeführt'], fehler: ['fehler', 'nicht gelungen'], abgelehnt: ['weg', 'abgelehnt'], einspruch: ['weg', 'gestoppt'], verworfen: ['weg', 'nicht mehr nötig'], rueckgaengig: ['weg', 'zurückgenommen'] }
/**
 * Ce qui n'a pas de corps mais avance : [{ id, art: 'ln'|'nachricht'|'aufgabe'|'auftrag', name, schritte: [{ ab, zustand, ort | weg, text }] }]. `ab` en minutes ; une étape sans heure n'est pas inventée : elle manque.
 * @param q { msgs, todos, auftraege } ; null : pas lu
 * @param o { person(id, name), minutenVon(ts) → minutes | null, von, bis (fenêtre), jetzt, schichten: [{ key, b, bis, n, st: 'fehlt'|'eingereicht'|'angenommen'|'abgelehnt', ts, pr }] ou null : pas lu, haus(ablauf) → drole | '', hausDer(rolle) → drole | '', nameVon(ablauf, schritt) }
 */
export function filmVorgaenge(q, o) {
  const aus = [], nichtGelesen = [], zeit = (x) => { const m = o.minutenVon(x); return Number.isFinite(m) ? m : null }
  const dazu = (id, art, name, l, quelle) => {
    const s = l.filter((x) => x && x.ab != null && x.ab <= o.jetzt).sort((a, b) => a.ab - b.ab).filter((x, i, a) => !i || x.ab > a[i - 1].ab || x.zustand !== a[i - 1].zustand); if (!s.length || s[0].ab >= o.bis) return
    const letzte = s[s.length - 1]; if (letzte.ab < o.von && ['erledigt', 'weg', 'angenommen', 'gelesen'].includes(letzte.zustand)) return   // fini avant la fenêtre : rien à montrer
    aus.push({ id, art, name, quelle, schritte: s })
  }
  // Leistungsnachweise : une piste par Schicht finie ; o.schichten porte déjà l'état selon les règles de l'app (jour, période, box, croix du plan)
  if (!Array.isArray(o.schichten)) nichtGelesen.push('Leistungsnachweise')
  else for (const z of o.schichten) {
    if (z.b < 0 || !(z.bis <= o.jetzt)) continue; const da = LN_WORT[z.st] ? z.st : '', ort = 'bs.' + z.b, ts = zeit(z.ts), am = zeit(z.pr), kam = ts != null && ts >= z.bis ? ts : null, frueh = ts != null && ts < z.bis
    const l = [{ ab: z.bis, zustand: 'fehlt', ort, text: 'noch kein Leistungsnachweis abgelegt' }], hier = (ab, zustand, text) => l.push({ ab, zustand, ort: 'prof.lnb', text })
    if (da) {
      if (kam != null) { l.push({ ab: kam, zustand: 'unterwegs', weg: { von: ort, nach: 'prof.lnb' }, text: 'wird eingereicht' }); hier(kam + 1, 'eingereicht', LN_WORT.eingereicht) } else if (frueh) l[0] = { ab: z.bis, zustand: 'eingereicht', ort: 'prof.lnb', text: LN_WORT.eingereicht }
      if (da !== 'eingereicht' && am != null) hier(Math.max(am, (kam == null ? z.bis : kam + 1) + 0.01), da, LN_WORT[da])
      if ((da === 'eingereicht' && ts == null) || (da !== 'eingereicht' && am == null)) l.splice(kam == null ? 0 : l.length, kam == null ? l.length : 0, { ab: kam == null ? z.bis : kam + 1.01, zustand: 'unbekannt', ort: 'prof.lnb', text: `${LN_WORT[da]}, die Uhrzeit fehlt` })
    }
    dazu('ln:' + z.key, 'ln', kurz('Leistungsnachweis ' + z.n), l, { art: 'Leistungsnachweis', id: z.key })
  }
  // messages entre une personne et le bureau : qui, quand, lu ou non ; jamais le texte
  if (!Array.isArray(q.msgs)) nichtGelesen.push('Nachrichten')
  else for (const m of q.msgs) {
    const ab = m && m.id != null ? zeit(m.ts) : null, p = m ? o.person(m.maId, m.name) : -1; if (ab == null || p < 0 || ab < o.von || ab >= o.bis) continue
    const vomMa = m.from === 'ma', von = vomMa ? 'ma.' + p : 'prof.einsatzleiter', nach = vomMa ? 'prof.einsatzleiter' : 'ma.' + p, gelesen = vomMa ? !!m.rd : !!m.rm
    dazu('nachricht:' + m.id, 'nachricht', vomMa ? 'Nachricht an das Büro' : 'Nachricht vom Büro', [{ ab, zustand: 'unterwegs', weg: { von, nach }, text: 'wird gesendet' }, { ab: ab + 1, zustand: gelesen ? 'gelesen' : 'ungelesen', ort: nach, text: gelesen ? 'gelesen, wann genau ist nicht festgehalten' : 'noch nicht gelesen' }], { art: 'Nachricht', id: String(m.id) })
  }
  if (!Array.isArray(q.todos)) nichtGelesen.push('Aufgaben')
  else for (const t of q.todos) {
    if (!t || !t.id || t.deletedAt) continue; const h = o.hausDer(t.besitzerRolle); if (!HAUS.test(h)) continue; const ort = 'prof.' + h, st = (x, ab) => { const w = AUFGABE[txt(x)] || AUFGABE.offen; return { ab, zustand: w[0], ort, text: w[1] } }
    const l = [st(L(t.statusVerlauf).length ? t.statusVerlauf[0].von : 'offen', zeit(t.createdAt))]; for (const v of L(t.statusVerlauf)) if (v) l.push(st(v.nach, zeit(v.ts)))
    const soll = (AUFGABE[txt(t.status)] || AUFGABE.offen)[0], letzte = l.filter((x) => x.ab != null).pop(); if (letzte && letzte.zustand !== soll) l.push(st(t.status, zeit(t.geprueftAm || t.erledigtAm || t.blockiertAm || t.updatedAt)))
    dazu('aufgabe:' + t.id, 'aufgabe', h === 'lohn' ? 'Lohn, bleibt außen' : kurz(t.titel) || 'Aufgabe', l, { art: 'Aufgabe', id: String(t.id) })
  }
  if (!Array.isArray(q.auftraege)) nichtGelesen.push('Aufträge des Zwillings')
  else for (const a of q.auftraege) {
    const h = a && a.id ? o.haus(a.ablauf) : ''; if (!HAUS.test(h)) continue; const ort = 'prof.' + h, ab = zeit(a.erstellt_am), frist = zeit(a.einspruch_bis), am = zeit(a.ausgefuehrt_am) ?? zeit(a.rueckgaengig_am) ?? zeit(a.entschieden_am), w = ORDER[a.status]
    const l = [frist != null || a.stufe === 4 ? { ab, zustand: 'laeuft', ort, text: 'angekündigt, läuft von allein' } : { ab, zustand: 'wartet', ort, text: 'wartet auf ein Ja' }]
    if (a.status === 'faellig') l.push({ ab: frist ?? zeit(a.entschieden_am), zustand: 'laeuft', ort, text: 'ist dran' }); else if (w) l.push({ ab: am, zustand: w[0], ort, text: w[1] })
    if (w && am == null) continue   // fini sans heure : l'app ne dit pas quand, rien n'est montré
    dazu('auftrag:' + a.id, 'auftrag', kurz(o.nameVon(a.ablauf, a.schritt)) || 'Auftrag des Zwillings', l, { art: 'Auftrag des Zwillings', id: String(a.id) })
  }
  return { vorgaenge: aus.sort((a, b) => (a.id < b.id ? -1 : 1)), nichtGelesen }
}
/**
 * Les gestes que le journal ne garde pas : remise de PSA et sa signature, message de la Dispo-Gruppe, message à toute l'équipe → [{ id, zeit, art, von, nach, text, quelle }]. Jamais le texte d'un message.
 * `von` / `nach` : 'ma.N', 'prof.<drole>' ou une maison de la ville par son nom.
 * @param q { psa, gruppe, team } ; null : pas lisible
 */
export function filmGesten(q, o) {
  const aus = [], nichtGelesen = [], zeit = (x) => { const m = o.minutenVon(x); return Number.isFinite(m) ? m : null }, buero = (d) => (HAUS.test(txt(d)) ? 'prof.' + txt(d) : 'verwaltung')
  const dazu = (art, qa, id, t, von, nach, text) => { if (t != null && t >= o.von && t < o.bis && t <= o.jetzt) aus.push({ id: `${art}:${id}`, zeit: t, art, von, nach, text, quelle: { art: qa, id: String(id), zeit: t } }) }
  if (!Array.isArray(q.psa)) nichtGelesen.push('Schutzkleidung')
  for (const a of L(q.psa)) { const p = a ? o.person(a.mitarbeiter_id, '') : -1; if (p < 0) continue; const was = `${kurz(a.artikel_name) || 'Schutzkleidung'}, ${Number(a.menge) || 0} Stück`
    dazu('psa_ausgabe', 'PSA-Ausgabe', a.id, zeit(a.created_at ?? a.ausgegeben_am), 'material', 'ma.' + p, `Schutzkleidung ausgegeben: ${was}`)
    dazu('psa_ausgabe_unterschrieben', 'PSA-Ausgabe', a.id, zeit(a.unterschrieben_am), 'ma.' + p, 'material', `Ausgabe unterschrieben: ${was}`)
    dazu('psa_ausgabe_storniert', 'PSA-Ausgabe', a.id, zeit(a.storniert_am), 'material', 'material', `Ausgabe storniert: ${was}`) }
  const G = q.gruppe, wer = new Map(L(G && G.mitglieder).map((m) => [m && m.id, m && m.drole])); if (!G || !Array.isArray(G.nachrichten)) nichtGelesen.push('Gruppe der Disposition')
  for (const n of L(G && G.nachrichten)) if (n && n.id != null) dazu('gruppe_geschrieben', 'Dispo-Gruppe', n.id, zeit(n.ts), buero(wer.get(n.von)), 'kommunikation', 'Nachricht in der Gruppe der Disposition')
  if (!q.team || !Array.isArray(q.team.nachrichten)) nichtGelesen.push('Nachrichten an alle')
  for (const n of L(q.team && q.team.nachrichten)) if (n && n.id != null) dazu('team_geschrieben', 'Nachricht an alle', n.id, zeit(n.ts), n.seite === 'dispo' ? buero(n.drole) : 'mitarbeiter', 'kommunikation', n.dringend ? 'Dringende Nachricht an alle' : 'Nachricht an alle')
  return { gesten: aus.sort((a, b) => a.zeit - b.zeit || (a.id < b.id ? -1 : 1)), nichtGelesen }
}
/**
 * Krankmeldung, Urlaub und andere Anträge (state:antraege) : l'heure du dépôt et celle de la décision, telles que l'app les a gardées → même forme que filmGesten.
 * Le journal n'écrit que « Antrag eingereicht » ; ici la sorte est dite, seulement à qui ouvre l'écran « Anträge » (l'appelant le vérifie). Jamais le motif, jamais un document, jamais le Lohn (Vorschuss).
 * `statt` : la ligne du journal que ce geste remplace, pour que la même main ne soit pas montrée deux fois.
 */
const ANTRAG = { krank: ['krankmeldung', 'Krankmeldung'], urlaub: ['antrag', 'Urlaubsantrag'], sonstige: ['antrag', 'Antrag'], abwesend: ['antrag', 'Abwesenheit'] }
export function filmAntraege(antraege, o) {
  if (!Array.isArray(antraege)) return { gesten: [], nichtGelesen: ['Anträge'] }
  const aus = [], zeit = (x) => { const m = o.minutenVon(x); return Number.isFinite(m) ? m : null }, NACH = 'antraege'
  for (const a of antraege) {
    const w = a && !a.deletedAt && a.id ? ANTRAG[txt(a.typ)] : null, p = w ? o.person(a.maId, a.name) : -1; if (p < 0) continue
    const dazu = (art, t, von, nach, text, statt) => { if (t != null && t >= o.von && t < o.bis && t <= o.jetzt) aus.push({ id: `${art}:${a.id}`, zeit: t, art, von, nach, text, statt, quelle: { art: w[0] === 'krankmeldung' ? 'Krankmeldung' : 'Antrag', id: String(a.id), zeit: t } }) }
    dazu(`${w[0]}_eingereicht`, zeit(a.erstellt ?? a.createdAt), 'ma.' + p, NACH, `${w[1]} eingereicht`, 'antrag_(eingereicht|gestellt|telefonisch|aus_durchfuehrung)')
    if (['genehmigt', 'abgelehnt'].includes(txt(a.status)) && a.entschieden && a.entschieden !== true) dazu(`${w[0]}_${a.status}`, zeit(a.entschieden), NACH, 'ma.' + p, `${w[1]} ${a.status === 'genehmigt' ? (w[0] === 'krankmeldung' ? 'bestätigt' : 'genehmigt') : 'abgelehnt'}`, `antrag_${a.status}`)
  }
  return { gesten: aus.sort((a, b) => a.zeit - b.zeit || (a.id < b.id ? -1 : 1)), nichtGelesen: [] }
}
/**
 * TEAM (zwilling:team_1225) : qui du bureau a écrit à quel service, et quand ce fut lu (zwilling_team_zeichen_lesen, jamais le texte). Une piste par destinataire, mêmes étapes que filmVorgaenge.
 * `faden` : le fil à ouvrir, seulement quand le serveur l'a donné (la personne y participe). `l` null : pas lisible.
 */
const TEAM_ART = { nachricht: ['nachricht', 'Nachricht im Team'], aufgabe: ['aufgabe', 'Aufgabe im Team'], gruppe: ['nachricht', 'Nachricht in einer Gruppe'], anforderung: ['anforderung', 'Anforderung'] }
export function filmTeam(l, o) {
  if (!Array.isArray(l)) return { vorgaenge: [], nichtGelesen: ['Nachrichten im Team'] }
  const aus = [], zeit = (x) => { const m = o.minutenVon(x); return Number.isFinite(m) ? m : null }, fertig = (t) => t != null && t < o.von
  for (const z of l) {
    const w = z && TEAM_ART[z.art], ab = w ? zeit(z.am) : null; if (ab == null || !z.id || !HAUS.test(txt(z.von)) || ab >= o.bis || ab > o.jetzt) continue
    L(z.an).forEach((a, i) => {
      const p = a && a.ma ? o.person(a.ma, '') : -1, nach = p >= 0 ? 'ma.' + p : a && HAUS.test(txt(a.d)) ? 'prof.' + a.d : ''; if (!nach) return
      const von = 'prof.' + z.von, da = von === nach ? ab : ab + 1, g = zeit(a.g), anf = z.art === 'anforderung', gelesen = a.gelesen === true, fern = ab < o.von && (a.gelesen === null || fertig(g) || (gelesen && g == null)); if (fern) return   // abgeschlossen, bevor das Fenster beginnt
      const s = von === nach ? [] : [{ ab, zustand: 'unterwegs', weg: { von, nach }, text: 'wird gesendet' }], hier = (t, zustand, text) => s.push({ ab: t, zustand, ort: nach, text })
      if (a.gelesen === null || a.gelesen === undefined) hier(da, 'angekommen', 'in der Gruppe angekommen')
      else if (gelesen && g == null) hier(da, 'gelesen', `${anf ? 'beantwortet' : 'gelesen'}, wann genau ist nicht festgehalten`)
      else { hier(da, 'ungelesen', anf ? 'noch nicht beantwortet' : 'noch nicht gelesen'); if (gelesen && g <= o.jetzt) hier(Math.max(g, da + 0.01), 'gelesen', anf ? 'beantwortet' : 'gelesen') }
      aus.push({ id: `team:${z.id}:${a.ma || a.d}:${i}`, art: w[0], name: w[1], quelle: { art: w[1], id: String(z.id) }, ...(txt(z.faden) ? { faden: txt(z.faden) } : {}), schritte: s })
    })
  }
  return { vorgaenge: aus.sort((a, b) => (a.id < b.id ? -1 : 1)), nichtGelesen: [] }
}
export const kleinName = klein
