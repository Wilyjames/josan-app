// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT · LES DROITS (C2-KONZEPT-RECHTE, 23.12.2026). PUR, sauf `sichtLesen` (une fonction serveur, lecture seule).
//  Aucune règle de droit n'est écrite ici : la base décide (RLS et portes), ce module dit ce qu'elle a décidé.
//  Trois choses que la page ne doit jamais confondre :
//    « für dein Profil nicht sichtbar »  la base refuse ce profil. Pas une panne, rien à réparer.
//    « nicht gelesen »                   la lecture est tombée. À relire.
//    « 0 »                               lu, et vraiment vide.
//  Une table que la RLS refuse ne rend PAS d'erreur, elle rend zéro ligne : c'est planspiel_lese_sicht_1223 qui le dit.
// ============================================================
export const NICHT_SICHTBAR = 'für dein Profil nicht sichtbar'
export const NICHT_GELESEN = 'nicht gelesen'
export const AUSGESCHALTET = 'ausgeschaltet'
export const SICHT_RPC = 'planspiel_lese_sicht_1223'

/** Qui ouvre la ville : la direction d'abord ; les 13 autres profils du bureau quand `alle` est vrai ; un Mitarbeiter jamais. */
export const LEITUNG = Object.freeze(['chefin', 'master'])
export const BUERO = Object.freeze(['teamleiter', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'projektmanager', 'lohn', 'kraftstoff', 'fuhrpark', 'verwaltung', 'material', 'lnb', 'qm'])
export const darfOeffnen = (profil, { alle = false } = {}) => LEITUNG.includes(profil) || (alle === true && BUERO.includes(profil))
/** La dernière lecture gardée : chaque compte du bureau a la sienne, sans les montants que son profil ne voit pas ; la base ne rend jamais celle d'un autre (20261223149000). */
export const darfAbgelegte = (profil) => LEITUNG.includes(profil) || BUERO.includes(profil)

/** Le nom qu'un humain donne à une source. */
export const WORTE = Object.freeze({
  plan_wochen: 'Wochenplan', schichten: 'Schichten', schicht_zeilen: 'Schichten', schicht_bestaetigungen: 'Bestätigungen', ist_zeiten: 'Ist-Zeiten', zeitbefunde: 'Zeitbefunde',
  event_log: 'Verlauf', kraftstoff_wochen: 'Kraftstoff', dispo_profile: 'Büro-Profile', papierkorb: 'Papierkorb', antraege_kv_eintraege: 'Anträge', unterkunft_entscheidungen: 'Entscheidungen zur Unterkunft',
  'app:stammdaten': 'Stammdaten', 'state:antraege': 'Anträge', 'state:msgs': 'Nachrichten', 'state:sonstige_antraege': 'Sonstige Anträge', 'state:fuhrpark': 'Fuhrpark', 'state:fuelreq': 'Kraftstoff-Anfragen', 'state:fuelwk': 'Kraftstoff',
  'state:verwaltung': 'Verwaltung', 'state:unterkunft_probleme': 'Probleme der Unterkunft', 'state:unterkunft': 'Unterkunft', 'state:dispoprofiles': 'Büro-Profile', 'state:finanzen': 'Finanzen', 'state:rechnreg': 'Rechnungen',
  'state:ist': 'Ist-Zeiten', 'state:ln': 'Leistungsnachweise', 'state:material': 'Material', 'state:projekte': 'Projekte', 'state:dokumente': 'Dokumente', 'state:projektierung_index': 'Sicherungspläne', 'state:koordination': 'Ziele und Aufgaben', 'state:notation': 'Notation', 'state:elkontrolle': 'Prüfung der Einsatzleitung', 'state:planungsfaelle': 'Planungsfälle', 'state:dossiers': 'Dossiers', 'state:akten': 'Aktennummern', 'state:eventlog': 'Verlauf', 'state:eventlog_stand': 'Verlauf',
  // fonctions serveur (refusées par un 42501 : voir refusHoeren)
  netz_eskalation_lesen: 'Eskalation', netz_profil_verteilung_lesen: 'Verteilung auf die Profile', netz_zwilling_verlauf: 'Verlauf des Zwillings', netz_motor_lesen: 'Netz-Motor', netz_leitung_lesen: 'Netz-Leitung',
  netz_automatik_heute: 'Automatik', netz_messung: 'Messung', netz_steuerung_versionen: 'Netz-Steuerung', zwilling_dossier_lesen: 'Dossier des Zwillings', zwilling_ueberwachung_stand: 'Überwachung', v2_selbst_faelle: 'Fälle je Bereich',
  planspiel_fassung_fakten: 'Fakten des Zwillings', ma_status_lesen: 'Meldungen vor Ort', planspiel_tagesberichte_kurz_1223: 'Texte der Tagesberichte', planspiel_motoren_lesen_1223: 'Motoren', planspiel_signale_zahlen: 'Zahlen der Signale', tagesbericht_vertretungsplan: 'Vertretungen', zwilling_frist_wirkung: 'Wirkung der Fristen',
  ln_mail_einstellungen: 'Mail-Einstellungen der Leistungsnachweise', profiles: 'Konten',
})
/** Les clés que les lectures du Planspiel demandent et que la base ne donne pas à tous. Un Teil qui en lit d'autres les nomme : `schluessel: ['state:…']`. */
export const SCHLUESSEL = Object.freeze(Object.keys(WORTE).filter((k) => k.includes(':')))
const L = (x) => (Array.isArray(x) ? x : [])
/** Une source sans nom humain ne montre jamais son nom technique. */
export const wort = (name) => WORTE[name] || 'weitere Angaben'

