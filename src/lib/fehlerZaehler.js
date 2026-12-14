// ============================================================
//  30.11.2026 · CLIENT-FEHLER-ZÄHLER (M3, correctif d'observabilité) — LE REFUS
//  QUE LE SERVEUR NE GARDE PAS. Un trigger ou une RPC qui refuse (42501, P0001,
//  22023, PT409…), une requête coupée par statement_timeout (57014) : la
//  transaction refusée emporte tout ce qu'elle aurait écrit, le serveur n'en
//  garde rien. Le client, lui, reçoit la réponse. Ce module en garde le COMPTE :
//   · le point de passage est le fetch du client Supabase (src/supabase.js,
//     `fehlerZaehlerFetch`) : TOUTE requête PostgREST y passe — storage.js,
//     kvEigen.js, la file d'écriture (son rejeu passe par window.storage), les
//     repositories qui appellent supabase.rpc. Un seul point, donc aucun double
//     compte ;
//   · on retient (cible, sqlstate) → n, rien d'autre. Cible : « rpc:<nom> »,
//     « tab:<table> », « kv:<préfixe> » (une clé app_state réduite au préfixe
//     de la liste blanche KV_PRAEFIXE : chat:konv:…_<Name> → kv:chat:konv,
//     ma:<Name> → kv:ma), ou « sonstige ». Jamais une valeur, un corps, un
//     message, un compte, un nom. Une RPC Lohn se compte sous son nom ;
//   · sqlstate : le `code` à 5 caractères de la réponse PostgREST, « netz »
//     (fetch rejeté alors que le navigateur se dit en ligne), « timeout_client »
//     (la borne de lecture de storage.js a coupé la requête). 401 (pas de
//     session) et codes PGRST* : pas comptés ;
//   · au plus UN envoi par minute, au plus 50 entrées, seulement en ligne
//     (rpc client_fehler_zaehlen, 20261130040000) ; le jour de Berlin est posé
//     par le serveur ;
//   · l'envoi du compteur ne se compte pas lui-même, un échec est avalé et le
//     lot est perdu (jamais rejoué) ; trois échecs, ou une porte absente, et le
//     compteur se tait jusqu'au rechargement ;
//   · interrupteur read_from["diag:fehler_zaehler"] = "an", posé par
//     backendFlag.js (konfigSetzen) ; AUS par défaut : rien retenu, rien envoyé.
//  Module SANS import (n°98). Fiche : docs/schalter/diag-fehler-zaehler.md
//  Bancs : src/__tests__/fehler-zaehler-1130/
// ============================================================
export const FEHLER_ZAEHLER_SCHALTER = "diag:fehler_zaehler";
export const FEHLER_TAKT_MS = 60 * 1000;
export const FEHLER_MAX_JE_AUFRUF = 50;
export const FEHLER_MAX_K = 100;
const MAX_OFFEN = 200;          // borne mémoire : au-delà, une cible neuve n'est pas retenue
const MAX_N = 100000;           // borne mémoire par entrée
const MAX_FEHLSCHLAEGE = 3;

