// ============================================================
//  27.10.2026 · W4 « Lese-Umstellung » — LA LECTURE D'UNE CLÉ KV PAR SES
//  TABLES, côté navigateur.
//
//  supabase.js (get, getViele) demande ici quelles clés passent par la porte
//  kv_tabellen_lesen (migration 20261027060000) : celles d'un domaine du
//  registre (kvLeseQuellen.js) dont read_from["kvs:<d>"] vaut dual ou tables.
//  Toutes les autres lisent app_state, comme avant. Même forme de retour que
//  app_state ({ value, version, da }) : storage.js, le CAS des écritures et
//  le temps réel (app_state_rt, par clé) ne voient pas la différence — le KV
//  reste l'écrivain.
//
//  UNE requête par lecture, comme avant : en tables la porte remplace la
//  lecture app_state ; en dual elle rend la valeur du KV ET mesure la
//  recomposition côté serveur (kv_lese_abweichungen). Le serveur relit le
//  mode lui-même et retombe sur le KV quand le miroir ne suit pas. Si la
//  porte manque (pas encore posée) ou échoue, la lecture app_state repart :
//  une erreur de la porte ne vide jamais un écran.
// ============================================================
import { KV_LESE_QUELLEN, LESE_PRAEFIX, leseDomaeneVon, leseOffen } from "./kvLeseQuellen.js";

/** Le mode de lecture d'une clé : 'kv' | 'dual' | 'tables'. `modusVon` =
 *  backendFlag.modusFuer (passé par l'appelant : aucun import ici). */
export function leseModusFuer(key, modusVon) {
  const d = leseDomaeneVon(key);
  if (!d || !leseOffen(d) || typeof modusVon !== "function") return "kv";
  const m = modusVon(LESE_PRAEFIX + d);
  return m === "dual" || m === "tables" ? m : "kv";
}

// ------------------------------------------------------------
//  R3.5 · 28.10.2026 (perf login, Staging) — LES LECTURES DIRECTES DU
//  DÉMARRAGE PASSENT PAR LA PORTE, GROUPÉES. Mesuré par le Deploy (Staging,
//  h2) : ces clés partaient chacune en GET app_state (~1,5 s l'une, six en
//  file sur la connexion) au moment du menu. La porte lit n'importe quelle
//  clé (domaine nul → app_state, quelle 'kv', sous app_state_lesbar et la
//  part, comme un GET) : par elle, les clés lues dans le même tour partent
//  en UN appel (`gebuendelt`), et une relecture inchangée revient sans
//  valeur (porte versionnée). Porte absente ou en échec : app_state, comme
//  avant. Ne dépend pas du drapeau read_from : le serveur garde le KV.
// ------------------------------------------------------------
export const IMMER_UEBER_TUER = Object.freeze(new Set([
  "state:erinner", "state:warueck", "state:projekte", "state:ketten", "state:conf2",
  "state:fuelreq", "state:personalakte", "state:dokumentregister_zeiger", "state:dossiers",
]));

//  JAMAIS UN ALLER-RETOUR DE PLUS : une lecture groupée (getViele) lit d'abord
//  la porte, PUIS app_state pour le reste. Y sortir une de ces clés d'un lot
//  qui part de toute façon sur app_state ajoutait un aller-retour EN SÉRIE
//  (banc : state:conf2, menu 2,5 → 3,3 s). Elles ne vont donc à la porte que
//  si rien de la liste ne reste sur app_state.

/** Les clés d'une liste qui passent par la porte. */
export function tabellenSchluessel(keys, modusVon) {
  const liste = Array.isArray(keys) ? keys : [];
  const tuer = liste.filter((k) => leseModusFuer(k, modusVon) !== "kv");
  const rest = liste.filter((k) => !tuer.includes(k));
  return rest.length && rest.every((k) => IMMER_UEBER_TUER.has(k)) ? liste.slice() : tuer;
}

// Une abweichung ne se dit qu'une fois par clé et version (chaque relecture la redirait).
const gemeldet = new Set();
let porteFehlt = false;