/**
 * Une erreur de lecture, rangée : 'verborgen' (le profil n'a pas le droit) | 'aus' (la fonction est éteinte) | 'tuer' (AUCUN compte ne lit
 * cette table directement : faute du Teil, pas du profil) | 'fehler' (panne).
 */
export function fehlerArt(e) {
  const t = String((e && (e.message || e.grund)) || e || '')
  if (/ausgeschaltet|noch nicht freigeschaltet|\bist aus\b/i.test(t)) return 'aus'
  if (/permission denied for (table|relation|view|schema|function)/i.test(t)) return 'tuer'
  if (/keine berechtigung|\bnur (für das büro|geschäftsführung|die geschäftsführung|administrator)/i.test(t) || (e && e.code === '42501') || /\b42501\b/.test(t)) return 'verborgen'
  return 'fehler'
}

/** Les clés du magasin que nomme un Teil : « app_state#state:conf2 », ou `schluessel` ; une famille « plan:week:* » se juge par son nom « plan:week ». */
export const schluesselVon = (t) => [...L(t && t.tabellen).filter((x) => x.startsWith('app_state#')).map((x) => x.slice(10)), ...L(t && t.schluessel)].map((k) => k.replace(/[:_]?\*$/, '')).filter(Boolean)

/** Toutes les tables et clés dont dépendent ces Teile. */
export function bedarf(teile) {
  const tabellen = new Set(), schluessel = new Set(SCHLUESSEL)
  for (const t of L(teile)) { for (const x of L(t.tabellen)) if (/^[a-z][a-z0-9_]*$/.test(x)) tabellen.add(x); for (const x of schluesselVon(t)) schluessel.add(x) }
  for (const x of tabellen) if (x === 'app_state' || x === 'kv_zeilen' || x === 'uhr' || /_kv_/.test(x)) tabellen.delete(x)   // le dépôt derrière une clé : jugé clé par clé, par la porte que l'app emprunte ; « uhr » n'est pas une table, c'est l'heure
  return { tabellen: [...tabellen].sort(), schluessel: [...schluessel].sort() }
}

/** Demande à la base. Fonction absente ou tombée → `geprueft: false` : rien n'est affirmé (ni « visible », ni « caché »). */
export async function sichtLesen(sb, profil, { tabellen, schluessel }) {
  const leer = { profil, geprueft: false, sicht: {}, grund: null }
  try {
    const { data, error } = await sb.rpc(SICHT_RPC, { p_tabellen: tabellen, p_schluessel: schluessel })
    if (error) return { ...leer, grund: String(error.message || error.code || NICHT_GELESEN).slice(0, 160) }
    return { profil, geprueft: true, sicht: { ...((data && data.tabellen) || {}), ...((data && data.schluessel) || {}) }, grund: null }
  } catch (e) { return { ...leer, grund: String((e && e.message) || e).slice(0, 160) } }
}

/**
 * Les fonctions serveur que la base a refusées à ce profil pendant un passage. Les lectures de l'app rendent alors null, sans dire pourquoi ;
 * ici on l'entend sur le client, sans rien changer à la réponse. `ende()` rend le client tel qu'il était.
 */
export function refusHoeren(sb) {
  const zu = new Set(), alt = sb && sb.rpc
  if (typeof alt !== 'function') return { namen: () => [], ende: () => {} }
  const eigen = Object.prototype.hasOwnProperty.call(sb, 'rpc')
  const neu = function (name, ...rest) {
    const b = alt.call(this, name, ...rest)
    if (!b || typeof b.then !== 'function') return b
    const then = b.then
    try { b.then = function (ok, nein) { return then.call(this, (r) => { if (r && r.error && fehlerArt(r.error) === 'verborgen') zu.add(name); return ok ? ok(r) : r }, nein) } } catch { /* réponse figée : rien entendu */ }
    return b
  }
  sb.rpc = neu
  return { namen: () => [...zu].sort(), ende: () => { if (sb.rpc !== neu) return; if (eigen) sb.rpc = alt; else delete sb.rpc } }
}

/** 'offen' | 'teil' | 'zu' | 'leer' | 'tuer' | 'unbekannt' */
export const sichtVon = (R, name) => (R && R.geprueft && R.sicht[name]) || 'unbekannt'
/** Les sources cachées parmi `namen`, en mots, sans doublon. */
export const verborgenUnter = (R, namen, art = 'zu') => [...new Set(L(namen).filter((n) => sichtVon(R, n) === art).map(wort))]
/**
 * Pour l'auteur d'un Teil : la valeur, ou la phrase si une de ses sources est cachée.
 *   zahl(K.RECHTE, ['ist_zeiten'], stunden)  →  12.5   |   { verborgen: true, text: 'für dein Profil nicht sichtbar', was: ['Ist-Zeiten'] }
 */
