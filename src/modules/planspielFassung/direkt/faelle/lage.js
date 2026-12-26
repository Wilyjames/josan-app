// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT · LA LAGE D'UN CAS (C2-INFO-FAELLE, 23.12.2026). PUR : rien n'est lu, tout vient de ce que le passage a déjà.
//  Sept réponses par cas (INFO-STANDARD.md), en allemand simple, au même endroit pour toutes les sortes :
//    was · wen · seit · bis · warum · folge · tun (avec wer) · quelle ; et versucht : ce qui a déjà été essayé.
//  Une réponse que l'app n'a pas se dit (« Grund nicht eingetragen ») et figure dans `fehlt`, avec le geste qui la complète : jamais vide, jamais devinée.
//  `ursache` : la clé pour regrouper. Deux cas avec la même clé ont la même cause (la même personne absente, le même véhicule arrêté).
//  Jamais ici : un montant, un motif d'absence, un mot médical (`rein`). Le passage est déjà lu avec les droits du profil ; ceci s'ajoute.
//  Heures : celle de Berlin. Aucune heure de lecture dans les textes : un passage qui ne trouve rien de neuf rend exactement la même Lage.
// ============================================================
import { FUNKTIONS_KATALOG } from '../../../../lib/funktionen.js'
import { berlin } from '../kontext.js'
import { treffpunktTeile } from '../../../../lib/treffpunkt.js'
import { AU, KONTAKT_DARF, PRIVAT, nurName } from '../../../../lib/planAuskunft1223.js'
import { L, isoAusDe, komma, mz, slug, tagPlus } from './hilfe.js'

/** Le profil de l'app, comme un humain le nomme. */
export const WER = Object.freeze({ einsatzleiter: 'Einsatzleitung', fuhrpark: 'Fuhrpark', verwaltung: 'Verwaltung', lnb: 'Leistungsnachweis-Büro', unterkunft: 'Unterkunft', material: 'Materiallager', mitarbeiter: 'die Person selbst', teamleiter: 'Teamleitung', projektmanager: 'Projektleitung', master: 'Administrator', lohn: 'Lohnbüro', kraftstoff: 'Kraftstoff-Büro', fahrgemeinschaft: 'Fahrgemeinschaft', chefin: 'Geschäftsführung', statistiker: 'Controlling', qm: 'Qualitätsmanagement' })
/** « 250 BAE » → « Bahnerder », « eine 100 SI » → « 1 × Sicherungsposten » : le code n'est que pour l'app. Le catalogue peut changer (Stammdaten) : relu à chaque fois. */
export function berufe(t) {
  if (!/\b\d{3} \p{Lu}/u.test(t)) return t
  let x = t; for (const f of [...FUNKTIONS_KATALOG].sort((a, b) => b.kuerzel.length - a.kuerzel.length)) { const k = `${f.code} ${f.kuerzel}`; if (x.includes(k)) x = x.replace(new RegExp(`(\\bein(?:e|en|em|er)? )?${k.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}(?![\\p{L}\\d])`, 'gu'), (m, ein) => `${ein ? '1 × ' : ''}${f.name}`) }
  return x
}
export const GRUND_VERDECKT = 'Der Grund wird hier nicht gezeigt.'
/** Une phrase sans montant ni motif privé ; `null` quand il ne reste rien. */
export function rein(t) {
  const x = String(t ?? '').replace(/\s+/g, ' ').trim(); if (!x) return null
  if (PRIVAT.test(x) || AU.test(x)) return GRUND_VERDECKT
  return /€|\bEuro\b|\bEUR\b/.test(x) ? null : berufe(x)
}
export { KONTAKT_DARF, nurName }
const punkt = (t) => (/[.!?]$/.test(t) ? t : t + '.'), klein1 = (t) => t.charAt(0).toLowerCase() + t.slice(1), de = (t) => t.split('-').reverse().join('.')
/** Les questions dont la réponse peut manquer dans l'app : la phrase qui le dit, et le nom de ce qui manque. */
const FEHLT = { seit: ['Seit wann, ist nicht eingetragen', 'Beginn'], bis: ['Keine Frist eingetragen', 'Frist'], warum: ['Grund nicht eingetragen', 'Grund'], tun: ['Kein fertiger Schritt in der App', 'nächster Schritt'] }

