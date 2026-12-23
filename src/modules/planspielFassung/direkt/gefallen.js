// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT : LES LECTURES TOMBÉES (C2-NICHT-GELESEN, 23.12.2026).
//  `sGet` et les lecteurs de l'app ne jettent jamais : une lecture tombée rend [] ou null. Mesuré sur le banc, chaque clé coupée l'une après l'autre :
//  les 74 Teile restaient « fertig », les coûts passaient de « 6 unvollständig » à 0, et rien n'était relu. Un faux zéro, dit par personne.
//  Ici on écoute le client pendant le passage, sans rien changer aux réponses ; lauf.js en tire la règle :
//   . un Teil dont une source est tombée (une table ou une clé qu'il déclare ; ou n'importe quelle source connue, pendant son calcul à lui) n'est pas « gelesen » : sa dernière bonne valeur reste, avec son heure ;
//   . sans bonne valeur d'avant (première ouverture), ou quand elle a plus de HALTEN_MS, il se livre quand même, et la source tombée est nommée ;
//   . dans les deux cas il est relu de lui-même. Un Teil qui dit déjà ses nombres manquants (null) le déclare :
//     `sagtSelbst: true` ; « quellen » garde lui-même la dernière réponse de chaque fonction serveur : `sagtSelbst: 'rpc'` (nommée et relue, rien n'est retenu).
//  Les clés d'`app_state` ont leur propre témoin (frisch.js, K7) : ici elles ne sont que NOMMÉES, quand aucun Teil ne les porte.
//  Un refus de droit n'est pas une panne : il est entendu ailleurs (rechte.js).
// ============================================================
import { leseSchluessel } from './leseFenster.js'
import { fehlerArt, WORTE } from './rechte.js'
/** Combien de temps l'ancienne valeur entière tient devant une nouvelle incomplète. Après, la page vit avec ce qui se lit, et dit ce qui manque. */
export const HALTEN_MS = 5 * 60_000

