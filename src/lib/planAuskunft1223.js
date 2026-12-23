// ============================================================
//  C2-ANSCHLUSS-PLAN, 23.12.2026 : CE QUE LE WOCHENPLAN SAIT D'UNE SCHICHT, prêt à lire. PUR : rien n'est lu, tout vient du Kasten et de son jour.
//  Treffpunkt, Ansprechpartner (le nom, jamais le numéro), Hinweise, Bemerkungen, Arbeit, Auftrag, SAP… : une ligne par réponse, l'essentiel d'abord.
//  Les règles de la Lage d'un cas (planspielFassung/direkt/faelle/lage.js) sont ici, une seule fois : elle les importe.
//
//  UNE NOTE LIBRE peut porter le motif d'une absence. Elle ne se montre que si elle parle sûrement du travail : un mot du travail, aucun mot privé,
//  aucune personne nommée, aucun montant. Dans le doute : « Notiz im Plan, öffnen », avec le lien vers la Schicht. Jamais le texte « au cas où ».
// ============================================================
import { treffpunktTeile, treffpunktOhneWort } from './treffpunkt.js'

const txt = (v) => String(v ?? '').replace(/\s+/g, ' ').trim(), liste = (v) => (Array.isArray(v) ? v : [])
export const PRIVAT = /krank|medizin|\barzt|ärztlich|attest|diagnos|schwanger|mutterschutz|elternzeit|\breha\b|unfall|urlaub|therap|operation|\bpflege/i, AU = /(^|[^\p{L}])AU(?![\p{L}])/u
/** L'Ansprechpartner est un contact du client : seulement pour les profils dont les écrans (Einsatzsteuerung, Leistungsnachweise) le montrent, et jamais son numéro ni son adresse. */
export const KONTAKT_DARF = Object.freeze(['chefin', 'master', 'einsatzleiter', 'lnb'])
/** Le nom seul, sans téléphone ni e-mail ; `null` : rien d'inscrit. */
export function nurName(t) {
  const x = String(t ?? '').trim(); if (!x) return null
  const n = x.replace(/\S*@\S*/g, ' ').replace(/\+?\d[\d\s/().-]*/g, ' ').replace(/\b(tel|telefon|mobil|handy|mail|e-mail)\b\.?:?/gi, ' ').replace(/[·|,;:()]+/g, ' ').replace(/\s+/g, ' ').replace(/^[\s-]+|[\s-]+$/g, '')
  return /\p{L}{2}/u.test(n) ? n : 'steht im Plan'
}

/** Un numéro de téléphone (0… ou +49…, sept chiffres et plus) et une adresse e-mail sortent de tout texte ; une date, une heure, un kilomètre ou un numéro d'Auftrag restent. */
const TEL = String.raw`(?:(?:\+|00)\d[\d\s/().-]{6,}\d|0[1-9]\d{1,4}[\s/.-]*\d[\d\s/-]{4,}\d)`, NUMMER = new RegExp(String.raw`(^|[^\d\p{L}-])(?:\(\s*${TEL}\s*\)|${TEL})`, 'gu')
export const ohneNummer = (t) => txt(txt(t).replace(/\S+@\S+/g, ' ').replace(NUMMER, '$1').replace(/\b(tel|telefon|mobil|handy|e-?mail)\b\.?:?(?=\s*([,;·)]|$))/gi, ' ').replace(/\(\s*\)/g, ' ').replace(/\s+([,;.)])/g, '$1').replace(/[\s,;·:(-]+$/g, ''))