const ohneNachweis = 'Dann gibt es auch keinen Leistungsnachweis.'
/**
 * Par sorte. `schicht` : le temps du cas est celui de ses Schichten · `ersatz` : le geste est un remplaçant · `quelle` · `regel` : la règle du Zwilling qui le mesure ·
 * `neu` : pas de Frist dans l'app, c'est le jour d'arrivée qui range le cas (aujourd'hui : heute ; avant : diese Woche, tant que personne n'a décidé) ·
 * `wen(x)` : [combien, un, plusieurs] derrière le titre · `folge(std, x)` : ce qui arrive si personne ne fait rien · `ursache(x)` : la clé de regroupement.
 */
/** Regel des Chefs (23.12.) : ohne Sperre kein Blockieren. Ohne Sperre ist ein fehlender oder abgelaufener Nachweis eine Erinnerung. */
const sperreSatz = (s) => (!s ? null : s.ja === false ? 'Erinnerung: Die Person bleibt einsetzbar, für diesen Nachweis gilt keine Sperre.' : s.ja == null ? 'Ob für diesen Nachweis eine Sperre gilt, ist nicht gelesen.' : null)
const SORTEN = {
  'Niemand eingeteilt': { schicht: 1, ersatz: 1, quelle: 'Wochenplan', folge: (h) => `${h ? `${h} fallen aus` : 'Die Schicht fällt aus'}. ${ohneNachweis}`, ursache: (x) => `besetzung:${slug(x.f.baustelle)}` },
  'Stelle unbesetzt': { schicht: 1, ersatz: 1, quelle: 'Wochenplan', folge: (h) => `Das Team ist nicht vollständig${h ? `: ${h} fallen aus` : ''}.`, ursache: (x) => `besetzung:${slug(x.f.baustelle)}` },
  'Kein passendes Fahrzeug': { schicht: 1, quelle: 'Wochenplan und Fuhrpark', folge: (h) => `Das Team kommt nicht zur Baustelle${h ? `: ${h} sind in Gefahr` : ''}.`, ursache: (x) => `fahrzeug:${slug(x.f.baustelle)}` },
  'Pflicht vor dem Einsatz': { schicht: 1, eigen: 1, quelle: 'Personalakte und Wochenplan', regel: ['pflicht_vor_einsatz'], wen: (x) => [L(x.f.eintraege).length, 'Person betroffen', 'Personen betroffen'], folge: (h, x) => sperreSatz(x.f.sperre) || `Ohne den Nachweis darf die Person nicht arbeiten${h ? `: ${h} sind in Gefahr` : ''}.`, ursache: (x) => `nachweis:${x.f.personId || 'ohne'}` },
  'Nachweis abgelaufen': { schicht: 1, eigen: 1, quelle: 'Personalakte', regel: ['nachweis_laeuft_ab'], ab: 1, wen: (x) => [L(x.f.eintraege).length, 'Nachweis abgelaufen', 'Nachweise abgelaufen'], folge: (h, x) => (x.f.zustand === 'blockiert' && !(x.f.sperre && x.f.sperre.ja === false) ? `Ohne gültigen Nachweis darf die Person nicht arbeiten${h ? `: ${h} sind in Gefahr` : ''}.` : sperreSatz(x.f.sperre) || (x.f.sperre && x.f.sperre.ja ? `Mit der Sperre ist die Person nicht einsetzbar${L(x.f.sperre.fuer).length ? ` als ${x.f.sperre.fuer.join(', ')}` : ''}. Diese Woche trifft das keine Schicht.` : 'Diese Woche hält er keine Schicht auf. Er bleibt abgelaufen, bis ein neuer hinterlegt ist.')), ursache: (x) => `nachweis:${x.f.personId || 'ohne'}` },
  'Zusage fehlt': { schicht: 1, tun: (x) => (x.f.person ? `Bei ${x.f.person} nachfragen${L(x.f.personen).length > 1 ? `, dann bei ${mz(L(x.f.personen).length - 1, 'weiteren Person', 'weiteren Personen')}` : ''}` : null), quelle: 'Bestätigungen der Woche', regel: ['schicht_unbestaetigt'], wen: (x) => [L(x.f.personen).length, 'Person ohne Antwort', 'Personen ohne Antwort'], folge: (h) => `Ohne Antwort weiß niemand, ob das Team kommt${h ? `: ${h} sind nicht sicher` : ''}.`, ursache: () => 'zusage:woche' },
  'Zusage abgelehnt': { schicht: 1, ersatz: 1, quelle: 'Bestätigung der Person', folge: (h) => `Ohne Ersatz ${h ? `fallen ${h}` : 'fällt die Schicht'} aus. ${ohneNachweis}`, ursache: (x) => `person:${x.f.personId}` },
  'Absage gemeldet': { schicht: 1, ersatz: 1, quelle: 'Nachricht der Person', folge: (h) => `Der Plan rechnet weiter mit der Person. Ohne Ersatz ${h ? `fallen ${h}` : 'fällt die Schicht'} aus.`, ursache: (x) => `person:${x.f.personId}` },
  'TÜV abgelaufen': { schicht: 1, ab: 1, quelle: 'Fuhrpark', regel: ['fahrzeug_tuev_laeuft_ab'], folge: (h) => (h ? `Das Fahrzeug darf nicht fahren: ${h} hängen nur an ihm.` : 'Das Fahrzeug darf nicht fahren. Diese Woche hängt keine Schicht nur an ihm.'), ursache: (x) => x.f.objekt },
  'Fahrzeug benötigt': { schicht: 1, quelle: 'Wochenplan (Auto-Bedarf)', regel: ['fahrzeug_bedarf'], folge: (h) => `Ohne Fahrzeug braucht die Person eine Mitfahrt${h ? `, sonst fallen ${h} aus` : ''}.`, ursache: (x) => `person:${x.f.personId}` },
  'Panne oder Schaden': { quelle: 'Rückgabeprotokoll und Ablauf', folge: (h, x) => (x.s.length ? `${mz(x.s.length, 'Schicht rechnet', 'Schichten rechnen')} diese Woche mit dem Fahrzeug.` : `Diese Woche braucht es keine Schicht. Der Schaden bleibt, bis ${x.f.ablauf ? 'der Schritt' : 'die Reparatur'} erledigt ist.`), ursache: (x) => x.f.objekt || 'fahrzeug:ohne' },
  'Leistungsnachweis fehlt': { quelle: 'Leistungsnachweise der Woche', regel: ['ln_fehlt'], wen: (x) => [L(x.f.eintraege).length, 'Schicht ohne Nachweis', 'Schichten ohne Nachweis'], folge: (h) => `Ohne Nachweis gibt es keine Rechnung${h ? `: ${h} warten` : ''}.`, ursache: () => 'nachweis:woche' },
  'Leistungsnachweis zu prüfen': { quelle: 'Rücklauf der Leistungsnachweise', regel: ['ln_ruecklauf_zu_pruefen'], wen: (x) => [L(x.f.eintraege).length, 'Rücklauf wartet', 'Rückläufe warten'], folge: () => 'Die Rechnung wartet, bis der Nachweis angenommen ist.', ursache: () => 'ruecklauf:annahme' },
  'Schicht nicht beendet': { quelle: 'Durchführung', regel: ['schicht_offen'], wen: (x) => [L(x.f.eintraege).length, 'Schicht ohne Ende', 'Schichten ohne Ende'], folge: () => 'Ohne das Ende gibt es keine Ist-Zeit und keinen Leistungsnachweis.', ursache: () => 'feierabend:fehlt' },
  'Antrag offen': { schicht: 1, tun: (x) => `Über den Antrag entscheiden${x.f.person ? ` und ${x.f.person} antworten` : ''}`, quelle: 'Antrag der Person', regel: ['abwesenheit_offen'], getan: /^Gestellt am/, warum: 'Der Antrag ist gestellt, noch niemand hat entschieden.', wen: (x) => [L(x.f.eintraege).length, 'Antrag ohne Antwort', 'Anträge ohne Antwort'], folge: (h, x) => (x.s.length ? `Die Person steht weiter im Plan${h ? `: ${h} sind nicht sicher` : ''}.` : 'Diese Woche ist keine Schicht betroffen. Die Person wartet auf die Antwort.'), ursache: (x) => `person:${x.f.personId || 'ohne'}` },
  Unterkunft: { quelle: 'Entscheidungen zur Unterkunft', wen: (x) => [L(x.f.eintraege).filter((q) => String(q.neben).startsWith(String(x.f.baustelle))).length, 'Person ohne Bett', 'Personen ohne Bett'], folge: (h) => `Ohne Bett muss das Team jeden Tag fahren${h ? `: ${h} hängen daran` : ''}.`, ursache: (x) => `bett:${slug(x.f.baustelle)}` },
  'Material nicht bereit': { schicht: 1, quelle: 'Wochenplan und Lager', regel: ['material_nicht_bereit'], wen: (x) => [L(x.f.eintraege).length, 'Material nicht ausgegeben', 'Materialien nicht ausgegeben'], folge: () => 'Das Team arbeitet ohne dieses Material, die Ausrüstung ist nicht nachgewiesen.', ursache: (x) => `material:${slug(String(x.f.titel).replace(/^.*?: /, '').replace(/ ist nicht bereit$/, ''))}` },
  Planänderung: { tun: () => 'Jedes geänderte Projekt öffnen und Fahrt, Bett, Material und Fahrzeug mit dem neuen Plan vergleichen', quelle: 'Wochenplan nach dem Senden', regel: ['planaenderung'], wen: (x) => [L(x.f.eintraege).length, 'Projekt', 'Projekte'], folge: () => 'Fahrt, Bett, Material und Fahrzeug gehören vielleicht noch zum alten Plan.', ursache: () => 'plan:geaendert' },
  'Tankbeleg fehlt': { quelle: 'Kraftstoff', regel: ['beleg_fehlt'], wen: (x) => [L(x.f.eintraege).length, 'Tankung ohne Beleg', 'Tankungen ohne Beleg'], folge: () => 'Ohne Beleg lässt sich die Tankung nicht abschließen, das Geld bleibt ungeklärt.', ursache: () => 'tankbeleg:fehlt' },
  'Tankanfrage offen': { quelle: 'Anfrage der Person', regel: ['kraftstoff_offen'], getan: /^Angefragt am/, wen: (x) => [L(x.f.eintraege).length, 'Anfrage wartet', 'Anfragen warten'], folge: () => 'Ohne Antwort fährt die Person ohne Tankgeld los.', ursache: () => 'tankanfrage:entscheidung' },
  'Rechnung fehlt': { quelle: 'Leistungsnachweise, Haken „Rechnung“', regel: ['rechnung_fehlt'], wen: (x) => [L(x.f.eintraege).length, 'Baustellen-Woche ohne Rechnung', 'Baustellen-Wochen ohne Rechnung'], folge: () => 'Diese Arbeit ist geleistet und noch nicht abgerechnet.', ursache: () => 'rechnung:fehlt' },
  'Aufgabe überfällig': { quelle: 'Aufgaben', regel: ['aufgabe_ueberfaellig'], wen: (x) => [L(x.f.eintraege).length, 'Aufgabe', 'Aufgaben'], folge: (h, x) => (L(x.f.folgen).find((q) => q.ort === 'zwilling') || {}).was || 'Die Aufgaben bleiben liegen, bis sie jemand erledigt meldet.', ursache: () => 'aufgabe:ueberfaellig' },
  'Stunden ohne LV-Position': { tun: () => 'Nachtrag erfassen: Menge und Preis für diese Stunden eintragen', quelle: 'Leistungsnachweise und Leistungsverzeichnis', regel: ['stunden_ohne_lv'], wen: (x) => [L(x.f.eintraege).length, 'Funktion ohne Position', 'Funktionen ohne Position'], folge: () => 'Ohne Position lassen sich diese Stunden nicht abrechnen.', ursache: (x) => x.f.objekt || 'projekt:ohne' },
  'Dokument-Auffälligkeit': { quelle: 'Datencenter', regel: ['dokument_auffaelligkeit'], wen: (x) => [L(x.f.eintraege).length, 'Dokument', 'Dokumente'], folge: () => 'Es kann die falsche Fassung benutzt werden.', ursache: () => 'dokument:fassung' },
  'Neuer Auftrag': { neu: 1, tun: () => 'Projekt öffnen und entscheiden, ob der Auftrag machbar ist', quelle: 'Projekte', regel: ['neuer_auftrag'], wen: (x) => [L(x.f.eintraege).length, 'neuer Auftrag', 'neue Aufträge'], folge: () => 'Die Baustelle ist zum Start nicht vorbereitet: Plan, Material und Unterkunft fehlen dann.', ursache: () => 'auftrag:neu' },
  'Rolle ohne Recht': { quelle: 'Rechte der Konten', regel: ['traeger_ohne_recht'], wen: (x) => [L(x.f.eintraege).length, 'Rolle', 'Rollen'], folge: () => 'Kommt ein Schritt zu diesen Rollen, bleibt er liegen.', ursache: () => 'recht:fehlt' },
}
const VERSUCH = /erinner|mahn|nachgefasst|vergeben:|ablauf gestartet|angefragt|benachrichtigt/i, WEG = /entfernt|abgelehnt|abgesagt|abwesend/i