/** MIROIR de client_fehler_ziel_pruefen (20261130040000) — banc d'égalité. Des mots du code, jamais un nom. */
export const KV_PRAEFIXE = Object.freeze([
  "app", "app:stammdaten", "app:ui",
  "backup", "chat", "chat:konv", "diag", "dispo", "file", "foto", "fuhrpark", "geo", "geoadr",
  "kraftstoff", "ln", "lohn", "ma", "material", "plan", "plan:index", "plan:praesenz", "plan:week",
  "projektierung", "projektierung:dossier", "route", "sakra", "team", "ui", "unterkunft", "verlauf",
  "state",
  "state:abschluss", "state:admin", "state:akten", "state:anschlaege", "state:anschlag", "state:antraege",
  "state:anwesen", "state:aufgabenerinnerung", "state:auditmappen", "state:azkeinstellungen",
  "state:azkkorrektur", "state:bareme", "state:baustelle", "state:baustellenfotos", "state:brett",
  "state:brettack", "state:buero", "state:bueroabschluss", "state:buerokonfig", "state:chatindex",
  "state:conf", "state:conf2", "state:dateien", "state:datencenter", "state:dispomsgs",
  "state:dispoprofiles", "state:distanzmatrix", "state:dokumentationen", "state:dokumente",
  "state:dokumentkatalog", "state:dokumentregister", "state:dossiers", "state:durchfuehrung",
  "state:elkontrolle", "state:erinner", "state:erloeszuordnung", "state:eventlog",
  "state:fahrgemeinschaft", "state:fahrgemeinschaften", "state:fileindex", "state:finanzen",
  "state:fuelreq", "state:fuelwk", "state:fuhrpark", "state:gfleitlinien", "state:hinweise", "state:ist",
  "state:kaskade", "state:ketten", "state:konten", "state:koordination", "state:kundenkataloge",
  "state:lehren", "state:ln", "state:lnanfragen", "state:lnklaerung", "state:lohn", "state:lohnabschluss",
  "state:lohnabzug", "state:lohneinstellungen", "state:lohnexporte", "state:lohnfreigabe",
  "state:lohnklaerung", "state:lohnkonditionen", "state:lohnkonfig", "state:lohnkosten",
  "state:lohnmonat", "state:lohnsaetze", "state:lohnsonderfall", "state:material", "state:monatsabschluss",
  "state:msgs", "state:nachfassen", "state:nachtraege", "state:nachweis", "state:nichtkonformitaeten",
  "state:notation", "state:notifstatus", "state:notifv2", "state:personalakte", "state:planungsfaelle",
  "state:projekte", "state:projektierung", "state:psaq", "state:qm", "state:qualis", "state:rechnreg",
  "state:rechnungzuordnung", "state:sakrakanal", "state:sentinelle", "state:showroom", "state:smart",
  "state:sonstige", "state:statistik", "state:steuerfaelle", "state:stunden", "state:tankbeleg",
  "state:tankbelegzuordnung", "state:unterkunft", "state:urlaubkuerzung", "state:verf",
  "state:verwaltung", "state:wa", "state:warueck", "state:weeks", "state:woerterbuch",
  "state:zaehler", "state:zeitbefunde",
]);
const KV_MENGE = new Set(KV_PRAEFIXE);
const NAME_RE = /^[a-z_][a-z0-9_]{0,62}$/;
const SQLSTATE_RE = /^[0-9A-Z]{5}$/;
const SELBST_RE = /\/rest\/v1\/rpc\/client_fehler_zaehlen(?:[?/#]|$)/;
const REST_RE = /\/rest\/v1\/(rpc\/)?([A-Za-z0-9_]+)/;

let an = false;
let gesperrt = false;           // trois échecs, ou porte absente : muet jusqu'au rechargement
let fehlschlaege = 0;
let sender = null;
let zeitgeber = null;
const offen = new Map();        // "ziel|sqlstate" → n
const meldungen = new Map();    // N1 (13.12) : "ziel|sqlstate" → le dernier message, nettoyé (meldungSaeubern)

// N1 (13.12.2026, lot réseau) — LE MESSAGE DU REFUS VOYAGE AVEC SON CODE. Le 23514 du 07.12 n'avait que son code :
// impossible de savoir quel garde l'avait levé. MIROIR EXACT de client_fehler_meldung_saeubern (20261213600400) —
// banc d'égalité ; le serveur nettoie de nouveau (lui seul fait foi). AUCUNE DONNÉE PERSONNELLE : seuls restent les
// mots ÉCRITS PAR LE CODE dans les messages de refus (FEHLER_WORTSCHATZ, généré depuis les migrations) ; tout autre
// mot (un nom, une valeur) devient « … ». Avant cela : première ligne ; e-mail, uuid, texte entre guillemets, nombre
// et montant retirés. 120 signes au plus. Le module reste SANS import (banc interaktion.backup-portee) : la liste est
// POSÉE par src/supabase.js (fehlerWortschatzSetzen) ; sans liste, aucun message ne part (le comportement du 30.11).
export const MELDUNG_MAX = 120;
let WORT_MENGE = null;
export function fehlerWortschatzSetzen(liste) { WORT_MENGE = Array.isArray(liste) && liste.length ? new Set(liste) : null; }
const LEER_RE = /[ \t\f\v\r\u00a0]+/g;
const BUCHSTABEN_RE = /[A-Za-zÄÖÜäöüß]+/g;
export function meldungSaeubern(text) {
  try {
    if (typeof text !== "string" || !WORT_MENGE) return null;
    const roh = text.split("\n")[0]
      .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+/g, "…")
      .replace(/[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}/g, "#")
      .replace(/„[^“”"]*[“”"]|"[^"]*"|«[^»]*»|'[^']*'/g, "„…“")
      .replace(/[0-9]+([.,][0-9]+)*/g, "#")
      .replace(/[ \t\f\v\r\u00a0]*€/g, "");
    const teile = roh.split(LEER_RE).filter((t) => t !== "")
      .map((t) => ((t.match(BUCHSTABEN_RE) || []).every((w) => WORT_MENGE.has(w)) ? t : "…"));
    const t = Array.from(teile.join(" ").replace(/…( …)+/g, "…").trim()).slice(0, MELDUNG_MAX).join("").trim();
    return t && t !== "…" ? t : null;
  } catch { return null; }
}

/** Pose l'interrupteur (backendFlag.js, à chaque carte lue). Éteint : la mémoire est vidée. */
export function fehlerZaehlerSetzen(wert) {
  an = wert === "an";
  if (!an) { offen.clear(); meldungen.clear(); if (zeitgeber) { clearTimeout(zeitgeber); zeitgeber = null; } }
}
export const fehlerZaehlerAn = () => an && !gesperrt;

/** Pose l'envoi : `(eintraege) => Promise` (src/supabase.js → rpc client_fehler_zaehlen). */
export function fehlerZaehlerSenderSetzen(fn) { sender = typeof fn === "function" ? fn : null; }

/** Une clé app_state → « kv:<préfixe> » de la liste blanche, ou « sonstige ». Le reste de la clé (id, semaine,
 *  nom) ne sort jamais : seul un préfixe de la liste, à la frontière « : » ou « _ », est gardé. */
export function kvPraefix(key) {
  if (typeof key !== "string" || !key) return "sonstige";
  const teile = key.replace(/^demo:/, "").split(":");
  const eins = teile[0];
  if (teile.length > 1) {
    const zwei = eins + ":" + teile[1];
    if (KV_MENGE.has(zwei)) return "kv:" + zwei;
    const stamm = eins + ":" + teile[1].split("_")[0];
    if (KV_MENGE.has(stamm)) return "kv:" + stamm;
  }
  if (KV_MENGE.has(eins)) return "kv:" + eins;
  const stamm1 = eins.split("_")[0];
  return KV_MENGE.has(stamm1) ? "kv:" + stamm1 : "sonstige";
}

function urlVon(u) {
  try { return String(u && typeof u === "object" && "url" in u ? u.url : u || ""); } catch { return ""; }
}

/** Les clés que nomme le filtre `key=` d'une requête app_state (eq., in.(…), like.). */
function schluesselAusUrl(url) {
  try {
    const q = url.indexOf("?");
    if (q < 0) return [];
    const p = new URLSearchParams(url.slice(q + 1)).get("key");
    if (!p) return [];
    const m = /^(eq|like|ilike|in)\.(.*)$/s.exec(p);
    if (!m) return [];
    if (m[1] === "in") return m[2].replace(/^\(|\)$/g, "").split(",").map((s) => s.trim().replace(/^"|"$/g, "")).filter(Boolean);
    return [m[2].replace(/[%*]+$/, "")];
  } catch { return []; }
}
function schluesselAusKoerper(body) {
  try {
    if (typeof body !== "string") return [];
    const m = /"key"\s*:\s*"((?:[^"\\]|\\.){1,200})"/.exec(body.slice(0, 4000));
    return m ? [m[1]] : [];
  } catch { return []; }
}

