// Der Verlauf der App in der Form der Stadt: je Eintrag wann, woher, wohin, was, wer (Skript der Werkstatt: ausfuhr/f/verlauf.js).
// Gelesen wird durch die Tür der App (lib/verlaufTabelle.js#tabelleLesen → verlauf_seite): ihre Leserechte, ihre Betragsmaske, kein Audit-Satz.
// Lohn bleibt geschlossen: Es steht nur, dass ein Vorgang war. Ausgeschalteter oder abgeschnittener Verlauf wird gesagt, nie als „0 Einträge“ gezeigt.
import { ohneAdresse } from '../ohneAdresse.js'
import { korrekturAus } from '../korrektur.js'
export const NACH = { bestaetigung: 'einsatzleitung', plan: 'wochenplan', planung: 'wochenplan', durchfuehrung: 'baustelle', ln: 'berichte', kraftstoff: 'kraftstoff', koordination: 'signale', stammdaten: 'mitarbeiter', antraege: 'antraege', notation: 'mitarbeiter', zeitbefund: 'lohn', notifications: 'signale', chat: 'kommunikation', app: 'kommunikation', zugaenge: 'administrator', dateien: 'verwaltung', unterkunft: 'unterkunft', statistik: 'lohn', system: 'administrator', smart: 'zwilling', dossier: 'zwilling' }
const GLEIS = { bestaetigung: 'g3', plan: 'g2', planung: 'g2', durchfuehrung: 'g4', ln: 'g5', zeitbefund: 'g6' }
const VON = { mitarbeiter: 'mitarbeiter', einsatzleiter: 'einsatzleitung', administrator: 'administrator', kraftstoff: 'kraftstoff', ln_manager: 'berichte', projektmanager: 'projektmanager', chefin: 'chefin', material: 'material', verwaltung: 'verwaltung', fuhrpark: 'fuhrpark' }
const DROLE = { administrator: 'master', ln_manager: 'lnb' }
/* Lohn: dieselben Bereiche wie lesen/fil.js (dort nicht ausgeführt), dazu die hinterlegten Lohnkosten */
const LOHN = new Set(['zeitbefund', 'geld', 'steuerfaelle', 'abschluss', 'monatsabschluss', 'bueroabschluss', 'lohnfreigabe', 'erloeszuordnung'])
const istLohn = (dom, akt) => LOHN.has(dom) || /^lohn/.test(dom) || akt === 'lohnkosten_hinterlegt'
const ERSATZ = { schicht_bestaetigt: 'Schicht bestätigt', schicht_abgelehnt: 'Schicht abgelehnt', schicht_pendeln: 'Schicht beantwortet: pendelt', plan_woche_ersetzt: 'Woche im Plan ersetzt', plan_material_zugeordnet: 'Material im Plan zugeordnet', vertrag_kontingent_freigabe: 'Stundenkontingent freigegeben', vertrag_kontingent_freigabe_zurueck: 'Freigabe des Stundenkontingents zurückgenommen', ausstand_automatisch_beiseitegelegt: 'Ausstehende Änderung beiseitegelegt' }
const TAGN = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'], zahl = (n, eins, mehr) => `${n} ${n === 1 ? eins : mehr}`
const klein = (n) => String(n || '').toLowerCase().replace(/\s+/g, ' ').trim(), de = (iso) => iso.split('-').reverse().join('.')
const plus = (iso, n) => new Date(Date.parse(iso + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10)
/** Der Montag eines Wochennamens der App („21.12-27.12.26“); eine Woche über Neujahr beginnt im alten Jahr. */
export function montagAusTag(t) { const m = /^(\d\d)\.(\d\d)-(\d\d)\.(\d\d)\.(\d\d)$/.exec(t || ''); return m ? `${2000 + +m[5] - (m[2] === '12' && m[4] === '01' ? 1 : 0)}-${m[2]}-${m[1]}` : null }
/** Höchstens so viele Einträge; mehr wird als `abgeschnitten` gesagt. */
export const MAX = 20000

/** Rein: die Einträge (aufsteigend) → { ereignisse, tage, zaehl … }. `welt`: wochen (Leitstand), mitarbeiter, montag; `mod`: aktionWort, berlinZeit, kwVon. */
export function verlaufForm(eintraege, { wochen = [], mitarbeiter = [], montag }, { aktionWort, berlinZeit, kwVon }) {
  const WO = new Map(wochen.map((w) => [w.tag, w])), MA = new Map(mitarbeiter.map((m) => [String(m.id), m.name || m.n])), nach = new Map([...MA].map(([i, n]) => [klein(n), i])), idVon = (n) => nach.get(klein(n)) || null
  const kw = (t) => { const m = montagAusTag(t); return m ? 'KW ' + kwVon(m) : t }
  const bsVon = (t, b) => { const k = (((WO.get(t) || {}).blocks) || [])[b], n = k && (Array.isArray(k.titles) ? k.titles.find(Boolean) : k.titles); return n ? String(typeof n === 'object' ? n.name || n.t || '' : n).trim() : null }
  const aus = [], tage = {}, zaehl = { art: {}, nach: {}, profil: {} }, plus1 = (o, k) => { o[k] = (o[k] || 0) + 1 }
  for (const z of eintraege) {
    if (!z.aktion) continue
    const ref = z.ref, r = ref && typeof ref === 'object' ? ref : {}, d = z.details && typeof z.details === 'object' ? z.details : {}, t = new Date(z.ts).toISOString(), dom = z.domaene || '', akt = z.aktion
    const lohn = istLohn(dom, akt), glocke = dom === 'notifications', e = { t, art: z.domaene + '.' + akt, nach: lohn && !NACH[dom] ? 'lohn' : NACH[dom] || 'zwilling', von: VON[z.rolle] || 'zwilling', profil: DROLE[z.rolle] || z.rolle }
    if (GLEIS[dom]) e.gleis = GLEIS[dom]
    if (lohn) Object.assign(e, { text: 'Lohnbereich: ein Vorgang, der Inhalt bleibt geschlossen', geschlossen: true, wer: null })
    else {
      let wort = ERSATZ[akt] || aktionWort(akt), extra = ''
      const wt = d.woche || r.weekTag || (typeof r.tag === 'string' && /-/.test(r.tag) ? r.tag : null) || (typeof ref === 'string' && /^\d\d\.\d\d-/.test(ref) ? ref : null) || (Array.isArray(r.tags) ? r.tags[0] : null) || d.weekTag || (typeof d.tag === 'string' ? d.tag : null)
      let b = [d.block, r.block, r.bi].find(Number.isInteger) ?? null, ti = [d.tag, r.tag, r.d].find(Number.isInteger) ?? null
      const sk = /^b(\d+):t(\d+)/.exec(r.schichtKey || ''), zu = /^([\d.-]+):(\d+):(\d+):/.exec(r.zuweisungRef || ''), sch = /^([\d.-]+)_(\d+)_(\d+)/.exec(d.schicht || '')
      if (sk) { b = +sk[1]; ti = +sk[2] } if (zu) { b = +zu[2]; ti = +zu[3] } if (sch) { b = +sch[2]; ti = +sch[3] }
      const woche = (zu && zu[1]) || (sch && sch[1]) || wt, m = woche ? montagAusTag(woche) : null
      let wo = d.baustelle || r.baustelle || (typeof d.kasten === 'string' ? d.kasten : null) || (b != null && woche ? bsVon(woche, b) : null); if (wo && typeof wo !== 'string') wo = null
      const tag = r.schichtDatum && /^\d{4}/.test(r.schichtDatum) ? r.schichtDatum.slice(0, 10) : m && ti != null && ti >= 0 && ti < 7 ? plus(m, ti) : null
      let wann = tag ? `${TAGN[(new Date(tag + 'T12:00:00Z').getUTCDay() + 6) % 7]} ${de(tag)}` : woche ? kw(woche) : null
      let pid = d.maId || d.mitarbeiterId || (typeof d.mitarbeiter === 'string' ? (MA.has(d.mitarbeiter) ? d.mitarbeiter : idVon(d.mitarbeiter)) : null) || (dom === 'stammdaten' && typeof ref === 'string' ? ref : null) || idVon(d.person) || null
      if (dom === 'antraege' && akt === 'antrag_eingereicht') { wort = 'Antrag eingereicht'; pid = null; e.geschuetzt = true }
      if (akt === 'checkin_gebucht') { e.nach = 'baustelle'; e.gleis = 'g4' }
      if (akt === 'notenvorschlag_erstellt' || /^vertrag_kontingent/.test(akt)) { pid = null; e.geschuetzt = true }
      if (d.anzahl) extra = akt === 'aufgabe_erinnert' ? zahl(d.anzahl, 'Aufgabe', 'Aufgaben') : akt === 'woche_bestaetigt' ? zahl(d.anzahl, 'Schicht', 'Schichten') : akt === 'notifications_gesendet' ? `${d.anzahl} Meldungen` : ''
      if (akt === 'schicht_zugewiesen' || akt === 'schicht_entfernt') extra = d.funktion || ''
      if (akt === 'aenderung_uebertragen' && Array.isArray(d.nach)) extra = 'auf ' + zahl(d.nach.length, 'Tag', 'Tage')
      if (akt === 'unterkunft_entscheidung_festgehalten' && d.von) wann = d.bis ? `${de(d.von)} bis ${de(d.bis)}` : `ab ${de(d.von)}`
      if (akt === 'client_fehler') wort = wort || 'Fehler im Browser'
      e.text = wort + [wo ? `: ${wo}` : '', wann ? `${wo ? ', ' : ': '}${wann}` : '', extra ? `${wo || wann ? ', ' : ': '}${extra}` : ''].join('')
      const person = pid ? MA.get(String(pid)) || null : null
      if (person && akt !== 'mitarbeiter_geaendert') e.person = person
      if (pid) e.personId = pid
      e.wer = glocke ? null : ohneAdresse(z.akteur); e.text = ohneAdresse(e.text); if (glocke) e.geschuetzt = true
      if (wo) e.baustelle = wo; if (tag) e.tag = tag; if (woche) e.kw = kw(woche)
      if (b != null && ti != null && m && m === montag && ti < 7) e.objekt = `schicht:${b}-${ti}`
      else if (dom === 'kraftstoff' && typeof ref === 'string' && /^[0-9a-f-]{36}$/.test(ref)) e.objekt = `anfrage:${ref}`
      else if (dom === 'unterkunft' && wo) e.objekt = `unterkunft:${wo}`
    }
    const kor = lohn ? null : korrekturAus(z, { tag: e.tag || null, am: berlinZeit(t).datum }); if (kor) e.korrektur = kor
    const dt = berlinZeit(t).datum, g = tage[dt] ||= { n: 0, je: {} }; g.n++; plus1(g.je, e.nach); plus1(zaehl.art, e.art); plus1(zaehl.nach, e.nach); plus1(zaehl.profil, e.profil); aus.push(e)
  }
  return { von: aus.length ? aus[0].t : null, bis: aus.length ? aus[aus.length - 1].t : null, anzahl: aus.length, tage, zaehl, ereignisse: aus }
}

export const teil = {
  name: 'verlauf', behaelt: true, braucht: ['Q', 'ST', 'IQ'], liefert: ['VERLAUF'], tabellen: ['event_log', 'uhr'],   // Plan und Stammdatei kommen durch Q und ST
 
  async rechne(K) {
    const [{ tabelleLesen }, { verlaufGanzAus }, { aktionWort, berlinZeit }, { kwVon }] = await Promise.all([import('../../../../lib/verlaufTabelle.js'), import('../../../../lib/verlaufGanzAus.js'), import('../../../planspiel1215/lesen/fil.js'), import('../kontext.js')])
    if (verlaufGanzAus()) throw new Error('Der Verlauf ist in der App ausgeschaltet')
    const { eintraege, abgeschnitten } = await tabelleLesen({ max: MAX })
    const l = (K.Q.leitstand || {}).weeks
    return { VERLAUF: { stand: new Date(K.jetzt).toISOString(), quelle: 'Verlauf der App', abgeschnitten: !!abgeschnitten, ...verlaufForm(eintraege.reverse(), { wochen: l || [], mitarbeiter: K.IQ.stammdatenMitarbeiter || K.ST.mitarbeiter || [], montag: K.montag }, { aktionWort, berlinZeit, kwVon }) } }
  },
}
