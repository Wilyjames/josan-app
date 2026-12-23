// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT : LA FENÊTRE DE LECTURE D'UN PASSAGE (C2-VITESSE-SERVEUR, 23.12.2026).
//
//  Un passage lit la même chose des dizaines de fois (une maison après l'autre, une personne après l'autre). Tant que la fenêtre
//  est ouverte, une lecture identique (adresse, corps, session, en-têtes) ne part qu'UNE fois : la réponse sert à tout le passage.
//  Mesuré dans Chromium, 27 Teile, monde inventé : 531 à 575 requêtes sans elle, 218 à 302 avec. C'est surtout la base et le
//  téléphone qui y gagnent : au bureau, avec une base qui répond en parallèle, le passage n'est plus court que de 0,1 à 0,5 s.
//
//  Ce qui n'est jamais resservi :
//   . une écriture : elle part, et tout ce qui est gardé est oublié, à son départ et à son retour (une seule exception, plus bas) ;
//   . une réponse qui n'est pas 2xx, un rejet du réseau : le suivant redemande ;
//   . une réponse de plus de FENSTER_MS, ou d'une autre session (le jeton est dans la clé) ;
//   . rien après un événement temps réel (les trois canaux de l'app passent par `frischEreignis`), et rien après `zu()`.
//     Un autre écran de l'app qui relit pendant un passage voit donc toujours ce qui vient de changer.
//  Une fenêtre à la fois par client : la deuxième ouverture partage la première, la dernière fermée rend le client d'origine.
// ============================================================
import { istLeseRpc, aufFrischEreignis } from "../../../lib/frische.js"
import { istLeseFunktion } from "../../../lib/leseAufrufe.js"
export const FENSTER_MS = 15_000

// Des lectures dont le nom ne suit pas la règle de la maison (« _lesen »). Chacune est STABLE en base, sauf les deux dernières : VOLATILE
// pour un cache de transaction (set_config), aucune ligne écrite. Le banc le vérifie. Un nom inconnu compte comme une écriture.
export const FENSTER_LESER = Object.freeze(["client_fehler_uebersicht", "dokumente_koepfe_stand_seit", "lohnkosten_je_baustelle", "netz_messung", "netz_signal_regler_waechter_tage",
  "push_erreichbarkeit", "tagesbericht_konten_namen", "tagesbericht_stand", "tagesbericht_team", "tagesbericht_vertretungsplan", "v2_erinnerungen_zurueckgezogen", "v2_selbst_faelle", "v2_sichtbare_baustellen_1220", "verlauf_gezielt",
  "zwilling_ersatz_offene", "zwilling_frist_wirkung", "zwilling_fristen_wirksam", "zwilling_hebel_rejeu", "zwilling_katalog_stand", "zwilling_kette_woche_spanne", "zwilling_regler_ziel",
  "zwilling_vorausblick_fakten", "planspiel_fassung_fakten", "planspiel_gedaechtnis_zahlen", "planspiel_lese_sicht_1223", "planspiel_motoren_lesen_1223", "planspiel_regler_zahlen", "planspiel_signale_zahlen",
  "planspiel_zeit_lesen_1223", "verlauf_seite_brut", "kv_tabellen_lesen_versioniert", "netz_zwilling_verlauf"])
const LESER = new Set(FENSTER_LESER), liest = (name) => istLeseRpc(name) || LESER.has(name)

// L'app prépare ses Aufträge en arrière-plan, un par un (39 au démarrage sur le banc) : cette écriture-là ne touche que la table zwilling_auftraege.
// Le magasin, les semaines et les documents déjà lus restent justes ; tout le reste est oublié. Prouvé sur le corps des fonctions (banc PGlite).
export const SCHREIBT_NUR_AUFTRAG = Object.freeze(["zwilling_auftrag_anlegen", "zwilling_auftraege_gesehen"])
export const OHNE_AUFTRAG = Object.freeze(["kv_tabellen_lesen", "kv_tabellen_lesen_versioniert", "app_state_eigen_lesen", "app_state_eigen_viele_lesen", "plan_wochen_lesen", "dokumente_koepfe_stand_seit", "tagesbericht_team", "lohnkosten_je_baustelle"])
const bleibt = new RegExp(`/rest/v1/(app_state|plan_wochen|rpc/(${OHNE_AUFTRAG.join("|")}))(\\?| |$)`), nurAuftrag = (u, eigene) => { const m = /\/rest\/v1\/rpc\/([A-Za-z0-9_]+)/.exec(String(u || "")); return !!m && (SCHREIBT_NUR_AUFTRAG.includes(m[1]) || (!!eigene && eigene.includes(m[1]))) }

// Dans le Worker, le client refuse toute écriture avant le réseau (arbeiter/klient.js) : son juge dit ce qui se lit, et une demande refusée n'a rien changé,
// donc rien n'est oublié. Avant, chaque fonction au nom inconnu vidait la fenêtre au milieu du passage.
let nurLesend = null
export const fensterNurLesend = (f) => { nurLesend = typeof f === "function" ? f : null }

