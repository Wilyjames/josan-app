// PLANSPIEL-FASSUNG, DIRECT (K7, 23.12.2026) : les petites lectures que le serveur sait rendre ensemble (public.planspiel_buendel_lesen_1223, migration 20261222180710).
//  `buendelNeu` se pose devant un fetch : ce qui part au même instant part ensemble. Rien n'est gardé, donc rien ne peut vieillir : le Worker (vorrat.js) et
//  l'ouverture de l'app (zwillingNeu/kern/oeffnungsFenster.js) s'en servent tous les deux.
//  Une lecture qui n'est pas ici part seule. La liste et celle de la migration sont la même (banc buendel-pglite.test.js).
/** Clé de repli : « an » → chaque demande part seule, comme avant (vorrat.js compris). */
export const AUS_SCHALTER = 'planspiel:direkt_vorrat_aus_1223'
export const BUENDEL_RUF = 'planspiel_buendel_lesen_1223', BUENDEL_MAX = 12, BUENDEL_MS = 6000
export const BUENDEL = new Set([
  'app_state_eigen_lesen', 'app_state_lesbar', 'autopilot_stufen_lesen', 'client_fehler_uebersicht', 'dispo_gruppe_lesen',
  'ma_status_lesen', 'n3_ereignis_starts_lesen', 'netz_dossier_profil_lesen', 'netz_eskalation_lesen', 'netz_leitung_lesen',
  'netz_messung', 'netz_profil_verteilung_lesen', 'netz_schritt_ende_lesen', 'netz_signal_regler_waechter_tage', 'netz_zwilling_verlauf',
  'planspiel_fassung_fakten', 'planspiel_gedaechtnis_zahlen', 'planspiel_kom_lesen', 'planspiel_motoren_lesen_1223', 'planspiel_regler_zahlen',
  'planspiel_signale_zahlen', 'planspiel_tagesberichte_kurz_1223', 'planspiel_zeit_lesen_1223', 'push_erreichbarkeit', 'smart_vorbereitungen_lesen',
  'tagesbericht_ablaeufe_lesen', 'tagesbericht_draehte_lesen', 'tagesbericht_konten_namen', 'tagesbericht_stamm_lesen', 'tagesbericht_stand',
  'tagesbericht_team', 'tagesbericht_vertretungsplan', 'team_alle_lesen', 'v2_erinnerungen_zurueckgezogen', 'v2_selbst_faelle',
  'v2_sichtbare_baustellen_1220', 'verbandbuch_lesen', 'zwilling_ablauf_stufen_lesen', 'zwilling_auftraege_lesen', 'zwilling_autonomie_lesen',
  'zwilling_buero_offen_lesen', 'zwilling_dossier_lesen', 'zwilling_ersatz_offene', 'zwilling_fakten_lesen', 'zwilling_fristen_wirksam',
  'zwilling_katalog_lesen', 'zwilling_katalog_stand', 'zwilling_kette_woche_spanne', 'zwilling_mein_zwilling_profil_lesen', 'zwilling_messung_lesen',
  'zwilling_profilziel_soll_lesen', 'zwilling_regler_lesen', 'zwilling_schutz_regler_lesen', 'zwilling_selbststaendigkeit_lesen', 'zwilling_soll_lesen',
  'zwilling_stufe5_lesen', 'zwilling_traeger_lesen', 'zwilling_vertretung_bis_lesen', 'zwilling_vorausblick_fakten',
])

const JSON_KOPF = { 'content-type': 'application/json; charset=utf-8' }, SPUREN = 20
/** Une demande sans rien de particulier dans ses en-têtes ? */
const schlicht = (h) => { const k = new Headers(h || {}), a = k.get('accept') || ''; return (!a || a === '*/*' || /^application\/json/.test(a)) && !k.get('prefer') && !k.get('range') }
const klein = (url, init) => {
  const f = String(init.method || 'GET').toUpperCase() === 'POST' ? /\/rest\/v1\/rpc\/([a-z0-9_]+)$/.exec(url) : null; if (!f || !BUENDEL.has(f[1]) || (init.body != null && typeof init.body !== 'string') || !schlicht(init.headers)) return null
  try { const a = JSON.parse(init.body || '{}'); return a && typeof a === 'object' && !Array.isArray(a) ? { f: f[1], a } : null } catch { return null }
}
/** → { fetch, ohne() }. Une réponse vaut exactement celle de la lecture seule ; un refus, une panne ou un retard : la lecture part seule et reçoit SA réponse, ou SON erreur. */
export function buendelNeu({ hole, an = () => true, planen = (f, ms) => setTimeout(f, ms), sammelMs = 4 }) {
  let ohne = false, offen = [], frei = SPUREN; const warten = []
  /** Après un paquet perdu, pas soixante demandes d'un coup : SPUREN à la fois. */
  const spur = async (f) => { if (frei > 0) frei--; else await new Promise((ok) => warten.push(ok)); try { return await f() } finally { const n = warten.shift(); if (n) n(); else frei++ } }
  const holen = async (l) => {
    const keiner = () => { for (const x of l) x.ok(null) }; if (l.length < 2 || ohne) return keiner(); const zeit = planen(keiner, BUENDEL_MS)
    try {
      const h = new Headers(l[0].headers); h.set('content-type', 'application/json'); h.set('accept', 'application/json'); const r = await hole(l[0].basis + 'rpc/' + BUENDEL_RUF, { method: 'POST', headers: h, body: JSON.stringify({ p_rufe: l.map((x) => x.f) }) }); if (r.status === 404) ohne = true   // la fonction n'est pas posée : on ne la redemande plus
      const j = r.ok ? await r.json() : null; if (!Array.isArray(j) || j.length !== l.length) return keiner(); l.forEach((x, i) => x.ok(j[i] && j[i].ok === true ? JSON.stringify(j[i].d ?? null) : null))
    } catch { keiner() } finally { if (zeit != null) clearTimeout(zeit) }
  }
  // une autre session a d'autres en-têtes : jamais dans le même paquet
  const los = () => { const nach = new Map(); for (const x of offen) { const k = x.basis + JSON.stringify([...new Headers(x.headers || {})]); (nach.get(k) || nach.set(k, []).get(k)).push(x) } offen = []; for (const l of nach.values()) for (let i = 0; i < l.length; i += BUENDEL_MAX) holen(l.slice(i, i + BUENDEL_MAX)) }
  const mitAbbruch = (p, s) => (!s ? p : new Promise((ja, nein) => { const ab = () => nein(s.reason || new DOMException('Aborted', 'AbortError')); if (s.aborted) return ab(); s.addEventListener('abort', ab, { once: true }); p.then(ja, nein).finally(() => s.removeEventListener('abort', ab)) }))
  return {
    ohne: () => ohne,
    fetch(ein, init = {}) {
      const url = typeof ein === 'string' ? ein : ein instanceof URL ? ein.href : null, f = url && !ohne && an() ? klein(url, init) : null; if (!f) return hole(ein, init)
      const p = new Promise((ok) => { if (!offen.length) planen(los, sammelMs); offen.push({ f, ok, basis: url.slice(0, url.indexOf('/rest/v1/') + 9), headers: init.headers }) }).then((t) => (t !== null ? new Response(t, { status: 200, headers: JSON_KOPF }) : spur(() => hole(ein, init))))
      return mitAbbruch(p, init.signal)
    },
  }
}