/** Lit `keys` par la porte, en UNE requête. Rend { [key]: { value, version, da, eigen } }
 *  (clé absente, ou refusée sans part : da faux ; refusée avec une part : la
 *  part, eigen vrai — la projection du Mitarbeiter, lib/kvEigen.js du lot
 *  RLS-Lesen ; une clé dont la part a échoué manque : l'appelant la relit par
 *  son chemin ordinaire), ou null si la porte n'a pas répondu — l'appelant
 *  lit alors app_state. */
export async function ueberTabellenLesen(supabase, keys, sig) {
  if (porteFehlt || !keys.length || !supabase || typeof supabase.rpc !== "function") return null;
  return gebuendelt(supabase, keys, sig);
}

// ------------------------------------------------------------
//  R3.3 · PERF P4 (27.10.2026) — LES LECTURES D'UN MÊME TOUR PARTAGENT UN
//  APPEL. `get()` lit UNE clé par appel (temps réel, écrans qui montent
//  ensemble) : dix clés lues dans le même tour faisaient dix allers-retours
//  de la porte. Elles partent maintenant ensemble (60 clés au plus, comme la
//  porte), chaque appelant reçoit SES clés. La porte juge toujours chaque clé
//  (app_state_lesbar, puis la part) : seule l'enveloppe HTTP est partagée.
//  Un appelant seul garde son signal sur la requête ; dans un lot partagé,
//  chacun abandonne SON attente, et la requête tombe quand tous ont abandonné.
// ------------------------------------------------------------
const LOT_MAX = 60;
let lot = null;   // { supabase, keys: Set, warten: [{ keys, sig, ok, nein }] }
function gebuendelt(supabase, keys, sig) {
  return new Promise((ok, nein) => {
    if (sig && sig.aborted) { nein(abbruchFehler(sig)); return; }
    if (lot && (lot.supabase !== supabase || new Set([...lot.keys, ...keys]).size > LOT_MAX)) lotAbschicken();
    if (!lot) { lot = { supabase, keys: new Set(), warten: [] }; setTimeout(lotAbschicken, 0); }
    for (const k of keys) lot.keys.add(k);
    lot.warten.push({ keys, sig, ok, nein });
  });
}
function abbruchFehler(sig) {
  const r = sig && sig.reason;
  if (r instanceof Error) return r;
  const e = new Error("Lesung abgebrochen"); e.name = "AbortError"; return e;
}
async function lotAbschicken() {
  const l = lot;
  if (!l) return;
  lot = null;
  const allein = l.warten.length === 1;
  let sig = allein ? l.warten[0].sig : null;
  if (!allein && l.warten.every((w) => w.sig)) {
    const ctrl = new AbortController();
    const pruefe = () => { if (l.warten.every((w) => w.sig.aborted)) ctrl.abort(); };
    for (const w of l.warten) w.sig.addEventListener("abort", pruefe, { once: true });
    sig = ctrl.signal;
  }
  if (!allein) for (const w of l.warten) if (w.sig) w.sig.addEventListener("abort", () => w.nein(abbruchFehler(w.sig)), { once: true });
  let aus;
  try { aus = await einmalLesen(l.supabase, [...l.keys], sig); }
  catch (e) { for (const w of l.warten) w.nein(allein ? e : abbruchFehler(w.sig)); return; }
  for (const w of l.warten) {
    if (aus === null) { w.ok(null); continue; }
    const teil = {};
    for (const k of w.keys) if (k in aus) teil[k] = aus[k];
    w.ok(teil);
  }
}

