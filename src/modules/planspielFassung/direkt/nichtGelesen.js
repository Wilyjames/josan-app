// PLANSPIEL-FASSUNG, DIRECT (C2-NICHT-GELESEN, 23.12.2026) — LA RÈGLE DU NON-LU, une fois pour tous les Teile. PUR.
//  · un Teil en échec retire ses valeurs (lauf.js) ; ce fichier dit à la page QUOI elle doit alors nommer, et POURQUOI ;
//  · « nicht gelesen » ≠ « für dein Profil nicht sichtbar » (refus du serveur) ≠ 0 ;
//  · une ancienne valeur ne se montre qu'avec l'heure de SA lecture (`zuletzt`), jamais comme un état d'aujourd'hui ;
//  · une panne = une ligne : ce qui en dépend la nomme (`weil`), il n'est pas compté comme une panne de plus.
import { berlin } from './kontext.js'
export const NICHT_GELESEN = 'nicht gelesen', KEIN_RECHT = 'für dein Profil nicht sichtbar'
const text = (e) => String((e && (e.message || e.code)) || e || '')

/** La raison d'un échec, dans les mots de la page. */
export function nichtLesbar(e) {
  const c = String((e && e.code) || ''), t = text(e), st = Number(e && e.status)
  if (c === '42501' || st === 403 || /permission denied|row-level security|keine berechtigung|^nur (für|geschäftsführung)|: nur (für|geschäftsführung)/i.test(t)) return KEIN_RECHT
  if (c === 'PGRST301' || st === 401 || /jwt|not authenticated/i.test(t)) return NICHT_GELESEN + ': die Anmeldung ist abgelaufen'
  if (c === 'PGRST202' || c === '42883' || /could not find the function/i.test(t)) return NICHT_GELESEN + ': der Server kennt diese Lesung noch nicht'
  if (c === '55000') return NICHT_GELESEN + ': auf dem Server ausgeschaltet'
  if (/failed to fetch|networkerror|load failed|timeout|timed out|zeit überschritten/i.test(t)) return NICHT_GELESEN + ': keine Antwort vom Server'
  return NICHT_GELESEN
}

/** Ce que la page nomme quand cette livraison manque : [ce qui ne se montre plus, où]. Une livraison absente d'ici ne se montre pas elle-même : c'est ce qui en dépend qui parle. */
export const SAGT = Object.freeze({
  Q: ['Wochenplan und Regeln', 'ganze Stadt'], ST: ['Stammdaten', 'ganze Stadt'], AS: ['Stand des Wochenplans', 'ganze Stadt'], EIN: ['Eingang des Rechenkerns', 'Fälle, Proben'],
  BAU: ['Zahlen der Häuser', 'alle Häuser'], EINZEL: ['Baustellen und Personen einzeln', 'Baustellen, Mitarbeiter'], BSPLAN: ['Schichten der Baustellen', 'Baustellen'], BSALT: ['frühere Wochen der Baustellen', 'Baustellen'], SAKRA: ['Einsätze der Sakra', 'Sakra'],
  GRAPH: ['Verbindungen zwischen den Dingen', 'Karte'], ROH: ['Folgen der offenen Fälle', 'Fälle, Motoren'], VORG: ['Vorgänge der Woche', 'Motoren'], WO: ['Woche für den Rechenkern', 'Fälle, Profile'],
  FAELLE: ['Fälle', 'Karte, Häuser'], VERLAUF: ['Verlauf', 'Fälle'], SIGNALE: ['Signale', 'Leitstelle'], ABLAEUFE: ['Abläufe', 'Ablauf-Haus'], STUNDE: ['diese Stunde', 'Karte'], STUNDEOUT: ['diese Stunde', 'Karte'],
  MOTOREN: ['Motoren', 'Zwilling'], PROFILE: ['Aufgaben der Profile', 'Häuser der Profile'], EINSTELLEN: ['Einstellungen', 'Einstellungen'],
  D1: ['Häuser und Dinge der Stadt', 'ganze Stadt'], D2: ['Fälle, Profile, Signale und Abläufe', 'ganze Stadt'],
  Z_kern: ['Welt des Rechenkerns', 'Proben'], Z_vorab: ['Ausgangslage der Probe', 'Proben'], Z_kom: ['Vergleich von Plan und Ergebnis', 'Zwilling'], Z_ged: ['frühere Entscheidungen', 'Gedächtnis'], Z_betr: ['Betriebswerte', 'Zwilling'], Z_bew: ['Führung an der nächsten Schicht', 'Bezugsfall'], Z_einst: ['Regler', 'Einstellungen'], Z_profil: ['Startfall des Profils', 'Profile'], Z_zeit: ['Zeitachse', 'Zeit'],
})
/** Ce qu'un Teil sans mot dans SAGT lisait : dit seulement s'il échoue lui-même. Jamais son nom de code à l'écran. */
export const WAS_SONST = Object.freeze({
  ablaeufe: 'Abläufe', ablaufKatalog: 'Abläufe', autopilot: 'Autopilot', dokumente: 'Dokumente', dran: 'Wer dran ist', einst_katalog: 'Regler', einst_pult: 'Regler', einst_wirkung: 'Wirkung der Regler', entschieden: 'Entscheidungen', faelle_b: 'Fälle', faelle_werkzeug: 'Meldungen zu den Fällen',
  faktdaten: 'Verlauf', files: 'Fälle', funk: 'Funkspruch', kosten: 'Kosten', kurz: 'Namen', lnGeld: 'Leistungsnachweise und Rechnungen', motorenlesen: 'Motoren', motorstand: 'Motoren', netzv: 'Netz der Abläufe', profilstand: 'Aufgaben der Profile', rechte: 'Rechte', ressourcen: 'Fahrzeuge, Unterkunft und Material',
  vergangen: 'Vergangene Tage', wirtschaft: 'Wirtschaft', woche: 'Wochenplan', wochenpruefung: 'Prüfung der Woche', zahlen: 'Zahlen der Stadt',
})
const datum = (ms) => { const { tag, uhr } = berlin(ms), [j, m, t] = tag.split('-'); return `${t}.${m}.${j} ${uhr}` }