const offen = new WeakMap()   // client.rest → fenêtre
const kopfText = (h) => {
  const aus = []
  try { new Headers(h || {}).forEach((v, k) => { if (/^(authorization|accept|accept-profile|content-profile|prefer|range|range-unit)$/.test(k)) aus.push(k + "=" + v) }) } catch { return null }
  return aus.sort().join("&")
}
/** La clé d'une lecture, ou null : la requête n'est pas une lecture (ou pas lisible d'ici) et doit partir telle quelle. */
export function leseSchluessel(u, o = {}, mehr = null) {   // `mehr` : des lectures en plus, dites par celui qui ouvre la fenêtre (lib/startLesen1223.js)
  if (u && typeof u === "object" && "method" in u) return null   // un objet Request : son corps n'est pas lisible sans le consommer
  const url = String(u || ""), art = String(o.method || "GET").toUpperCase(), rpc = /\/rest\/v1\/rpc\/([A-Za-z0-9_]+)/.exec(url), fn = /\/functions\/v1\/([A-Za-z0-9-]+)/.exec(url)
  if (art === "GET" || art === "HEAD" || (art === "POST" && ((rpc && (liest(rpc[1]) || (mehr && mehr.includes(rpc[1])))) || (fn && istLeseFunktion(fn[1], o.body)) || (nurLesend && nurLesend(url, art, o.body))))) {
    if (o.body != null && typeof o.body !== "string") return null
    const k = kopfText(o.headers); return k == null ? null : `${art} ${url} ${o.body || ""} ${k}`
  }
  return null
}
const istLesend = (u, o = {}, mehr = null) => leseSchluessel(u, o, mehr) != null || /^(GET|HEAD|OPTIONS)$/i.test(String((u && u.method) || o.method || "GET"))

/** Ouvre la fenêtre sur ce client Supabase. → { zu(), vergessen(), stand() }. `leser` : des lectures de plus ; `nurZwilling` : des écritures de plus qui, comme SCHREIBT_NUR_AUFTRAG, laissent le magasin intact. Celui qui ouvre décide. */
export function leseFensterAuf(sb, { jetzt = Date.now, leser: mehrLeser = null, nurZwilling = null } = {}) {
  const rest = sb && sb.rest
  if (!rest || typeof rest.fetch !== "function") return { zu() {}, vergessen() {}, stand: () => ({ netz: 0, geteilt: 0 }) }
  let f = offen.get(rest)
  if (!f) {
    const echt = rest.fetch, merk = new Map(), z = { netz: 0, geteilt: 0 }
    const vergessen = () => merk.clear()
    let geschlossen = false
    const leser = (echt) => (u, o) => {
      if (geschlossen) return echt(u, o)   // un autre (dispoteam/teamBuendel.js) s'est posé PAR-DESSUS pendant le passage : on ne peut plus se retirer, on se tait
      const k = leseSchluessel(u, o, mehrLeser)
      if (k == null) {
        z.netz++; if (nurLesend || istLesend(u, o, mehrLeser)) return echt(u, o)
        const weg = nurAuftrag(u, nurZwilling) ? () => { for (const x of [...merk.keys()]) if (!bleibt.test(x)) merk.delete(x) } : vergessen
        weg(); const p = echt(u, o); if (p && typeof p.then === "function") p.then(weg, weg); return p
      }
      let e = merk.get(k)
      if (e && jetzt() - e.seit > FENSTER_MS) { merk.delete(k); e = null }
      if (e) z.geteilt++
      else {
        z.netz++; e = { seit: jetzt(), p: null }; merk.set(k, e)
        const weg = () => { if (merk.get(k) === e) merk.delete(k) }
        // l'arrêt demandé par UN appelant ne doit pas couper les autres : la requête partagée part sans son signal
        e.p = Promise.resolve(echt(u, { ...o, signal: undefined })).then(async (r) => {
          const a = { text: await r.text(), status: r.status, statusText: r.statusText, headers: [...r.headers] }; if (!r.ok) weg(); return a
        }, (x) => { weg(); throw x })
      }
      const antwort = e.p.then((a) => new Response([204, 205, 304].includes(a.status) ? null : a.text, { status: a.status, statusText: a.statusText, headers: a.headers }))
      const s = o && o.signal
      if (!s) return antwort
      return new Promise((ja, nein) => { const ab = () => nein(s.reason || new DOMException("Aborted", "AbortError")); if (s.aborted) return ab(); s.addEventListener("abort", ab, { once: true }); antwort.then(ja, nein).finally(() => s.removeEventListener("abort", ab)) })
    }
    // les fonctions du serveur hors de la base (la liste des comptes) passent par `sb.fetch`, pas par `rest` : même fenêtre
    const lesen = leser(echt), fnEcht = typeof sb.fetch === "function" ? sb.fetch : null, fnLesen = fnEcht && leser(fnEcht); if (fnEcht) sb.fetch = fnLesen
    f = { n: 0, echt, lesen, fnZu: () => { if (fnEcht && sb.fetch === fnLesen) sb.fetch = fnEcht }, vergessen, z, merk, schliessen: () => { geschlossen = true; merk.clear() }, stumm: aufFrischEreignis(vergessen) }; offen.set(rest, f); rest.fetch = lesen
  }
  f.n++; let auf = true
  return {
    vergessen: f.vergessen, stand: () => ({ ...f.z }),
    zu() { if (!auf) return; auf = false; if (--f.n > 0) return; f.stumm(); f.schliessen(); f.fnZu(); offen.delete(rest); if (rest.fetch === f.lesen) rest.fetch = f.echt },
  }
}

/** Un passage sous une fenêtre : `mitLeseFenster(K.sb, () => laufen(K, teile, …))`. Fermée quoi qu'il arrive. */
export async function mitLeseFenster(sb, fn) { const f = leseFensterAuf(sb); try { return await fn(f) } finally { f.zu() } }