// ------------------------------------------------------------
//  R3.4 · PERF P5a (27.10.2026) — LA PORTE NE RENVOIE PAS CE QUE L'ONGLET A
//  DÉJÀ. Staging (master, CPU×4) : fuelreq, conf2, fuhrpark relus par la
//  porte à CHAQUE changement de vue (19 à 57 Ko). L'onglet garde la dernière
//  valeur lue de chaque clé avec sa version ; la porte versionnée
//  (20261029160300) répond « unveraendert » sans valeur quand la ligne,
//  LISIBLE pour l'appelant, porte encore cette version. La part (eigen) n'est
//  jamais gardée : elle se relit toujours. Changement de compte : vidé.
//  Porte versionnée absente (PGRST202/404) : la porte d'avant, pour la session.
// ------------------------------------------------------------
const tuerPuffer = new Map();
let pufferKonto;
let kontoVon = null;
let versioniertFehlt = false;
/** supabase.js dit qui est connecté (le tampon ne passe pas d'un compte à l'autre). */
export function tuerKontoSetzen(fn) { kontoVon = typeof fn === "function" ? fn : null; }
function tuerPufferAktuell() {
  const k = kontoVon ? kontoVon() : null;
  if (k !== pufferKonto) { tuerPuffer.clear(); pufferKonto = k; }
  return tuerPuffer;
}
/** Z1 24.12 : was dieser Tab durch diese Tür kennt ([Schlüssel, { value, version }]), für den Rechner im Hintergrund ; und dort hinein. Der Server prüft jede Version. */
export const tuerGelesen = () => [...tuerPufferAktuell()];
export function tuerNehmen(l) { const p = tuerPufferAktuell(); for (const [k, e] of l || []) if (!p.has(k)) p.set(k, e); }
const fehltFunktion = (error, status) => !!error && (error.code === "PGRST202" || error.code === "42883" || status === 404);

async function einmalLesen(supabase, keys, sig) {
  if (porteFehlt) return null;
  const puffer = tuerPufferAktuell();
  const versionen = keys.map((k) => { const e = puffer.get(k); return e ? e.version : null; });
  const versioniert = !versioniertFehlt && versionen.some((v) => v != null);
  let antwort;
  try {
    let rq = versioniert
      ? supabase.rpc("kv_tabellen_lesen_versioniert", { p_keys: keys, p_versionen: versionen })
      : supabase.rpc("kv_tabellen_lesen", { p_keys: keys });
    if (sig && rq && typeof rq.abortSignal === "function") rq = rq.abortSignal(sig);
    antwort = await rq;
  } catch (e) {
    if (sig && sig.aborted) throw e;
    console.warn("[w4-lesen] Tabellen-Lesetür nicht erreichbar — KV", e);
    return null;
  }
  const { data, error, status } = antwort || {};
  if (versioniert && fehltFunktion(error, status)) { versioniertFehlt = true; return einmalLesen(supabase, keys, sig); }
  if (error) {
    // 27.10.2026 W4 : porte pas encore posée (PGRST202 / 404) → KV pour la session, sans rebond à chaque clé
    if (error.code === "PGRST202" || error.code === "42883" || status === 404) porteFehlt = true;
    else console.warn("[w4-lesen] Tabellen-Lesetür lehnt ab — KV", error.message || error);
    return null;
  }
  const aus = {};
  for (const z of Array.isArray(data) ? data : []) {
    if (!z || typeof z.key !== "string") continue;
    if (z.quelle === "unveraendert") {
      const e = puffer.get(z.key);
      if (e) aus[z.key] = { value: e.value, version: e.version, da: true, eigen: false };   // sans tampon (ne devrait pas arriver) : absente, l'appelant relit
      continue;
    }
    // da faux = clé absente (lisible) ; une clé refusée n'est PAS dans la réponse (l'appelant prend son chemin ordinaire)
    // 27.10.2026 R3.2 : quelle 'eigen' = la PART d'une clé refusée (app_state_eigen_lesen,
    // 20261027070000) ; `eigen` dit à supabase.js d'écrire ensuite sur la part (kvEigen).
    aus[z.key] = z.da === false ? { value: null, version: null, da: false, eigen: false }
      : { value: z.value, version: z.version == null ? null : z.version, da: true, eigen: z.quelle === "eigen" };
    if (z.da !== false && z.quelle !== "eigen" && typeof z.value === "string" && z.version != null) puffer.set(z.key, { value: z.value, version: z.version });
    else puffer.delete(z.key);
    if (z.abweichung && z.abweichung !== "keine") {
      const m = z.key + "@" + z.version + ":" + z.abweichung;
      if (!gemeldet.has(m)) {
        gemeldet.add(m);
        console.warn(`[w4-lesen] ${leseDomaeneVon(z.key)} : Abweichung »${z.abweichung}« (${z.quelle}) — es gilt das KV`);
      }
    }
  }
  return aus;
}

/** Banc : remet l'état de module à zéro. */
export function _fuerBankZuruecksetzen() { gemeldet.clear(); porteFehlt = false; versioniertFehlt = false; tuerPuffer.clear(); }

export { KV_LESE_QUELLEN };