/**
 * Le constructeur pour un passage. `jetzt` en ms ; `welt` : le monde du calcul (Schichten et équipes) ou null ; `wk` : le nom de la semaine ;
 * `plan(b, d)` : le jour du Wochenplan ({ tp, ap }) ou null ; `fakten` : les faits du Zwilling ; `objekte` : Map id → objet des maisons. Ce qui manque est `null` : la Lage dit alors moins, jamais faux.
 */
export function lageBauer({ jetzt, heute, sonntag, wk = null, welt = null, fakten = null, objekte = new Map(), plan = null, profil = null }) {
  const min = jetzt / 60000, morgen = tagPlus(heute, 1), eng = new Map(L(welt && welt.engagements).map((e) => [e.engagementId, e])), team = new Map(), jeRegel = new Map(), merk = new Map()
  for (const z of L(welt && welt.personal && welt.personal.zuteilungen)) { if (!team.has(z.engagementId)) team.set(z.engagementId, new Set()); team.get(z.engagementId).add(z.ressourceId) }
  for (const x of L(fakten)) { if (!jeRegel.has(x.regel)) jeRegel.set(x.regel, []); jeRegel.get(x.regel).push(x) }
  const ort = (ms) => { if (!merk.has(ms)) merk.set(ms, berlin(ms)); return merk.get(ms) }, tagWort = (t) => (t === heute ? 'heute' : t === morgen ? 'morgen' : de(t))
  /** Un instant (ISO avec zone, ou ms) → « heute, 05:12 Uhr ». Un jour seul reste un jour. */
  const wann = (t) => { if (typeof t === 'string' && /^\d{4}-\d\d-\d\d$/.test(t)) return tagWort(t); const ms = typeof t === 'number' ? t : Date.parse(t); if (!Number.isFinite(ms)) return null; const b = ort(ms); return b.uhr === '00:00' ? tagWort(b.tag) : `${tagWort(b.tag)}, ${b.uhr} Uhr` }
  const amTag = (w) => (/^\d/.test(w) ? 'am ' + w : w)

  return function lageVon(f) {
    const zu = f.zustand === 'geschlossen', S = SORTEN[f.sorte] || { quelle: 'die App', folge: () => null, ursache: () => slug(f.sorte) }, wer = WER[f.traegerRolle] || WER[f.zustaendig] || null
    if (zu) return { was: rein(f.titel), wen: 'Lohnbereich', seit: 'geschlossen', bis: 'geschlossen', warum: 'Der Lohn bleibt beim Lohnbüro.', folge: 'Hier ist nichts zu tun.', tun: 'Nichts: das Lohnbüro arbeitet daran.', wer, quelle: 'Lohnbereich, nur die Zahl', versucht: null, dringend: 4, ursache: 'lohn', seitUm: null, bisUm: null, zahl: { schichten: null, personen: null, std: null }, geste: null, ziel: null, vorort: null, fehlt: [] }
    const ids = [...new Set([f.objekt, ...L(f.objekte)].map((o) => /^schicht:(\d+)-(\d+)$/.exec(String(o || ''))).filter(Boolean).map((m) => `${wk}|${m[1]}|${m[2]}`))]; if (!ids.length && S.schicht) ids.push(...L(f.rechnung && f.rechnung.ids).filter((id) => eng.has(id)))   // une Schicht de la semaine prochaine n'a pas d'objet dans les maisons : le cas la nomme avec sa semaine
    const s = ids.map((id) => eng.get(id)).filter(Boolean).sort((a, b) => a.segment.von - b.segment.von)
    const x = { f, s: ids }, o = objekte.get(f.objekt) || null, ev = L(f.ereignisse).filter((e) => e && e.t && e.text), fk = S.regel ? S.regel.flatMap((r) => jeRegel.get(r) || []) : [], fakt = fk.find((q) => q.erste_am === f.seit) || null, std = typeof f.stunden === 'number' && f.stunden > 0 ? `${komma(f.stunden)} Std.` : null
    const laeuft = S.schicht ? s.find((e) => e.segment.von <= min && e.segment.bis > min) : null, kommt = S.schicht ? s.find((e) => e.segment.von > min) : null, fehlt = [], geste = L(f.gesten).find((g) => g && g.name) || null
    const nein = (k, satz = FEHLT[k][0]) => { fehlt.push({ frage: k, was: FEHLT[k][1], geste: geste ? geste.name : null, ziel: (geste && geste.ziel) || null }); return satz }

    // wen : la personne que le cas nomme déjà, le nombre de la liste, les Schichten et l'équipe
    const leute = S.schicht && s.length ? new Set(s.flatMap((e) => [...(team.get(e.engagementId) || [])])).size : null, je = S.wen ? S.wen(x) : null
    const wen = [f.person ? rein(f.person) : null, je && je[0] && !(f.person && je[0] === 1) ? mz(...je) : null, ids.length && (S.schicht || !je) ? mz(ids.length, 'Schicht', 'Schichten') : null, leute ? `${mz(leute, 'Person', 'Personen')} eingeteilt` : S.schicht && s.length ? 'niemand eingeteilt' : null, f.baustelle && !String(f.titel).includes(f.baustelle) ? f.baustelle : null].filter(Boolean)

    // une place vide : seul un retrait ou un refus daté dit depuis quand et pourquoi ; un autre événement de la Schicht ne dit rien
    const platz = f.sorte === 'Niemand eingeteilt' || f.sorte === 'Stelle unbesetzt', letzter = platz ? [...ev].reverse().find((e) => WEG.test(e.text)) || null : null

    // seit : le vrai début si l'app le connaît (demande posée, papier expiré) ; sinon la première mesure, et c'est dit
    const gestellt = S.getan && o && o.fuenf && S.getan.test(String(o.fuenf.getan || '')) ? isoAusDe(o.fuenf.getan) : null, ende = S.ab ? (ev.find((e) => /abgelaufen/i.test(e.text) && e.wer !== 'Zwilling') || {}).t || (f.fristIso && f.fristIso.slice(0, 10) < heute ? f.fristIso.slice(0, 10) : null) : null
    const seitUm = gestellt || ende || (fakt && fakt.gemeldet_am) || (platz ? letzter && letzter.t : f.seit) || null, w = seitUm && wann(seitUm)
    const an = S.neu ? fk.map((q) => Date.parse(q.gemeldet_am || q.erste_am)).filter(Number.isFinite).sort((a, b) => a - b) : [], neuHeute = an.filter((t) => ort(t).tag === heute).length
    const seit = an.length ? `neu seit ${wann(an[0])}${neuHeute && neuHeute < an.length ? `, ${neuHeute} davon seit heute` : ''}` : !w ? nein('seit') : gestellt ? `gestellt ${amTag(w)}` : ende || f.seit !== (fakt && fakt.erste_am) ? `seit ${w}` : `gemeldet ${amTag(w)}`

    // bis : la dernière heure utile ; une Schicht commence, elle est la vraie limite, même quand la Frist du papier est passée
    let bisUm = null, bis
    if (laeuft) { const a = ort(laeuft.segment.von * 60000), b = ort(laeuft.segment.bis * 60000); bisUm = `${b.tag}T${b.uhr}`; bis = `Die Schicht läuft seit ${a.uhr} Uhr und endet ${b.tag === heute ? '' : tagWort(b.tag) + ' '}um ${b.uhr} Uhr` }
    else if (kommt) { const a = ort(kommt.segment.von * 60000); bisUm = `${a.tag}T${a.uhr}`; bis = `bis ${tagWort(a.tag)}, ${a.uhr} Uhr: dann beginnt die Schicht` }
    else if (f.fristIso) { const [t, u] = String(f.fristIso).split('T'); bisUm = f.fristIso; bis = t < heute ? `Die Frist war am ${de(t)}` : `bis ${tagWort(t)}${u ? `, ${u.slice(0, 5)} Uhr` : ''}` }
    else bis = f.fristText && f.fristText !== 'ohne Frist' ? `Frist: ${f.fristText}` : nein('bis')

    // warum : d'abord le fait daté qui a tout déclenché, puis la phrase de la règle
    const satz = S.warum || (f.blockGrund ? `Blockiert gemeldet: ${rein(f.blockGrund) || GRUND_VERDECKT}` : rein(f.ursache))
    const warum = letzter ? `${punkt(rein(letzter.text) || GRUND_VERDECKT)} Das war ${amTag(wann(letzter.t))}.` : !satz ? nein('warum') : platz && f.sorteId !== 'abwesend' ? `${punkt(satz)} ${nein('warum', 'Im Verlauf steht nicht, warum.')}` : punkt(satz)

    // tun : UN geste, le plus prêt : le remplaçant que le calcul propose, sinon la première option nommée, sinon le premier geste de l'app
    const er = f.ersatz && f.ersatz.geprueft ? f.ersatz : null, p = S.ersatz && er ? L(er.personen).find((q) => q.person && q.stand === 'vorgeschlagen') || L(er.personen).find((q) => q.person) : null, op = L(f.optionen)[0] || null, hier = op ? op.gerettet - (op.vorherOffen || 0) : 0, hilft = hier > 0.04 && !(typeof f.stunden === 'number' && f.stunden > 0 && hier > f.stunden + 0.05) && (!p || L(op.schritte).some((q) => q.personId === p.personId || L(q.personen).some((y) => y.personId === p.personId))) ? `, rettet ${komma(hier)} Std.` : ''
    let tun = S.tun ? S.tun(x) : null
    const stellen = typeof f.offeneStellen === 'number' && f.offeneStellen > 0 ? f.offeneStellen : 0, ohnePlan = S.ersatz && er && er.moeglich > 0 && !L(f.optionen).length   // des personnes peuvent venir, mais aucun plan complet n'existe : dit une seule fois, partout pareil
    if (tun) { /* la règle de la sorte le dit déjà */ } else if (ohnePlan && stellen) tun = `Ersatz auswählen: ${stellen === 1 ? 'Es fehlt 1 Person' : `Es fehlen ${stellen} Personen`}, ${mz(er.moeglich, 'Person dürfte', 'Personen dürften')} einspringen`   // JUMEAU-3 (25.12.2026) : on sait combien de places sont vides ; « damit nicht vollständig » contredisait le bouton « … einsetzen »
    else if (ohnePlan) tun = `Ersatz selbst suchen: Der Rechner findet keinen vollständigen Plan. ${mz(er.moeglich, 'Person dürfte', 'Personen dürften')} einspringen, das Team wird damit aber nicht vollständig`
    else if (p) { const g0 = rein(L(p.gruende)[0]), g = g0 === GRUND_VERDECKT ? 'die Verfügbarkeit' : g0; tun = `Ersatz anfragen: ${p.person}${p.funktion ? ` (${berufe(p.funktion)})` : ''}${g ? `, noch zu klären: ${klein1(g).replace(/\.$/, '')}` : ', nichts steht dagegen'}${hilft}` }
    else if (S.ersatz && er && !er.moeglich) { const [g] = Object.entries(er.warumNicht || {}).sort((a, b) => b[1] - a[1])[0] || [], r = rein(g); tun = `Ersatz selbst suchen: von ${mz(er.geprueft, 'geprüfter Person', 'geprüften Personen')} passt niemand${r && r !== GRUND_VERDECKT ? `, meist: ${klein1(r).replace(/\.$/, '')}` : ''}` }
    else if (op && rein(op.titel) && !S.ersatz && !(S.eigen && geste)) tun = `${rein(op.titel)}${hilft}`
    else if (geste) tun = geste.name
    else { const j = L(f.ablauf && f.ablauf.schritte).find((q) => q.stand === 'jetzt'); tun = j ? j.titel : nein('tun') }

    // versucht : ce que l'historique et le calcul savent déjà
    const v = [...ev].reverse().find((e) => VERSUCH.test(e.text)), vs = [v && rein(v.text) !== GRUND_VERDECKT && rein(v.text) ? `${rein(v.text)}, ${wann(v.t)}${v.wer ? (v.wer === 'Zwilling' ? ', durch den Zwilling' : `, durch ${v.wer}`) : ''}` : null, S.ersatz && er ? `${mz(er.geprueft, 'Person', 'Personen')} geprüft, ${ohnePlan && !stellen ? 'kein vollständiger Plan gefunden' : er.moeglich ? `${er.moeglich} möglich` : 'keine möglich'}` : null].filter(Boolean)

    // vorort : où et chez qui se présente l'équipe, pour la Schicht qui compte (en cours, sinon la prochaine)
    const e0 = laeuft || kommt, tagP = e0 && plan && e0.engagementId.startsWith(`${wk}|`) ? plan(...e0.engagementId.split('|').slice(-2).map(Number)) : null, tp = tagP && treffpunktTeile(tagP.tp), treff = tp && (tp.text ? rein(tp.text) : tp.url ? 'Karte im Plan' : null)
    const vorort = tagP ? { treffpunkt: treff === GRUND_VERDECKT ? 'steht im Plan' : treff || 'Treffpunkt nicht eingetragen', kontakt: KONTAKT_DARF.includes(profil) ? nurName(tagP.ap) || 'Ansprechpartner nicht eingetragen' : null } : null

    // quelle : la maison, et l'heure de ce qui y a été vu
    const zuletzt = letzter ? `Verlauf, ${wann(letzter.t)}` : fakt ? `zuletzt bestätigt ${wann(fakt.letzte_am)}` : ev.length ? `letzter Eintrag ${wann(ev[ev.length - 1].t)}` : null
    // une échéance commencée mais pas finie (un lit pour cette nuit) reste à sauver aujourd'hui
    const tag = f.bisIso && bisUm && bisUm.slice(0, 10) <= heute && f.bisIso >= heute ? heute : bisUm && bisUm.slice(0, 10), anfang = kommt && ort(kommt.segment.von * 60000), bald = kommt && (kommt.segment.von <= min + 720 || (anfang.tag === morgen && anfang.uhr < '12:00'))   // demain avant midi : le bureau ferme ce soir, c'est aujourd'hui qu'il faut agir
    const titel = rein(f.titel)
    return { was: titel && titel !== GRUND_VERDECKT ? titel : [f.baustelle, f.sorte].filter(Boolean).join(': '), wen: wen.join(' · ') || 'Keine Person und keine Schicht genannt', seit, bis, warum, folge: S.folge(std, x) || 'Die Folge ist nicht gerechnet.', tun, wer: f.zustaendig === 'mitarbeiter' && f.person ? f.person : wer || 'niemand eingetragen', quelle: [f.quelle || S.quelle, zuletzt].filter(Boolean).join(' · '), versucht: vs.length ? vs.join('. ') + '.' : 'Im Verlauf steht noch kein Versuch.',
      dringend: laeuft ? 1 : bald || tag === heute ? 2 : tag ? (tag <= sonntag ? 3 : 4) : neuHeute ? 2 : an.length ? 3 : 4, ursache: S.ursache(x) || slug(f.sorte), seitUm, bisUm, vorSchicht: !laeuft && !!kommt, zahl: { schichten: ids.length || null, personen: leute, std: f.stunden > 0 ? f.stunden : null }, geste: geste ? geste.name : null, ziel: (geste && geste.ziel) || null, vorort, fehlt }
  }
}
