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
import { versetztFetch } from "./versetzt1223.js"; import { schalterAn, schalterAnGemerkt } from "../data/backendFlag.js";
import { LESE_RPCS, VOLATILE_LESER } from "./leseAufrufe.js";
import { aufSchreiben } from "./storage.js"; import { STILL_SCHALTER, VERSTECKT_MS, stillLesen, stillNachZeugnis, schluesselDer, istReleve } from "./stillLesen1225.js"; import { NUR_NEUES_SCHALTER, nurNeues } from "./nurNeues1225.js"; import { teileGeneration, teileLaden, teileMerken } from "./geraetTeile1224.js";

export const FRISCHE_SCHALTER = "lesen:frische_15s";
export const FRISCHE_MS = 15_000;

const eintraege = new Map();   // clé → { p, am (null tant qu'en vol), wert, sitzung }
let sitzung = 0;
let horcht = false;
let verstecktSeit = null;

// Z1 25.12 (lesen:still_1225, AUS : rien) : ce que le canal temps réel atteste inchangé ne repart pas ; la preuve (window.storage.stillSeit) vient de src/supabase.js, dans un Worker de la page (stillZeugnis).
const magazin = () => (typeof window !== "undefined" && window.storage) || null;
let imWorker = false, stillSeit = (k, ab) => { const s = magazin(); return !!s && typeof s.stillSeit === "function" && s.stillSeit(k, ab) === true; };
export function stillQuelleSetzen(fn) { stillSeit = typeof fn === "function" ? fn : null; }
/** La page → le Worker : ce que le canal atteste à cet instant, ou null (éteint, canal fermé). */
export function stillZeugnis() { try { const s = magazin(); if (!stillAn() || !s || typeof s.stillZeugnis !== "function") return null; const z = s.stillZeugnis(); return z ? { ...z, am: Date.now(), leer: STILL.leerAm() } : null; } catch { return null; } }
/** Le Worker, avant chaque passage : null → plus rien n'est attesté, tout se relit. */
export function stillZeugnisNehmen(z) { imWorker = true; stillSeit = stillNachZeugnis(z || null); }
const stillAn = () => { try { return !!stillSeit && schalterAn(STILL_SCHALTER); } catch { return false; } };
export const STILL = stillLesen({ an: stillAn, still: (k, ab) => { try { return !!stillSeit && stillSeit(k, ab) === true; } catch { return false; } } });

export const NUR_NEUES = nurNeues({ an: () => { try { return schalterAnGemerkt(NUR_NEUES_SCHALTER); } catch { return false; } }, geraet: { laden: teileLaden, merken: teileMerken, generation: teileGeneration } });   // Z1 25.12 (lesen:nur_neues_1225, AUS) : une réponse identique ne voyage plus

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
        if (verstecktSeit != null && Date.now() - verstecktSeit > FRISCHE_MS) eintraege.clear(); if (verstecktSeit != null && Date.now() - verstecktSeit > VERSTECKT_MS) STILL.leeren();
        verstecktSeit = null;
      });
      if (typeof window !== "undefined" && typeof window.addEventListener === "function") window.addEventListener("online", () => STILL.leeren());   // le réseau revient : le canal a pu manquer des signaux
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
  if (was && typeof was === "object" && typeof was.key === "string" && was.key) STILL.schluesselWeg(was.key); else if (typeof was !== "string" && !imWorker) STILL.leeren();   // dans le Worker, l'attestation de la page décide
  for (const fn of ereignisHorcher) { try { fn(was); } catch { /* un abonné n'interrompt jamais le canal */ } }
  if (!eintraege.size) return;
  if (was && typeof was === "object" && typeof was.key === "string" && was.key) { frischVergessen("kv:kopf:" + was.key); return; }
  if (typeof was === "string" && was) { frischVergessen(was); return; }
  eintraege.clear();
}

/** Changement de compte : rien d'une session ne sert à la suivante. */
export function frischSitzungWechsel() { sitzung++; eintraege.clear(); STILL.leeren(); NUR_NEUES.leeren(); }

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
    // Z1 25.12 : ces deux règles connaissent leurs lectures par leur nom exact ; elles passent avant la question « lecture ou écriture », que « kv_tabellen_lesen_versioniert » trompait
    if (stillAn()) {
      if (istReleve(t)) return Promise.resolve(f(u, o)).then((res) => { if (res && res.ok) return res.clone().text().then((x) => { STILL.releve(x); return res; }, () => res); return res; });
      const keys = schluesselDer(t);
      if (keys) { horchen(); const name = [t.methode, t.url, t.body || "", kopfWert(t.headers, "accept"), kopfWert(t.headers, "prefer"), kopfWert(t.headers, "range"), kopfWert(t.headers, "accept-profile")].join("|");
        const da = STILL.holen(name); if (da) return Promise.resolve(antwortAus(da));
        const mit = STILL.mitfahren(name); if (mit) return mit.then((a) => (a ? antwortAus(a) : f(u, o)));
        const marke = STILL.marke(), los = Promise.resolve(f(u, o)); STILL.unterwegs(name, keys, marke, los.then((res) => (res && res.status === 200 ? abbild(res) : null)).then((a) => { if (a) STILL.legen(name, keys, marke, a); return a; }, () => null)); return los; }
    }
    const neu = NUR_NEUES.lesen(t, f, u, o); if (neu) return neu;
    if (!istLesend(t)) {
      if (!eintraege.size && !stillAn()) return f(u, o);
      const vergessen = () => { frischVergessen("rpc:"); kopfVergessenFuer(t); STILL.schreibt(t.url, t.body); };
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