const PRIVAT_NOTIZ = /fehlzeit|fehlt|abwesen|abgesagt|absage|abgemeldet|sagt ab|verhinder|kommt nicht|kann nicht|erscheint nicht|nicht erschienen|verspät|ausfall|ersatz für|vertret|frei(e[rnm]?)? tag|\bfrei\b|privat|famili|\bkind|\bfrau hat|ehefrau|ehemann|\bmutter\b|\bvater\b|beerdigung|todesfall|trauer|hochzeit|geburt|gericht|polizei|\bhaft|alkohol|drogen|abmahn|kündig|gekündigt|lohn|gehalt|vorschuss|\btermin\b|behörde|ausländeramt|jobcenter|quarant|corona|covid|\bgrippe|schmerz|verletz|\bops?\b|klinik|spital|zahn|psych|gesund|wohnt|wohnung|zuhause|zu hause|privatadresse/i
const GELD = /€|\bEuro\b|\bEUR\b/
const PERSON = /(^|[^\p{L}])([Hh]errn?|[Hh]r\.?|[Ff]rau|[Ff]r\.|[Kk]ollegen?|[Kk]ollegin)\s+\p{Lu}/u
const ARBEIT = /material|schlüssel|zugang|(^|[^\p{L}])(tor|psa|gleis\p{L}*|weichen?|funk|gsm|km|bü|fdl|sas|rwa|la|ofl|büp|sipla|betra|sakra|lkw)(?![\p{L}])|helm|weste|schranke|absperr|sperrung|sperrpause|einweisung|unterweisung|unterlage|treffpunkt|parkplatz|parken|anmeld|sicherung|posten|bahnsteig|strecke|maschine|bagger|werkzeug|atws|liefer|mitbringen|lager|anfahrt|zufahrt|einfahrt|stellwerk|bahnhof|leistungsnachweis|baustelle|container|signal|oberleitung|kabel|schotter|vegetation|rückschnitt|bohr|vermess|abnahme|bauleit|warn|lärm|beleuchtung|licht|strom|regen|sturm|schnee|glätte/iu
const NAME_WORT = /\p{L}{3,}/gu

/** Le texte d'une note, ou `null` quand on ne peut pas dire sûrement qu'elle ne parle que du travail. `namen` : les noms des Mitarbeiter ; `null` = pas lus, donc rien n'est sûr. */
export function notizText(t, { namen = null, kontakt = false } = {}) {
  const x = ohneNummer(t)
  if (!x || !(namen instanceof Set) || PRIVAT.test(x) || AU.test(x) || PRIVAT_NOTIZ.test(x) || GELD.test(x) || !ARBEIT.test(x) || (!kontakt && PERSON.test(x))) return null
  return (x.match(NAME_WORT) || []).some((w) => namen.has(w.toLowerCase())) ? null : x
}
/** Les mots des noms des Mitarbeiter (Vorname et Nachname) ; `null` si la liste n'est pas lue. */
export const namenWorte = (mitarbeiter) => (Array.isArray(mitarbeiter) ? new Set(mitarbeiter.flatMap((m) => txt(m && m.name).toLowerCase().match(NAME_WORT) || [])) : null)

const kurz = (t, max = 220) => (t.length <= max ? t : t.slice(0, max).replace(/\s+\S*$/, '') + ' …')
export const NAME = Object.freeze({ treffpunkt: 'Treffpunkt', kontakt: 'Ansprechpartner vor Ort', hinweis: 'Hinweis aus dem Plan', bemerkung: 'Bemerkung der Einsatzleitung', arbeit: 'Arbeit', auftrag: 'Auftrag', sap: 'SAP-Nummer', projekt: 'Projektnummer', kunde: 'Kunde', betra: 'Betra', sipla: 'Sicherungsplan', unterlagen: 'Unterlagen' })
export const OEFFNEN = 'Notiz im Plan, öffnen'
const KRITISCH = (a, b) => (b.kritisch === true) - (a.kritisch === true)

/**
 * @param {object} b  le Kasten ; d : le jour 0..6
 * @param {object} o  profil ; namen (namenWorte) ; ziel : le lien vers la Schicht (null : ce profil n'ouvre pas le plan) ; vorbei : une Schicht faite ne réclame plus ce qui manque
 * @returns {{k:string, text:string, fehlt?:1, zu?:1, ziel?:string}[]}  `fehlt` : l'app ne l'a pas ; `zu` : pas pour ce profil, ou pas montré ici
 */