/** La cible d'une requête PostgREST, ou null (hors /rest/v1/, ou l'envoi du compteur lui-même). */
export function zielAusAnfrage(u, o) {
  const url = urlVon(u);
  if (SELBST_RE.test(url)) return null;
  const m = REST_RE.exec(url);
  if (!m) return null;
  const name = m[2];
  if (m[1]) return NAME_RE.test(name) ? "rpc:" + name : "sonstige";
  if (name !== "app_state") return NAME_RE.test(name) ? "tab:" + name : "sonstige";
  let keys = schluesselAusUrl(url);
  if (!keys.length) keys = schluesselAusKoerper(o && o.body);
  const ziele = [...new Set(keys.map(kvPraefix))];
  return ziele.length === 1 ? ziele[0] : "tab:app_state";
}

/** Retient UN refus. Éteint, cible ou état hors forme : rien. Ne jette jamais. */
export function fehlerMerken(ziel, sqlstate, meldung = null) {   // N1 (13.12) : `meldung` = le message du refus (seulement pour un vrai SQLSTATE)
  try {
    if (!an || gesperrt || typeof ziel !== "string" || !ziel) return;
    if (!(SQLSTATE_RE.test(sqlstate) || sqlstate === "netz" || sqlstate === "timeout_client")) return;
    const k = ziel + "|" + sqlstate;
    if (offen.has(k)) offen.set(k, Math.min(offen.get(k) + 1, MAX_N));
    else if (offen.size < MAX_OFFEN) offen.set(k, 1);
    else return;
    if (SQLSTATE_RE.test(sqlstate)) { const m = meldungSaeubern(meldung); if (m) meldungen.set(k, m); }
    if (!zeitgeber) zeitgeber = setTimeout(fehlerZaehlerSenden, FEHLER_TAKT_MS);
  } catch { /* le compteur ne gêne jamais une requête */ }
}

