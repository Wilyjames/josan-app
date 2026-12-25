// Der Verlauf der App in der Form der Stadt: je Eintrag wann, woher, wohin, was, wer (Skript der Werkstatt: ausfuhr/f/verlauf.js).
// Gelesen wird durch die Tür der App (verlaufRoh.js, lib/verlaufTabelle.js#tabelleLesen → verlauf_seite): ihre Leserechte, ihre Betragsmaske, kein Audit-Satz.
// Lohn bleibt geschlossen: Es steht nur, dass ein Vorgang war. Ausgeschalteter oder abgeschnittener Verlauf wird gesagt, nie als „0 Einträge“ gezeigt.
import { ohneAdresse } from '../ohneAdresse.js'
import { berlin, kwVon } from '../kontext.js'
import { korrekturAus } from '../korrektur.js'
import { tagAusText } from '../zeit/daten.js'
import { ansichtOffen, rechtOderStandard } from '../../../../lib/rechteSpeicher.js'
import { echteEreignisse, istEinteilung, tagWort } from '../klareSaetze.js'
import { abgeleiteteSid } from '../../../../lib/schichtId.js'
import { lohnfeld, nurTechnik, sachenAus, sacheVon, satzAus, teileVon } from '../verlaufWorte.js'
export const NACH = { material: 'material', fuhrpark: 'fuhrpark', fahrgemeinschaft: 'fahrgemeinschaft', projekte: 'projektmanager', verwaltung: 'verwaltung', bestaetigung: 'einsatzleitung', plan: 'wochenplan', planung: 'wochenplan', durchfuehrung: 'baustelle', ln: 'berichte', kraftstoff: 'kraftstoff', koordination: 'signale', stammdaten: 'mitarbeiter', antraege: 'antraege', notation: 'mitarbeiter', zeitbefund: 'lohn', notifications: 'signale', chat: 'kommunikation', app: 'kommunikation', zugaenge: 'administrator', dateien: 'verwaltung', unterkunft: 'unterkunft', statistik: 'lohn', system: 'administrator', smart: 'zwilling', dossier: 'zwilling', einsatzsteuerung: 'wochenplan', wochenplan: 'wochenplan', anschlaege: 'kommunikation', abwesenheit: 'verwaltung', personal: 'verwaltung', dokumente: 'verwaltung', quartiere: 'unterkunft', bett: 'unterkunft' }
/** La personne dit où elle en est : la ligne de liveSpur1225.js, avec les mots de l'app */
export const IST_STATUS = /^ma_status_(nach)?gemeldet$/, statusWort = (n) => ({ unterwegs: 'Unterwegs gemeldet', 'auf der Baustelle': 'Auf der Baustelle gemeldet', Feierabend: 'Feierabend gemeldet' })[n] || ''
/** Was der Server von selbst tut (20261224021100): Hinweise und Aufträge gehen in ihr Haus, nicht zum Administrator; dazu die Anzahl der Zeile, nie ein Name */
const SERVER = { server_hinweise: 'signale', server_auftraege: 'zwilling' }
export const nachVon = (dom, akt) => SERVER[akt] || NACH[dom] || 'zwilling', serverZahl = (akt, d) => (/^server_/.test(akt || '') && Number.isInteger(d && d.anzahl) && d.anzahl > 0 ? String(d.anzahl) : '')
const GLEIS = { bestaetigung: 'g3', plan: 'g2', planung: 'g2', durchfuehrung: 'g4', ln: 'g5', zeitbefund: 'g6' }
const VON = { mitarbeiter: 'mitarbeiter', einsatzleiter: 'einsatzleitung', administrator: 'administrator', kraftstoff: 'kraftstoff', ln_manager: 'berichte', projektmanager: 'projektmanager', chefin: 'chefin', material: 'material', verwaltung: 'verwaltung', fuhrpark: 'fuhrpark' }
const DROLE = { administrator: 'master', ln_manager: 'lnb' }
/* Lohn: dieselben Bereiche wie lesen/fil.js (dort nicht ausgeführt), dazu die hinterlegten Lohnkosten */
const LOHN = new Set(['zeitbefund', 'geld', 'steuerfaelle', 'abschluss', 'monatsabschluss', 'bueroabschluss', 'lohnfreigabe', 'erloeszuordnung'])
export const istLohn = (dom, akt) => LOHN.has(dom) || /^lohn/.test(dom) || akt === 'lohnkosten_hinterlegt'
const ERSATZ = { schaden_gemeldet: 'Schaden gemeldet', problem_gemeldet: 'Problem gemeldet', schicht_bestaetigt: 'Schicht bestätigt', schicht_abgelehnt: 'Schicht abgelehnt', schicht_pendeln: 'Schicht beantwortet: pendelt', plan_woche_ersetzt: 'Woche im Plan ersetzt', plan_material_zugeordnet: 'Material im Plan zugeordnet', vertrag_kontingent_freigabe: 'Stundenkontingent freigegeben', vertrag_kontingent_freigabe_zurueck: 'Freigabe des Stundenkontingents zurückgenommen', ausstand_automatisch_beiseitegelegt: 'Ausstehende Änderung beiseitegelegt' }
const zahl = (n, eins, mehr) => `${n} ${n === 1 ? eins : mehr}`
const klein = (n) => String(n || '').toLowerCase().replace(/\s+/g, ' ').trim()
/** Les domaines où `ref` est le numéro d'UNE chose (dans plan, c'est la semaine ; dans stammdaten, une personne). */
const MERKT = /^(kraftstoff|fuhrpark|material|koordination|kette|ketten|statistik|audit|dossier|projekte)$/
const TAG_ISO = /^\d{4}-\d\d-\d\d$/   // certaines lignes rangent un jour là où d'autres rangent une semaine
/** Le jour d'une date écrite ; une heure complète se lit à l'heure de Berlin. */
const tagVon = (v) => (/^\d{4}-\d\d-\d\dT/.test(v || '') ? berlin(v).tag : tagAusText(v))
const plus = (iso, n) => new Date(Date.parse(iso + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10)
/** Der Montag eines Wochennamens der App („21.12-27.12.26“); eine Woche über Neujahr beginnt im alten Jahr. */
export function montagAusTag(t) { const m = /^(\d\d)\.(\d\d)-(\d\d)\.(\d\d)\.(\d\d)$/.exec(t || ''); return m ? `${2000 + +m[5] - (m[2] === '12' && m[4] === '01' ? 1 : 0)}-${m[2]}-${m[1]}` : null }

/** Ce qui change le rang des Baustellen d'une semaine. Une ligne qui n'a que ce rang ne garde son nom que si rien de cela n'est venu après elle (COORD4, 23.12.). */
const RANG = /^(kasten_dupliziert|kasten_neu_zugeordnet|baustelle_geloescht|baustelle_teilweise_geloescht|plan_woche_ersetzt|plan_zusammengefuehrt|woche_angelegt|woche_kopiert|backup_wiederhergestellt|backup_wiederherstellung_(abgebrochen|rueckgaengig)|werksreset)$/, NAMENSAKT = /^baustelle_(benannt|umbenannt|name_entfernt)$/
/** Eine Baustelle, die am ENDE der Woche dazukommt : die Plätze davor bleiben, aber ihr eigener Platz (und jeder dahinter) kann vorher einer anderen gehört haben, die es nicht mehr gibt (ABNAHME-2, 23.12.). */
const amEnde = (akt, d) => { const n = akt === 'kasten_angelegt' || (akt === 'tag_dupliziert' && d.neu) ? d.block : akt === 'kasten_dupliziert' && d.ansEnde ? d.zielBlock : undefined; return Number.isInteger(n) ? n : null }
/** Rein: die Einträge → { sicher(i, woche, b), damals(i, woche, b) } : le rang de la ligne i vaut-il encore, et le nom d'avant un changement de nom (undefined : aucun). */
export function rangFolge(eintraege) {
  const je = new Map(), namen = new Map(), enden = new Map(); let alle = -1
  eintraege.forEach((z, i) => {
    const d = z.details && typeof z.details === 'object' ? z.details : {}, r = z.ref && typeof z.ref === 'object' ? z.ref : {}
    if (z.domaene === 'plan' && NAMENSAKT.test(z.aktion) && Number.isInteger(d.block)) { const k = `${d.woche || z.ref}|${d.block}`; namen.set(k, [...(namen.get(k) || []), [i, z.vorher || null]]); return }
    const n = z.domaene === 'plan' ? amEnde(z.aktion, d) : null; if (n != null) { const w = d.woche || z.ref; enden.set(w, [...(enden.get(w) || []), [i, n]]) }
    if (!(RANG.test(z.aktion) || (z.aktion === 'bestaetigungen_verschoben' && Number.isInteger(d.abBlock)) ) || (z.aktion === 'kasten_dupliziert' && d.ansEnde)) return   // posée à la FIN de la semaine (kasten_angelegt, copie d'un jour, copie « ans Ende ») : le rang des autres ne change pas (COORD4)
    const l = [d.woche, d.ziel, d.tag, r.weekTag, z.ref, ...(Array.isArray(r.tags) ? r.tags : []), ...(Array.isArray(d.wochen) ? d.wochen : [])].filter((x) => montagAusTag(typeof x === 'string' ? x : '')); if (l.length) for (const w of l) je.set(w, i); else alle = i
  })
  return { sicher: (i, w, b) => i >= alle && i >= (je.get(w) ?? -1) && !(enden.get(w) || []).some(([j, n]) => j > i && b != null && b >= n), damals: (i, w, b) => { const f = (namen.get(`${w}|${b}`) || []).find((x) => x[0] > i); return f ? f[1] : undefined } }
}

/** « Teilbeleg geprüft » neben « Tankbeleg geprüft » : dieselbe Handlung, das letzte Teil hat die Fahrt mitgeschlossen. Eine Zeile genügt (COORD2, 24.12.) ;
 *  ist der Rest der Fahrt noch offen, steht das Teil allein und bleibt. → die Zeilen, die entfallen. */
export function teilMitSchluss(eintraege) {
  const schluss = new Map(); for (const z of eintraege) if (z.aktion === 'tankbeleg_geprueft' && z.ref) schluss.set(z.ref, [...(schluss.get(z.ref) || []), +new Date(z.ts)])
  return new Set(eintraege.filter((z) => z.aktion === 'tankbeleg_teil_geprueft' && (schluss.get(z.ref) || []).some((t) => Math.abs(t - new Date(z.ts)) <= 60000)))
}

/** Rein: die Einträge (aufsteigend) → { ereignisse, tage, zaehl … }. `welt`: wochen (Leitstand), mitarbeiter, montag; `mod`: aktionWort, berlinZeit, kwVon. */
export function verlaufForm(eintraege, { wochen = [], mitarbeiter = [], montag, heute, zusage, sachen, ketteWort, schrittWort, darfBewertung = false, darfLohn = false, planGelesen = true }, { aktionWort, berlinZeit, kwVon }) {
  const WO = new Map(wochen.map((w) => [w.tag, w])), MA = new Map(mitarbeiter.map((m) => [String(m.id), m.name || m.n])), nach = new Map([...MA].map(([i, n]) => [klein(n), i])), idVon = (n) => nach.get(klein(n)) || null
  const kw = (t) => { const m = montagAusTag(t); return m ? 'KW ' + kwVon(m) : t }
  const bsVon = (t, b) => { const k = (((WO.get(t) || {}).blocks) || [])[b], n = k && (Array.isArray(k.titles) ? k.titles.find(Boolean) : k.titles); return n ? String(typeof n === 'object' ? n.name || n.t || '' : n).trim() : null }
  const zeilen = [], tage = {}, zaehl = { art: {}, nach: {}, profil: {} }, plus1 = (o, k) => { o[k] = (o[k] || 0) + 1 }, neuW = new Map(), jahr = (heute || montag || '').slice(0, 4), je = new Map()   // je : le NOM de la chose, dit par une autre ligne du même numéro ; jamais une Baustelle, un jour ou une personne (ABNAHME-2, 23.12. : une Baustelle fausse et un nom à côté de la paie)
  const tw = (iso) => tagWort(iso, jahr)
  let ORT = null; const ortVon = (sid) => { if (!ORT) { ORT = new Map(); for (const w of wochen) (w.blocks || []).forEach((k, b) => { for (let i = 0; i < 7; i++) { const s = ((k.days || [])[i] || {}).sid; ORT.set(s || abgeleiteteSid(w.tag, b, i), [w.tag, b, i]) } }) } return ORT.get(sid) || null }   // le numéro d'une Schicht → sa case, seulement quand une ligne le demande
  const rang = rangFolge(eintraege), doppelt = teilMitSchluss(eintraege); let nrZeile = -1
  for (const z of eintraege) {
    nrZeile++
    if (!z.aktion || doppelt.has(z) || nurTechnik(z.aktion, z.details)) continue
    const ref = z.ref, r = ref && typeof ref === 'object' ? ref : {}, d = z.details && typeof z.details === 'object' ? z.details : {}, t = new Date(z.ts).toISOString(), dom = z.domaene || '', akt = z.aktion
    const lohn = istLohn(dom, akt), glocke = dom === 'notifications', e = { ...(z.id ? { id: String(z.id) } : {}), t, art: z.domaene + '.' + akt, nach: lohn && !NACH[dom] ? 'lohn' : nachVon(dom, akt), von: VON[z.rolle] || 'zwilling', profil: DROLE[z.rolle] || z.rolle }
    if (GLEIS[dom]) e.gleis = GLEIS[dom]
    if (lohn) Object.assign(e, { text: 'Lohnbereich: ein Vorgang, der Inhalt bleibt geschlossen', geschlossen: true, wer: null })
    else {
      let wort = ERSATZ[akt] || aktionWort(akt), extra = ''
      const wt = d.woche || r.weekTag || (typeof r.tag === 'string' && /-/.test(r.tag) ? r.tag : null) || (typeof ref === 'string' && /^\d\d\.\d\d-/.test(ref) ? ref : null) || (Array.isArray(r.tags) ? r.tags[0] : null) || d.weekTag || (typeof d.tag === 'string' ? d.tag : null)
      let b = [d.block, r.block, r.bi].find(Number.isInteger) ?? null, ti = [d.tag, r.tag, r.d].find(Number.isInteger) ?? null
      const sk = /^b(\d+):t(\d+)/.exec(r.schichtKey || ''), status = IST_STATUS.test(akt), zu = /^([\d.-]+):(\d+):(\d+):/.exec(r.zuweisungRef || (status && typeof ref === 'string' ? ref : '')), sch = /^([\d.-]+)_(\d+)_(\d+)/.exec(d.schicht || '') || /^(\d\d\.\d\d-[\d.]+)\|(\d+)\|(\d+)$/.exec((typeof ref === 'string' ? ref : r.key) || d.key || '')   // LN: Woche|Baustelle|Tag
      if (sk) { b = +sk[1]; ti = +sk[2] } if (zu) { b = +zu[2]; ti = +zu[3] } if (sch) { b = +sch[2]; ti = +sch[3] }
      const so = !sch && !zu && typeof d.sid === 'string' ? ortVon(d.sid) : null; if (so) { b = so[1]; ti = so[2] }
      const woche = (zu && zu[1]) || (sch && sch[1]) || (so && so[0]) || (TAG_ISO.test(wt || '') ? null : wt), m = woche ? montagAusTag(woche) : null
      const ohne = (x) => (typeof x === 'string' && /^[\s—–-]*$/.test(x) ? null : x); let wo = ohne(d.baustelle) || ohne(r.baustelle) || (typeof d.kasten === 'string' ? d.kasten : null) || null; if (wo && typeof wo !== 'string') wo = null
      const platzSicher = !!so || (planGelesen && rang.sicher(nrZeile, woche, b)); let ohneBs = false   // par le numéro de la Schicht, la case d'aujourd'hui est la bonne ; par le rang, seulement si rien n'a bougé depuis
      if (!wo && b != null && woche) { if (!platzSicher) ohneBs = true; else { const n = so ? undefined : rang.damals(nrZeile, woche, b); wo = n === undefined ? bsVon(woche, b) : n; if (n === null) ohneBs = true } }
      const tag = r.schichtDatum && /^\d{4}/.test(r.schichtDatum) ? r.schichtDatum.slice(0, 10) : m && ti != null && ti >= 0 && ti < 7 ? plus(m, ti) : TAG_ISO.test(wt || '') ? wt : null
      let wann = tag ? tw(tag) : woche ? kw(woche) : null
      let pid = d.maId || d.mitarbeiterId || (typeof d.mitarbeiter === 'string' ? (MA.has(d.mitarbeiter) ? d.mitarbeiter : idVon(d.mitarbeiter)) : null) || (dom === 'stammdaten' && typeof ref === 'string' ? ref : null) || idVon(d.person) || (dom === 'bestaetigung' ? idVon(r.name) : null) || (/^(unterkunft|fahrgemeinschaft)$/.test(dom) ? (MA.has(String(d.wer)) ? d.wer : idVon(d.wer)) : null) || (akt === 'nachweis_entfernt' ? r.maId : null) || (status && typeof ref === 'string' && MA.has(ref.split(':')[3]) ? ref.split(':')[3] : null) || null
      if (dom === 'antraege' && akt === 'antrag_eingereicht') { wort = 'Antrag eingereicht'; pid = null; e.geschuetzt = true }
      if (status) { e.nach = 'baustelle'; e.gleis = 'g4'; wort = statusWort(z.nachher) || wort }   // « unterwegs », « auf der Baustelle », « Feierabend » : die Worte der App (liveSpur1225.js)
      if (akt === 'checkin_gebucht') { e.nach = 'baustelle'; e.gleis = 'g4' }
      if (dom === 'notation' || /^vertrag_kontingent/.test(akt)) { pid = null; e.geschuetzt = true }
      if (d.anzahl) extra = serverZahl(akt, d) || (akt === 'aufgabe_erinnert' ? zahl(d.anzahl, 'Aufgabe', 'Aufgaben') : akt === 'woche_bestaetigt' ? zahl(d.anzahl, 'Schicht', 'Schichten') : '')
      if (akt === 'aenderung_uebertragen' && Array.isArray(d.nach)) extra = 'auf ' + zahl(d.nach.length, 'Tag', 'Tage')
      if (akt === 'unterkunft_entscheidung_festgehalten' && d.von) wann = d.bis ? `${tw(d.von)} bis ${tw(d.bis)}` : `ab ${tw(d.von)}`
      const person = pid ? MA.get(String(pid)) || null : null
      if (person && akt !== 'mitarbeiter_geaendert') e.person = person
      if (pid && !(akt === 'mitarbeiter_geaendert' && !darfLohn && lohnfeld(d))) e.personId = pid
      e.wer = glocke ? null : ohneAdresse(z.akteur); if (glocke) e.geschuetzt = true
      if (!istEinteilung(dom, akt)) {
        const nr = typeof ref === 'string' && ref && MERKT.test(dom) ? `${dom}:${ref}` : null
        const t0 = teileVon({ akt, dom, d, ref, vorher: z.vorher, nachher: z.nachher, grund: z.grund, wort, person: glocke || !pid ? null : person, akteur: z.akteur, sache: sacheVon(sachen, dom, ref, d) || (nr && je.get(nr)) || null, ketteWort, schrittWort, darfLohn, bewertung: { darf: darfBewertung, name: darfBewertung ? MA.get(String(d.mitarbeiterId)) || null : null, wo, wann: wann || (tagVon(d.datum) ? tw(tagVon(d.datum)) : null) } })
        if (nr && !t0.zu) { const m = Object.fromEntries([['was', dom === 'kette' || dom === 'ketten' ? '' : t0.was], ['kette', d.kette]].filter((x) => x[1])); if (Object.keys(m).length) je.set(nr, { ...je.get(nr), ...m }) }
        const w = wann || (t0.tag ? tw(t0.tag) : t0.von ? tw(t0.von) + (t0.bis && t0.bis !== t0.von ? ` bis ${tw(t0.bis)}` : '') : t0.woche ? kw(t0.woche) : null)
        e.text = satzAus(t0, { akt, dom, wo, ohneBs, wann: w, extra, person, kopfPerson: glocke ? null : z.akteur })
        if (!wo && t0.bs) wo = t0.bs; if (!tag && t0.tag && dom === 'kraftstoff') e.tag = t0.tag
      }
      e.text = ohneAdresse(e.text)
      if (!darfBewertung && /^notenvorschlag_/.test(akt)) wo = null   // la Baustelle d'une proposition reste avec elle : seulement pour l'écran Bewertung
      if (wo) e.baustelle = wo; if (tag) e.tag = tag; if (woche) e.kw = kw(woche)
      if (b != null && ti != null && m && m === montag && ti < 7 && platzSicher) e.objekt = `schicht:${b}-${ti}`
      else if (dom === 'kraftstoff' && typeof ref === 'string' && /^[0-9a-f-]{36}$/.test(ref)) e.objekt = `anfrage:${ref}`
      else if (dom === 'unterkunft' && wo) e.objekt = `unterkunft:${wo}`
      if (istEinteilung(dom, akt)) e.roh = { z, d, woche, b, ti, platzSicher }
      if (akt === 'plan_woche_ersetzt' && e.kw) neuW.set(e.kw, t)
    }
    const kor = lohn ? null : korrekturAus(z, { tag: e.tag || null, am: berlinZeit(t).datum }); if (kor) e.korrektur = kor
    zeilen.push(e)
  }
  // les lignes qui vivent dans une autre : la ville les connaît, elle ne les joue pas une deuxième fois
  const aus = echteEreignisse(zeilen, { jahr, heute, nameVon: (id) => MA.get(String(id)) || null, idVon, zusage, ersetzt: (k, t) => (neuW.get(k) || '') > t })
  for (const e of aus) { const dt = berlinZeit(e.t).datum, g = tage[dt] ||= { n: 0, je: {} }; g.n++; plus1(g.je, e.nach); plus1(zaehl.art, e.art); plus1(zaehl.nach, e.nach); plus1(zaehl.profil, e.profil) }
  const da = new Set(aus.map((e) => e.id)), mit = [...zeilen.filter((e) => e.id && !da.has(e.id)).map((e) => [e.id, e.t]), ...[...doppelt].filter((z) => z.id).map((z) => [String(z.id), new Date(z.ts).toISOString()])]
  return { ...(mit.length ? { mit } : {}), von: aus.length ? aus[0].t : null, bis: aus.length ? aus[aus.length - 1].t : null, anzahl: aus.length, tage, zaehl, ereignisse: aus }
}

/** L'état d'aujourd'hui : cette personne a-t-elle confirmé cette Schicht ? Le même juge que toute l'app (lib/woche.js) ; null : elle n'y est plus, ou rien n'est lu. */
async function zusagen(wochen, montag) {
  const W = await import('../../../../lib/woche.js'), w = (wochen || []).find((x) => montagAusTag(x.tag) === montag); if (!w || typeof W.bestaetigungsTorLesen !== 'function' || !W.bestaetigungsTorLesen()) return undefined
  let l; try { l = W.weekEinsaetze(w) } catch { return undefined }
  return (tag, b, ti, p) => { const e = tag === w.tag && l.find((x) => x.block === b && x.tag === ti && (p.id && x.maId ? String(x.maId) === String(p.id) : klein(x.name) === klein(p.n))); return e ? W.bestaetigungsStand({ ...e, monday: w.monday }) : null }
}

export const teil = {
  name: 'verlauf', behaelt: true, braucht: ['VERLAUFROH', 'Q', 'ST', 'IQ'], gern: ['WOCHE', 'SACHEN'], liefert: ['VERLAUF'], tabellen: [], egal: ['VERLAUF.stand'],   // die Einträge kommen durch VERLAUFROH, Plan und Stammdatei durch Q und ST ; nur eine andere Uhrzeit ist kein neuer Verlauf
  async rechne(K) {
    const [{ aktionWort }, { ketteName }, { SCHRITT_WORT }] = await Promise.all([import('../../../planspiel1215/lesen/fil.js'), import('../../../tagesbericht/zwillingKetteFusion.js'), import('../../../ketten/wortlaut.js')]), { liste, abgeschnitten, seit = null } = K.VERLAUFROH, berlinZeit = (t) => ({ datum: berlin(t).tag })   // dieselbe Uhr wie fil.js#berlinZeit, einmal je Minute gefragt
    const l = (K.Q.leitstand || {}).weeks, zusage = K.werte.has('WOCHE') ? await zusagen(l, K.montag) : undefined   // WOCHE : la porte des confirmations de la semaine est posée
    return { VERLAUF: { stand: new Date(K.jetzt).toISOString(), quelle: 'Verlauf der App', abgeschnitten: !!abgeschnitten, seit, ...verlaufForm([...liste].reverse(), { wochen: l || [], mitarbeiter: K.IQ.stammdatenMitarbeiter || K.ST.mitarbeiter || [], montag: K.montag, heute: K.heute, zusage, sachen: K.werte.has('SACHEN') ? sachenAus(K.SACHEN) : null, ketteWort: ketteName, schrittWort: (c) => SCHRITT_WORT['kette.schritt.' + c] || '', darfBewertung: ansichtOffen('notation', K.wer ?? K.profil) === true, planGelesen: rechtOderStandard('verlauf.alle_lesen', K.wer ?? K.profil, []) || ansichtOffen('plan', K.wer ?? K.profil) !== false, darfLohn: rechtOderStandard('lohn.betraege_lesen', K.wer ?? K.profil, []) }, { aktionWort, berlinZeit, kwVon }) } }
  },
}