export function planAuskunft(b, d, { profil = null, namen = null, ziel = null, vorbei = false } = {}) {
  const day = liste(b && b.days)[d]; if (!day || typeof day !== 'object') return []
  const z = day.z && typeof day.z === 'object' ? day.z : {}, aus = [], darf = KONTAKT_DARF.includes(profil)
  const dazu = (k, text, mehr) => { if (text) aus.push({ k, text: kurz(text), ...mehr }) }

  // où et quand : le Treffpunkt tel qu'il est écrit ; l'heure de début se dit comme telle, jamais comme l'heure du rendez-vous
  const tp = treffpunktTeile(day.tp), ort = ohneNummer(treffpunktOhneWort(tp.text)), beginn = (/^\s*(\d{1,2})[:.](\d{2})/.exec(txt(day.uhrzeit)) || []).slice(1), adresse = ohneNummer(b.addr)
  const wo = [ort && (PRIVAT.test(ort) || AU.test(ort)) ? 'steht im Plan' : ort || (tp.url ? 'Karte im Plan' : ''), adresse && !ort.includes(adresse) ? `Adresse: ${adresse}` : ''].filter(Boolean).join(', ')
  if (ort || tp.url) dazu('treffpunkt', wo + (beginn.length && !/\d{1,2}[:.]\d{2}|\d\s*uhr/i.test(ort) ? `. Arbeitsbeginn ${beginn[0].padStart(2, '0')}:${beginn[1]} Uhr` : ''), (tp.url && !ort && ziel) || wo === 'steht im Plan' ? { ziel } : null)
  else if (!vorbei) dazu('treffpunkt', `nicht eingetragen${adresse ? `. Adresse der Baustelle: ${adresse}` : ''}`, { fehlt: 1 })

  // chez qui : le nom ; les contacts du Zusatz d'abord nommés par leur rôle
  const roh = [[txt(day.ap), ''], ...liste(z.kontakte).map((k) => [txt(k && k.name), /^einweisung/.test(txt(k && k.art)) ? 'Einweisung' : ''])].filter(([n]) => n)
  const leute = [...new Map(roh.map(([n, rolle]) => { const x = nurName(n); return [x.toLowerCase(), rolle ? `${x} (${rolle})` : x] })).values()]
  if (leute.length) dazu('kontakt', darf ? leute.join(', ') : 'für dein Profil nicht freigegeben', darf ? null : { zu: 1 })
  else if (!vorbei) dazu('kontakt', 'nicht eingetragen', { fehlt: 1 })

  // les notes : ce qui parle sûrement du travail ; le reste reste au plan
  const notizen = (k, l) => {
    const alle = l.map((x) => txt(x && (x.text || x.roh))).filter(Boolean), gut = [...new Set(alle.map((t) => notizText(t, { namen, kontakt: darf })).filter(Boolean))], zu = alle.filter((t) => !notizText(t, { namen, kontakt: darf })).length
    for (const t of gut.slice(0, 4)) dazu(k, t)
    const rest = zu + Math.max(0, gut.length - 4); if (rest) dazu(k, rest === 1 ? OEFFNEN : `${rest} Notizen im Plan, öffnen`, { zu: 1, ...(ziel ? { ziel } : {}) })
  }
  notizen('hinweis', liste(z.hinweise).filter(Boolean).slice().sort(KRITISCH)); notizen('bemerkung', liste(z.bemerkungen))

  // le travail et ses numéros
  const frei = (k, t) => { const x = ohneNummer(t); if (x) dazu(k, PRIVAT.test(x) || AU.test(x) || GELD.test(x) ? OEFFNEN : x, PRIVAT.test(x) || AU.test(x) || GELD.test(x) ? { zu: 1, ...(ziel ? { ziel } : {}) } : null) }
  frei('arbeit', z.artDerArbeit)
  dazu('auftrag', txt(day.anr)); dazu('sap', txt(day.sap)); dazu('projekt', txt(day.pnr)); frei('kunde', day.kunde); frei('betra', z.betra); frei('sipla', z.sipla); frei('unterlagen', z.unterlagen)
  return aus
}

/** Un texte écrit au bureau (tâche, objectif, compte rendu, dossier), sans numéro ni e-mail ; `null` : il touche à du privé (absence, santé, paie, montant), il reste à son écran. */
export function bueroText(t, max = 220) { const x = ohneNummer(t); return !x || PRIVAT.test(x) || AU.test(x) || PRIVAT_NOTIZ.test(x) || GELD.test(x) ? null : kurz(x, max) }