export function zahl(R, namen, wert) { const was = verborgenUnter(R, namen); return was.length ? { verborgen: true, text: NICHT_SICHTBAR, was } : wert }

/**
 * Le compte rendu d'un passage, relu avec les droits. Chaque ligne reçoit :
 *   zustand 'verborgen' à la place de 'fehler' quand la base a refusé le profil (et ce qui n'attendait que lui, à la place d'« ausgelassen ») ;
 *   `nichtSichtbar` / `nurTeil` : les sources cachées ou partielles d'un Teil qui a tout de même calculé ; `text` : la phrase pour la page.
 * L'ordre du compte rendu est celui du calcul : un Teil vient après ceux dont il a besoin.
 */
export function berichtMitRechten(bericht, teile, R) {
  const nach = new Map(L(teile).map((t) => [t.name, t])), von = new Map(), zustand = new Map()
  for (const t of L(teile)) for (const w of L(t.liefert)) von.set(w, t.name)
  return L(bericht).map((e) => {
    const t = nach.get(e.name), aus = { ...e }
    if (e.zustand === 'fehler' || e.zustand === 'gesperrt') {   // « gesperrt » : le socle a vu un 42501 ; une table fermée à tous n'en reste pas moins une faute du Teil
      const wie = fehlerArt({ message: e.grund }), art = wie === 'fehler' && e.zustand === 'gesperrt' ? 'verborgen' : wie
      aus.zustand = 'fehler'
      if (art === 'verborgen') { aus.zustand = 'verborgen'; aus.text = NICHT_SICHTBAR }
      else if (art === 'aus') { aus.zustand = 'aus'; aus.text = AUSGESCHALTET }
      else { aus.text = NICHT_GELESEN; if (art === 'tuer') aus.tuer = true }
    } else if (e.zustand === 'ausgelassen') {
      const schuld = [...new Set(L(t && t.braucht).map((b) => von.get(b)).filter((n) => ['fehler', 'ausgelassen', 'verborgen', 'aus'].includes(zustand.get(n))).map((n) => zustand.get(n)))]
      if (schuld.length === 1 && schuld[0] === 'verborgen') { aus.zustand = 'verborgen'; aus.text = NICHT_SICHTBAR } else if (schuld.length === 1 && schuld[0] === 'aus') { aus.zustand = 'aus'; aus.text = AUSGESCHALTET } else aus.text = NICHT_GELESEN
    } else if (t) {
      const namen = [...L(t.tabellen).filter((x) => !x.startsWith('app_state#')), ...schluesselVon(t)], zu = verborgenUnter(R, namen), teil = verborgenUnter(R, namen, 'teil').filter((w) => !zu.includes(w))
      if (zu.length) { aus.nichtSichtbar = zu; aus.text = `${zu.join(', ')}: ${NICHT_SICHTBAR}` }
      if (teil.length) aus.nurTeil = teil
    }
    zustand.set(e.name, aus.zustand)
    return aus
  })
}

/** Ce que la page dit en un endroit : une phrase par sorte, rien quand tout est visible. */
export function rechteSatz(R, refus = []) {
  if (!R) return []
  const extra = L(refus).map(wort)
  if (!R.geprueft) return [`Rechte ${NICHT_GELESEN}: leere Stellen können verborgen sein.`, ...(extra.length ? [`${[...new Set(extra)].join(', ')}: ${NICHT_SICHTBAR}.`] : [])]
  const namen = Object.keys(R.sicht), zu = [...new Set([...verborgenUnter(R, namen), ...extra])].sort((a, b) => a.localeCompare(b, 'de')), teil = verborgenUnter(R, namen, 'teil').filter((w) => !zu.includes(w)).sort((a, b) => a.localeCompare(b, 'de'))
  return [...(zu.length ? [`${zu.join(', ')}: ${NICHT_SICHTBAR}.`] : []), ...(teil.length ? [`${teil.join(', ')}: du siehst einen Teil.`] : [])]
}

/** Un passage complet avec les droits : à appeler à la place de `laufen`. Même résultat, plus `rechte` et un compte rendu qui distingue refus et panne. */
export async function laufenMitRechten(K, teile, opt = {}) {
  const { laufen } = await import('./lauf.js'), O = refusHoeren(K.sb)
  try {
    const r = await laufen(K, teile, opt), R = K.werte.get('RECHTE') || null, refus = O.namen()
    return { ...r, bericht: berichtMitRechten(r.bericht, teile, R), rechte: { ...(R || { profil: K.profil, geprueft: false, sicht: {}, grund: NICHT_GELESEN }), refus, saetze: rechteSatz(R || { geprueft: false, sicht: {} }, refus) } }
  } finally { O.ende() }
}
