// ============================================================
//  11.11.2026 · LOT FRAÎCHEUR (A.l-frische) — PR-tl-l-02 / PR-tl-l-03.
//  Interrupteur read_from["lesen:frische_15s"] = "an" (AUS par défaut,
//  fiche docs/schalter/lesen-frische-15s.md).
//
//  LA RÈGLE (décision de A) :
//   ① une requête en vol se partage : même clé, une seule requête ;
//   ② une réponse peut être resservie pendant 15 s au plus, dans la même
//      session (changement de compte = tout oublié) ;
//   ③ elle est oubliée tout de suite :
//      - par une écriture de la même clé (bus `aufSchreiben` de storage.js ;
//        pour les portes rpc, toute requête d'écriture qui part de ce client,
//        vue par `frischeFetch`, oublie toute la famille « rpc: ») ;
//      - par un événement temps réel portant sur cette clé (`frischEreignis`) ;
//      - par un retour au premier plan après plus de 15 s caché.
//
//  ÉTEINT : `frischLesen` appelle `lesen()` tel quel, rien n'est gardé, rien
//  n'est partagé ici — le chemin d'avant. Le partage en vol de `sKopf`
//  (PR-tl-l-03 de a/l-storage) reste celui de storage.js.
//
//  Clés : « kv:kopf:<clé> » (la tête d'une clé app_state, storage.js sKopf),
//  « rpc:<nom>:<corps>|<jeton> » (une porte de TEAM_LESER, src/supabase.js).
// ============================================================
import { versetztFetch } from "./versetzt1223.js"; import { schalterAn } from "../data/backendFlag.js";
import { LESE_RPCS, VOLATILE_LESER } from "./leseAufrufe.js";
import { aufSchreiben } from "./storage.js";

export const FRISCHE_SCHALTER = "lesen:frische_15s";
export const FRISCHE_MS = 15_000;

const eintraege = new Map();   // clé → { p, am (null tant qu'en vol), wert, sitzung }
let sitzung = 0;
let horcht = false;
let verstecktSeit = null;

export function frischeAn() {
  try { return schalterAn(FRISCHE_SCHALTER); } catch { return false; }
}

function klonen(w) {
  if (w == null || typeof w !== "object") return w;
  try { return structuredClone(w); } catch { return JSON.parse(JSON.stringify(w)); }
}

function horchen() {
  if (horcht) return;
  horcht = true;
  try { aufSchreiben((key) => { if (typeof key === "string" && key) frischVergessen("kv:kopf:" + key); }); } catch { /* banc sans bus */ }
  try {
    if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "hidden") { verstecktSeit = Date.now(); return; }
        if (verstecktSeit != null && Date.now() - verstecktSeit > FRISCHE_MS) eintraege.clear();
        verstecktSeit = null;
      });
    }
  } catch { /* hors navigateur */ }
}

/** Lit `schluessel` par `lesen()` selon la règle ①②③ (interrupteur allumé), ou tel quel (éteint).
 *  Chaque appelant reçoit sa copie (`kopie`). Une lecture qui échoue, ou que `behalten` refuse
 *  (par défaut : null/undefined, « je ne sais pas »), n'est pas gardée. */
export function frischLesen(schluessel, lesen, { behalten = (w) => w != null, kopie = klonen } = {}) {
  if (!frischeAn()) return lesen();
  horchen();
  const e = eintraege.get(schluessel);
  if (e && e.sitzung === sitzung) {
    if (e.am == null) return e.p.then(kopie);
    const alter = Date.now() - e.am;
    if (alter >= 0 && alter <= FRISCHE_MS) return Promise.resolve(kopie(e.wert));
  }
  const eintrag = { p: null, am: null, wert: undefined, sitzung };
  eintrag.p = Promise.resolve().then(lesen).then(
    (w) => { if (eintraege.get(schluessel) === eintrag) { if (behalten(w)) { eintrag.am = Date.now(); eintrag.wert = w; } else eintraege.delete(schluessel); } return w; },
    (err) => { if (eintraege.get(schluessel) === eintrag) eintraege.delete(schluessel); throw err; });
  eintraege.set(schluessel, eintrag);
  return eintrag.p.then(kopie);
}

/** Oublie une clé ; une clé qui finit par « : » oublie toute la famille. */
export function frischVergessen(schluessel) {
  if (typeof schluessel !== "string" || !schluessel) return;
  if (!schluessel.endsWith(":")) { eintraege.delete(schluessel); return; }
  for (const k of [...eintraege.keys()]) if (k.startsWith(schluessel)) eintraege.delete(k);
}

/** Temps réel : `{ key }` d'app_state (la tête de cette clé), ou une famille (« rpc: »). */
const ereignisHorcher = new Set();
/** Être prévenu de CHAQUE événement temps réel (planspielFassung/direkt/leseFenster.js) ; rend le geste qui retire l'abonné. */
export function aufFrischEreignis(fn) { ereignisHorcher.add(fn); return () => ereignisHorcher.delete(fn); }
export function frischEreignis(was) {
  for (const fn of ereignisHorcher) { try { fn(was); } catch { /* un abonné n'interrompt jamais le canal */ } }
  if (!eintraege.size) return;
  if (was && typeof was === "object" && typeof was.key === "string" && was.key) { frischVergessen("kv:kopf:" + was.key); return; }
  if (typeof was === "string" && was) { frischVergessen(was); return; }
  eintraege.clear();
}

/** Changement de compte : rien d'une session ne sert à la suivante. */
export function frischSitzungWechsel() { sitzung++; eintraege.clear(); }