/** Après chaque passage : l'heure de la dernière vraie lecture par Teil (« behalten » garde la sienne). */
export function zuletztMerken(bericht, jetzt, zuletzt = new Map()) { for (const e of bericht) if (e.zustand === 'fertig') zuletzt.set(e.name, jetzt); return zuletzt }

/**
 * Le compte rendu d'un passage (lauf.js#laufen) → les lignes que la page doit dire. Vide = tout est lu.
 * [{ teil, was, wo, kurz: 'nicht gelesen' | 'für dein Profil nicht sichtbar', satz, weil: [teil racine], zuletzt: 'TT.MM.JJJJ HH:MM' | null }]
 */
export function nichtGelesenListe(bericht, teile, zuletzt = new Map()) {
  const z = new Map(bericht.map((e) => [e.name, e])), teil = new Map(teile.map((t) => [t.name, t])), von = new Map(teile.flatMap((t) => t.liefert.map((w) => [w, t.name])))
  const wurzeln = (name, weg = new Set()) => {
    if (weg.has(name)) return []
    weg.add(name); const e = z.get(name); if (!e || e.zustand !== 'ausgelassen') return [name]
    return [...new Set(((teil.get(name) || {}).braucht || []).flatMap((b) => { const v = von.get(b); if (!v) return [b]; const y = z.get(v); return y && (y.zustand === 'fehler' || y.zustand === 'ausgelassen') ? wurzeln(v, weg) : [] }))]
  }
  const grundVon = (n) => { const e = z.get(n); return e ? nichtLesbar(e.grund) : NICHT_GELESEN }
  return bericht.filter((e) => e.zustand === 'fehler' || e.zustand === 'ausgelassen').flatMap((e) => {
    const weil = e.zustand === 'ausgelassen' ? wurzeln(e.name) : [], sagt = ((teil.get(e.name) || {}).liefert || []).map((w) => SAGT[w]).filter(Boolean)
    if (!sagt.length && e.zustand === 'ausgelassen') return []
    const was = sagt.length ? [...new Set(sagt.map((x) => x[0]))].join(', ') : WAS_SONST[e.name] || 'Weitere Daten', wo = [...new Set(sagt.map((x) => x[1]))].join(', ')
    const recht = weil.length ? weil.every((n) => grundVon(n) === KEIN_RECHT) : grundVon(e.name) === KEIN_RECHT, kurz = recht ? KEIN_RECHT : NICHT_GELESEN
    const t = zuletzt.has(e.name) ? datum(zuletzt.get(e.name)) : null, ursache = weil.map((n) => { const s = ((teil.get(n) || {}).liefert || []).map((w) => SAGT[w]).find(Boolean); return s ? s[0] : n })
    return [{ teil: e.name, was, wo, kurz, satz: `${was}: ${kurz}.${ursache.length && !recht ? ` Es fehlt: ${ursache.join(', ')}.` : ''}${t && !recht ? ` Letzter Stand: ${t}.` : ''}`, weil, zuletzt: recht ? null : t }]
  })
}