const offline = () => { try { return typeof navigator !== "undefined" && navigator.onLine === false; } catch { return false; } };
const porteAbsente = (e) => !!e && (e.code === "PGRST202" || e.code === "42883" || e.status === 404);

/** Envoie le lot en attente (minuteur ; exporté pour le banc). */
export function fehlerZaehlerSenden() {
  zeitgeber = null;
  try {
    if (!an || gesperrt || !offen.size || !sender) { offen.clear(); meldungen.clear(); return; }
    if (offline()) { zeitgeber = setTimeout(fehlerZaehlerSenden, FEHLER_TAKT_MS); return; }   // hors ligne : on garde, on réessaie dans une minute
    const los = [];
    for (const [k, n] of offen) {
      if (los.length >= FEHLER_MAX_JE_AUFRUF) break;
      const i = k.lastIndexOf("|");
      const teil = Math.min(n, FEHLER_MAX_K);
      const m = meldungen.get(k);
      los.push(m ? { ziel: k.slice(0, i), sqlstate: k.slice(i + 1), k: teil, m } : { ziel: k.slice(0, i), sqlstate: k.slice(i + 1), k: teil });
      if (n > teil) offen.set(k, n - teil); else { offen.delete(k); meldungen.delete(k); }
    }
    if (offen.size) zeitgeber = setTimeout(fehlerZaehlerSenden, FEHLER_TAKT_MS);
    const s = sender;
    Promise.resolve().then(() => s(los)).then(
      () => { fehlschlaege = 0; },
      (e) => { fehlschlaege++; if (fehlschlaege >= MAX_FEHLSCHLAEGE || porteAbsente(e)) fehlerZaehlerVerstummen(); },
    ).catch(() => { /* jamais */ });
  } catch { /* idem */ }
}

function fehlerZaehlerVerstummen() {
  gesperrt = true; offen.clear(); meldungen.clear();
  if (zeitgeber) { clearTimeout(zeitgeber); zeitgeber = null; }
}

function istFrist(e, o) {
  try {
    if (e && (e.frist === true || e.name === "TimeoutError")) return true;
    const sig = o && o.signal;
    return !!(sig && sig.aborted && sig.reason && (sig.reason.frist === true || sig.reason.name === "TimeoutError"));
  } catch { return false; }
}
const istAbbruch = (e) => !!e && (e.name === "AbortError" || e.code === "ABORT_ERR");

function antwortPruefen(r, ziel) {
  try {
    if (!r || r.ok !== false || r.status === 401 || typeof r.clone !== "function") return;
    Promise.resolve().then(() => r.clone().json()).then((b) => {
      const c = b && typeof b === "object" ? b.code : null;
      if (typeof c === "string" && SQLSTATE_RE.test(c)) fehlerMerken(ziel, c, typeof b.message === "string" ? b.message : null);
    }).catch(() => { /* corps illisible : pas compté */ });
  } catch { /* idem */ }
}

/** Enveloppe le fetch du client Supabase. Éteint : la requête part et revient telle quelle (aucun regard). */
export function fehlerZaehlerFetch(f) {
  return (u, o) => {
    if (!an || gesperrt) return f(u, o);
    let ziel = null;
    try { ziel = zielAusAnfrage(u, o); } catch { ziel = null; }
    if (!ziel) return f(u, o);
    const p = f(u, o);
    if (!p || typeof p.then !== "function") return p;
    return p.then((r) => { antwortPruefen(r, ziel); return r; }, (e) => {
      try {
        if (istFrist(e, o)) fehlerMerken(ziel, "timeout_client");
        else if (!istAbbruch(e) && !offline()) fehlerMerken(ziel, "netz");
      } catch { /* idem */ }
      throw e;
    });
  };
}

/** Pour les bancs uniquement. */
export function fehlerZaehlerZuruecksetzen() {
  an = false; gesperrt = false; fehlschlaege = 0; sender = null; offen.clear(); meldungen.clear();
  if (zeitgeber) { clearTimeout(zeitgeber); zeitgeber = null; }
}
export const fehlerZaehlerOffen = () => [...offen].map(([k, n]) => { const i = k.lastIndexOf("|"); return { ziel: k.slice(0, i), sqlstate: k.slice(i + 1), n }; });