// Les 18 portes relues à chaque ouverture de Kommunikation › Team (relevé M2.p-tl-l, build local
// @145305cc5 : scripts/profils-1111/tl-l-rouges.rouge.mjs --nur 02), et leurs replis d'avant les portes « _schlank ».
export const TEAM_LESER = Object.freeze([
  "alle_kanal_profil_lesen_schlank", "alle_kanal_profil_lesen", "team_anforderungen_lesen", "team_eingaenge_lesen",
  "dispo_team_konten", "team_namen_lesen", "dispo_gruppe_seit_lesen", "dispo_chat_angeheftet_lesen",
  "dispo_chat_termine_lesen", "team_alle_zitate", "team_alle_geburtstage_heute", "team_reaktionen_lesen",
  "team_chat_merker_lesen", "team_chat_archiv_lesen", "dispo_dm_stumm_lesen", "dispo_chat_umfragen_lesen",
  "team_gruppen_meine_schlank", "team_gruppen_meine", "team_bearbeitet_lesen", "team_alle_lesen",
]);
const TEAM = new Set(TEAM_LESER);
const LESE_NAMEN = new Set([...LESE_RPCS, ...Object.keys(VOLATILE_LESER), ...TEAM_LESER, "chat_faden_bilanz", "chat_ungelesen_tabellen", "waechter_uhr_stand", "betriebsdaten_zaehlen"]);   // tl-l-02 (12.11, M2.fautes-app) : 4 portes de LECTURE (STABLE en base) au nom hors règle — prises pour une écriture, elles vidaient « rpc: » (chat:bilanz=server : badges à chaque ouverture de Team)
export function istLeseRpc(name) {
  return typeof name === "string" && (/_lesen$|_lesbar$|^meine_/.test(name) || LESE_NAMEN.has(name));
}

function anfrageTeile(u, o) {
  let url = u, methode = o && o.method, headers = o && o.headers, body = o && o.body;
  try { if (u && typeof u === "object" && "url" in u) { url = u.url; methode = methode || u.method; headers = headers || u.headers; } } catch { /* requête opaque */ }
  return { url: String(url || ""), methode: String(methode || "GET").toUpperCase(), headers, body };
}
function kopfWert(headers, name) {
  try {
    if (!headers) return "";
    if (typeof headers.get === "function") return headers.get(name) || "";
    const k = Object.keys(headers).find((x) => x.toLowerCase() === name);
    return k ? String(headers[k]) : "";
  } catch { return ""; }
}
function istLesend(t) {
  if (t.methode === "GET" || t.methode === "HEAD" || t.methode === "OPTIONS") return true;
  const r = /\/rest\/v1\/rpc\/([A-Za-z0-9_]+)/.exec(t.url);
  return !!r && istLeseRpc(r[1]);
}

// La réponse gardée : status, en-têtes, corps texte ; chaque appelant reçoit une Response neuve.
async function abbild(res) {
  const text = await res.clone().text();
  const headers = []; try { res.headers.forEach((v, k) => headers.push([k, v])); } catch { /* sans en-têtes */ }
  return { status: res.status, statusText: res.statusText, headers, text, ok: res.ok };
}
function antwortAus(a) { return new Response(a.status === 204 || a.status === 205 ? null : a.text, { status: a.status, statusText: a.statusText, headers: a.headers }); }

// Une écriture qui nomme une clé (URL ou corps) oublie la tête gardée de cette clé.
function kopfVergessenFuer(t) {
  const text = t.url + " " + (typeof t.body === "string" ? t.body : "");
  for (const k of [...eintraege.keys()]) {
    if (!k.startsWith("kv:kopf:")) continue;
    const key = k.slice(8);
    if (text.includes(key) || text.includes(encodeURIComponent(key))) eintraege.delete(k);
  }
}

/** Enveloppe le fetch du client Supabase (src/supabase.js).
 *  Allumé : une porte de TEAM_LESER (POST rest/v1/rpc/<nom>) se lit par `frischLesen`, clé
 *  « rpc:<nom>:<corps> » + le jeton de la session ; seule une réponse 2xx est gardée.
 *  Toute requête d'écriture oublie la famille « rpc: », et la tête de toute clé qu'elle nomme, à
 *  son départ et à son retour (une lecture partie pendant l'écriture ne sert personne après elle).
 *  Éteint, rien de gardé : la requête part telle quelle. */
export function frischeFetch(f0) { const f = versetztFetch(f0);   // K11 23.12 (perf:geraete_versetzt_1223, AUS : le même appel, dans le même tour) : ce que la mémoire sert ici n'attend jamais
  return (u, o) => {
    const t = anfrageTeile(u, o);
    if (!istLesend(t)) {
      if (!eintraege.size) return f(u, o);
      const vergessen = () => { frischVergessen("rpc:"); kopfVergessenFuer(t); };
      vergessen();
      const p = f(u, o);
      const nach = vergessen;
      if (p && typeof p.then === "function") p.then(nach, nach);
      return p;
    }
    const r = t.methode === "POST" && /\/rest\/v1\/rpc\/([A-Za-z0-9_]+)/.exec(t.url);
    if (!r || !TEAM.has(r[1]) || (t.body != null && typeof t.body !== "string") || !frischeAn()) return f(u, o);
    const schluessel = "rpc:" + r[1] + ":" + (t.body || "") + "|" + kopfWert(t.headers, "authorization") + "|" + kopfWert(t.headers, "accept") + "|" + kopfWert(t.headers, "prefer");
    return frischLesen(schluessel, () => Promise.resolve(f(u, o)).then(abbild), { behalten: (a) => !!a && a.ok, kopie: (a) => a }).then(antwortAus);
  };
}

/** Banc seulement. */
export function _frischeZustand() { return { n: eintraege.size, keys: [...eintraege.keys()], sitzung }; }