const EIGENE = {
  'state:conf': 'Bestätigungen', 'state:conf2': 'Antworten auf Schichten', 'state:nachtraege': 'Nachträge', 'state:lohnkosten': 'Personalkosten', 'state:erloeszuordnung': 'Zuordnung der Erlöse', 'state:rechnungzuordnung': 'Zuordnung der Rechnungen',
  'state:durchfuehrung': 'Durchführung', 'state:anwesen': 'Anwesenheit', 'state:nichtkonformitaeten': 'Nichtkonformitäten', 'state:statistik': 'Statistik', 'state:datencenter': 'Datencenter', 'state:koordination': 'Koordination', 'state:ketten': 'Ketten',
  'state:fahrgemeinschaften': 'Fahrgemeinschaften', 'state:fahrgemeinschaft_vorschlaege': 'Fahrgemeinschaften', 'state:fahrgemeinschaft_probleme': 'Fahrgemeinschaften', 'state:unterkunft_entscheidungen': 'Entscheidungen zur Unterkunft', 'state:unterkunft_vertraege': 'Verträge der Unterkünfte',
  'state:monatsabschluss': 'Monatsabschluss', 'state:notation': 'Bewertungen', 'state:qualis': 'Nachweise der Mitarbeiter', 'state:baustellenfotos': 'Fotos der Baustellen', 'state:fahrgemeinschaft': 'Fahrgemeinschaften', 'state:kundenkataloge': 'Kataloge der Kunden', 'state:notifv2': 'Meldungen', 'state:statistik_befunde': 'Statistik', 'state:statistik_entscheidungen': 'Statistik', 'state:statistik_wirtschaftregeln': 'Regeln der Wirtschaftlichkeit',
  'state:tankbelegzuordnung': 'Zuordnung der Tankbelege', 'state:unterkunft_entscheidung_regeln': 'Regeln der Unterkunft', 'state:unterkunft_regeln': 'Regeln der Unterkunft', 'state:unterkunft_zahlungen': 'Zahlungen der Unterkünfte', 'state:unterkunft_zuordnungen': 'Zuordnung der Unterkünfte', 'state:wa_ohne': 'Bestätigungen',
  ansicht_rechte: 'Rechte der Ansichten', app_state_lesbar: 'Rechte', n3_prognose_ist: 'Vorhersage und Ergebnis', autopilot_stufen_lesen: 'Stufen des Autopiloten', client_fehler_uebersicht: 'Fehlermeldungen der Geräte', kv_tabellen_lesen: 'Daten der App', kv_tabellen_lesen_versioniert: 'Daten der App', plan_wochen_lesen: 'Wochenplan',
  lohnkosten_je_baustelle: 'Kosten je Baustelle', netz_dossier_profil_lesen: 'Dossiers der Profile', netz_schritt_ende_lesen: 'Schritte der Abläufe', netz_signal_regler_waechter_tage: 'Regler der Signale', planspiel_gedaechtnis_zahlen: 'frühere Entscheidungen', planspiel_regler_zahlen: 'Regler', planspiel_kom_lesen: 'Vergleich von Plan und Ergebnis',
  tagesbericht_konten_namen: 'Namen der Konten', tagesbericht_stamm_lesen: 'Aufgaben und Funktionen', tagesbericht_stand: 'Tagesberichte', tagesbericht_team: 'Team der Tagesberichte', v2_erinnerungen_zurueckgezogen: 'Erinnerungen', verbandbuch_lesen: 'Verbandbuch', verlauf_gezielt: 'Verlauf', verlauf_seite_brut: 'Verlauf',
  zwilling_ablauf_stufen_lesen: 'Stufen der Abläufe', zwilling_buero_offen_lesen: 'offene Aufgaben des Büros', zwilling_fakten_lesen: 'Fakten des Zwillings', zwilling_messung_lesen: 'Messung', zwilling_profilziel_soll_lesen: 'Ziele der Profile', zwilling_regler_ziel: 'Ziele der Regler', zwilling_stufe5_lesen: 'Stufen des Zwillings',
  zwilling_traeger_lesen: 'Zuständige je Aufgabe', zwilling_auftraege_lesen: 'Aufträge des Zwillings', zwilling_kette_woche_lesen: 'Woche des Zwillings', zwilling_mein_zwilling_profil_lesen: 'Mein Zwilling', zwilling_katalog_lesen: 'Katalog der Aufgaben',
  app_config: 'Einstellungen der App', app_state: 'Daten der App', zwilling_fakten: 'Fakten des Zwillings', unterkunft_kandidaten: 'Unterkünfte',
}
/** Le mot humain d'une source ; null : elle n'en a pas, et son nom technique ne se montre jamais. */
export const wortFuer = (n) => { const k = n.replace(/^(app_state#|rpc:)/, ''); return EIGENE[k] || WORTE[k] || (/^plan:/.test(k) ? 'Wochenplan' : null) }

const NUR_LESEN = /^planspiel_.*(_lesen|_zahlen|_fakten)(_\d+)?$/
/** Ce qu'une requête lit : ['app_state#state:conf'] | ['schichten'] | ['rpc:name']. Vide : ce n'est pas une lecture. */
export function quellenDer(u, o = {}) {
  const f = /\/rest\/v1\/rpc\/([A-Za-z0-9_]+)/.exec(String(u || ''))   // une fonction du Planspiel ne suit pas toujours la règle « _lesen »
  if (leseSchluessel(u, o) == null && !(f && (NUR_LESEN.test(f[1]) || WORTE[f[1]] || EIGENE[f[1]]))) return []
  let url; try { url = new URL(String(u)) } catch { return [] }
  const p = /\/rest\/v1\/(.+)$/.exec(url.pathname); if (!p) return []
  if (p[1] === 'app_state') {
    const k = url.searchParams.get('key') || '', ein = /^eq\.(.+)$/.exec(k), viele = /^in\.\((.*)\)$/.exec(k)
    return ein ? ['app_state#' + ein[1]] : viele ? viele[1].split(',').map((x) => 'app_state#' + x.replace(/^"|"$/g, '')) : ['app_state']
  }
  const rpc = /^rpc\/(.+)$/.exec(p[1]); if (!rpc) return [p[1]]
  if (/^(kv_tabellen_lesen|app_state_eigen)/.test(rpc[1])) {
    let b = null; try { b = JSON.parse(o.body || '{}') } catch { /* corps illisible : la fonction seule */ }
    const l = b && (b.p_keys || (b.p_key ? [b.p_key] : null)); if (Array.isArray(l)) return l.map((x) => 'app_state#' + x)
  }
  return ['rpc:' + rpc[1]]
}

/** Écoute le client. `seit(marke)` : les sources dont la DERNIÈRE réponse, depuis cette marque (0 : tout), est un échec. `ende()` rend le client tel qu'il était. */
export function gefallenHoeren(sb) {
  let n = 0; const marke = () => n   // un compteur, pas l'heure : deux Teile tiennent dans la même milliseconde
  const rest = sb && sb.rest, echt = rest && rest.fetch, stand = new Map()
  const seit = (m) => [...stand].filter(([, s]) => s.am > m && !s.gut).map(([n]) => n)
  const da = (x) => !!(stand.get(x) || {}).gut   // sa dernière réponse est bonne
  if (typeof echt !== 'function') return { marke, seit, da, ende() {} }
  const neu = (u, o) => {
    const q = quellenDer(u, o), p = echt(u, o); if (!q.length || !p || typeof p.then !== 'function') return p
    const merke = (gut) => { n++; for (const x of q) stand.set(x, { gut, am: n }) }
    return p.then(async (r) => {
      if (r.ok) merke(true)
      else {   // refus, ou fonction éteinte : pas une panne
        let e = null; try { e = JSON.parse(await r.clone().text()) } catch { /* sans texte : une panne */ }
        if (r.status !== 401 && r.status !== 403 && fehlerArt(e || '') === 'fehler') merke(false)
      }
      return r
    }, (x) => { merke(false); throw x })
  }
  rest.fetch = neu
  return { marke, seit, da, ende() { if (rest.fetch === neu) rest.fetch = echt } }
}
