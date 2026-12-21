// ============================================================
//  Diagnose — Fehler-/Ereignis-Log (CORRECTION 3, Cockpit Santé).
//  Petite file d'erreurs en mémoire + miroir localStorage, alimentée par
//  window.onerror et window.onunhandledrejection. Sert l'écran
//  « System-Health / Diagnose » (nur Administrator) :
//    · (a) erreurs/bugs remontés en direct (JS + promesses rejetées),
//    · (e) résumé (Zusammenfassung) de ce même journal.
//  Aucune dépendance React → testable sans DOM. Toutes les entrées sont
//  bornées (ring buffer) pour ne jamais faire gonfler le stockage.
// ============================================================

import { DEMO } from "../../lib/storage.js";
import { schalterAn } from "../../lib/schalterKarte.js";   // T44 B9 : interrupteur de la maske, AUS par défaut

export const DIAG_KEY = "diag:errors";
export const DIAG_MAX = 50; // borne dure du journal (ring buffer)

// Buffer en mémoire = source de vérité pendant la session.
let _buffer = [];
let _installed = false;

const uid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "e-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);

function ls() {
  try {
    return (typeof localStorage !== "undefined") ? localStorage : null;
  } catch { return null; }
}

function persist() {
  // Mode DÉMO = banc de recette : le journal reste EN MÉMOIRE, jamais écrit
  // dans le vrai localStorage (même contrat d'isolation que sSet/storage.js).
  if (DEMO) return;
  const s = ls();
  if (!s) return;
  try { s.setItem(DIAG_KEY, JSON.stringify(_buffer.slice(0, DIAG_MAX))); } catch { /* Quota / privé */ }
}

/** Recharge le journal depuis localStorage (idempotent).
 *
 *  S108-7 (BUGS-947) — LA DEMO MONTRAIT LE JOURNAL D ERREURS DE LA PRODUCTION.
 *  `persist` et `pushFehler` ne touchent PAS le vrai `localStorage` en demo
 *  (`if (DEMO) return`, deux fois au-dessus) : la demo n ecrit donc rien. Mais
 *  cette lecture-ci, elle, allait chercher la clef reelle `diag:errors` : une
 *  session de demonstration affichait les erreurs REELLES de la maison, et le
 *  monde de demonstration cessait d etre un monde a part. La demo lit donc ce
 *  qu elle a elle-meme en memoire, rien d autre — le pendant exact des deux
 *  gardes d ecriture. */
export function ladeDiagnose() {
  if (DEMO) return _buffer;
  const s = ls();
  if (!s) return _buffer;
  try {
    const raw = s.getItem(DIAG_KEY);
    if (raw) {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) _buffer = arr.filter((e) => e && typeof e === "object" && !Array.isArray(e)).map((e) => (["message", "quelle", "kategorie"].some((k) => e[k] != null && typeof e[k] !== "string") ? { ...e, message: String(e.message ?? ""), quelle: String(e.quelle ?? ""), kategorie: String(e.kategorie ?? "sonstige") } : e)).slice(0, DIAG_MAX);   // 11.11.2026 (audit diagnose-demo) : une entrée abîmée (null, texte) dans le miroir blanchissait l'écran Diagnose (`e.typ` sur null) ; revue 11.11 : un champ-objet (message/quelle/kategorie) aussi, rendu en enfant React — ramené au texte
    }
  } catch { /* JSON cassé → on ignore */ }
  return _buffer;
}

/** Normalise + ajoute une entrée en tête. Renvoie l'entrée créée. */
export function pushFehler({ typ = "fehler", kategorie = "manuell", message = "", quelle = "", stack = "" } = {}) {
  const eintrag = {
    id: uid(),
    ts: new Date().toISOString(),
    typ: typ === "warnung" ? "warnung" : "fehler",
    kategorie: String(kategorie || "manuell"),
    message: String(message || "").slice(0, 500),
    quelle: String(quelle || "").slice(0, 300),
    stack: String(stack || "").slice(0, 2000),
  };
  _buffer.unshift(eintrag);
  if (_buffer.length > DIAG_MAX) _buffer.length = DIAG_MAX;
  persist();
  sageEs();
  //  B.t25 (train 25, k4-lesen ⑤) : seules les ERREURS partent au serveur. Une
  //  « warnung » de diagnostic (p. ex. planFolger « Rechte nicht rechtzeitig
  //  geladen ») reste au journal local : un onglet qui ne fait que lire
  //  n'écrit jamais (state:eventlog compris).
  if (eintrag.typ === "fehler") anServer(eintrag);
  return eintrag;
}

// ------------------------------------------------------------
//  LAUF 4 · sante-prod S2 (A.sante, T0 du 06.11.2026) — LES ERREURS CLIENT
//  N'ARRIVAIENT JAMAIS AU SERVEUR : ce journal ne vivait que dans le
//  localStorage de l'appareil, et l'écran System-Health ne voyait que celui
//  de l'admin. Chaque entrée part AUSSI au journal (`logEreignis`, domaene
//  « system », aktion « client_fehler »), avec trois garde-fous :
//    · NETTOYÉE : uuid → {uuid}, e-mail → {email}, nombres de 4 chiffres et
//      plus → 9, paramètres d'URL coupés ; tronquée à 300 ; JAMAIS la stack
//      (aucune donnée personnelle, aucun chemin de code exploitable) ;
//    · PLAFONNÉE : 10 envois par session, et une même empreinte
//      (kategorie + quelle + message nettoyé) au plus une fois par 10 min ;
//    · RIEN EN DEMO (le banc de recette ne parle pas au journal réel).
//  Le journal se charge à la demande (import paresseux) : errorLog s'installe
//  avant tout le reste et ne doit tirer ni le KV ni TanStack. Un envoi qui
//  échoue se tait : il ne doit jamais rentrer ici comme une nouvelle erreur.
//  Décision §0 : par analogie avec Q-143 (« tâche serveur ») et la règle
//  « aucune donnée personnelle ».
// ------------------------------------------------------------
export const SERVER_MAX_PRO_SITZUNG = 10;
export const SERVER_SPERRE_MS = 10 * 60 * 1000;
export const SERVER_TEXT_MAX = 300;
let _gesendet = 0;
let _imVersand = false;
const _zuletzt = new Map();   // empreinte → Date.now() du dernier envoi
let _versand = Promise.resolve();

const UUID_RE = /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi;
const MAIL_RE = /[^\s@<>()"',;:]+@[^\s@<>()"',;:]+\.[a-z]{2,}/gi;
const ZAHL_RE = /\d{4,}/g;
const URL_PARAM_RE = /([a-z][a-z0-9+.-]*:\/\/[^\s?#]*)[?#][^\s]*/gi;

// ------------------------------------------------------------
//  P2 B9 (14.11.2026, registre TRAIN-42.txt:33 ; verdict M6.CTRL : écrivain
//  unique M3.plan-b, SANS interrupteur, relecture DIAG) — LES DEUX CHOSES QUE
//  LE DERNIER FILET LAISSAIT PASSER.
//
//  Ce fichier est écrit pour être le dernier filet : « Nettoie un texte avant
//  qu'il quitte l'appareil ». Les trois champs envoyés au serveur (`kategorie`,
//  `quelle`, `message`, dans `anServer`) passent tous par lui. Il laissait
//  pourtant sortir précisément les deux choses qui ouvrent une porte.
//
//  ① L'ADRESSE APPELÉE, AVEC SES PARAMÈTRES. `URL_PARAM_RE` exige un schéma —
//     le `://` est obligatoire. Or une application à page unique ne fabrique
//     presque jamais d'URL absolue : ses appels sont `/rest/v1/…?apikey=…`,
//     `/auth/v1/token?grant_type=…`, et c'est exactement ce que porte le
//     message d'un `fetch` qui échoue. Tout ce qui suit le `?` partait tel quel.
//     `REL_PARAM_RE` coupe donc aussi les chemins relatifs — query ET fragment,
//     car une route d'app peut porter un jeton après le `#`.
//     CE QU'IL NE FAUT PAS CASSER : une phrase ordinaire. « Wo ist die Schicht?
//     Sie fehlt im Plan » ne doit pas perdre sa fin sous prétexte qu'elle porte
//     un point d'interrogation. D'où la frontière exigée devant le chemin
//     (début de texte, espace, guillemet, parenthèse ou chevron) ET le `/` qui
//     doit la suivre immédiatement : « und/oder? » ne bouge pas, parce que son
//     `/` est collé à une lettre. Le CHEMIN, lui, reste lisible : un rapport
//     d'erreur sans l'adresse appelée ne sert plus à rien.
//
//  ② LE JETON QUI L'AUTORISE. Rien ne masquait un JWT. On pourrait croire que
//     `ZAHL_RE` (quatre chiffres ou plus) en abîme assez pour le rendre
//     inutile : non. Un JWT est du base64url, surtout des lettres ; les suites
//     de quatre chiffres y sont rares. Il arrivait au serveur quasiment entier
//     — et un jeton entier, c'est une session que quelqu'un peut reprendre.
//     `JWT_RE` demande la FORME d'un jeton : `eyJ…` (un en-tête JSON encodé),
//     puis au moins deux parties base64url séparées par des points. Un mot
//     allemand qui commence par « eyJ » n'en est pas un et reste lisible : un
//     masque trop large rendrait les rapports illisibles, et on ne s'en
//     apercevrait qu'au moment d'en avoir besoin.
//
//  ORDRE DES PASSES. Les URL d'abord (elles emportent souvent le jeton avec la
//  query), le JWT ensuite, puis les règles d'avant — inchangées. Le jeton est
//  traité AVANT `UUID_RE` et `ZAHL_RE` pour qu'aucune des deux ne le morde en
//  chemin et ne l'empêche d'être reconnu comme jeton.
// ------------------------------------------------------------
//  Réserve de la relecture DIAG (14.11, …t7ap) : la frontière ne connaissait
//  que l'espace, le guillemet, la parenthèse et le chevron. Un chemin collé à
//  « = », « : », « [ », « , » ou à un accent grave gardait donc sa query —
//  « url=/rest/v1/x?apikey=… », « GET:/auth/v1/token?refresh_token=… »,
//  « [/rest/v1/plan?select=*] ». Le deuxième cas est le plus coûteux : un
//  refresh token n'est PAS un JWT, `JWT_RE` ne le voit pas, et il sortait
//  entier. Les crochets sont aussi exclus des deux classes de fin, pour qu'un
//  « ] » fermant reste à sa place au lieu de partir avec la query.
const REL_PARAM_RE = /(^|[\s"'(<=:,[`])(\/[^\s?#"'()<>[\]]*)[?#][^\s"'()<>[\]]*/g;
const JWT_RE = /\beyJ[A-Za-z0-9_-]{5,}\.[A-Za-z0-9_-]{5,}(?:\.[A-Za-z0-9_-]{5,})?/g;

// ------------------------------------------------------------
//  T44 (reprise du lot 42 B9, ordre M3 jfoh du 16.11) — INTERRUPTEUR.
//  Le correctif ci-dessus change CE QUI EST ÉCRIT dans le journal et ce qui
//  part au serveur : c'est un comportement neuf, donc il passe derrière une
//  clé et il est livré ÉTEINT. AUS = `fehlerBereinigen` rend mot pour mot ce
//  qu'il rendait avant B9 (URL absolues, UUID, e-mail, nombres longs), au bit
//  près. Le lecteur de la carte ne doit jamais faire tomber le dernier filet :
//  s'il jette, on reste AUS.
//  Fiche : docs/schalter/diagnose-fehlerlog-maske.md
// ------------------------------------------------------------
export const FEHLERLOG_MASKE_SCHALTER = "diagnose:fehlerlog_maske";
export function fehlerlogMaskeAn() { try { return schalterAn(FEHLERLOG_MASKE_SCHALTER) === true; } catch { return false; } }

/** Nettoie un texte avant qu'il quitte l'appareil. Fonction pure. */
export function fehlerBereinigen(text, max = SERVER_TEXT_MAX) {
  let t = String(text || "").replace(URL_PARAM_RE, "$1");
  if (fehlerlogMaskeAn()) {                 //  AUS : on saute les deux passes neuves, rien d'autre ne change
    t = t
      .replace(REL_PARAM_RE, "$1$2")        //  B9 ① : les chemins relatifs aussi
      .replace(JWT_RE, "{jwt}");            //  B9 ② : le jeton ne sort pas
  }
  return t
    .replace(UUID_RE, "{uuid}")
    .replace(MAIL_RE, "{email}")
    .replace(ZAHL_RE, "9")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function anServer(eintrag) {
  if (DEMO || _imVersand) return;
  try {
    const details = {
      kategorie: fehlerBereinigen(eintrag.kategorie, 40),
      quelle: fehlerBereinigen(eintrag.quelle),
      message: fehlerBereinigen(eintrag.message),
    };
    const abdruck = `${details.kategorie}|${details.quelle}|${details.message}`;
    const jetzt = Date.now();
    const vorher = _zuletzt.get(abdruck);
    if (vorher != null && jetzt - vorher < SERVER_SPERRE_MS) return;
    if (_gesendet >= SERVER_MAX_PRO_SITZUNG) return;
    _gesendet++;
    _zuletzt.set(abdruck, jetzt);
    _versand = _versand
      .then(() => import("../../lib/verlauf.js"))
      .then(async ({ logEreignis }) => {
        _imVersand = true;
        try { await logEreignis({ domaene: "system", aktion: "client_fehler", details }); }
        finally { _imVersand = false; }
      })
      .catch(() => { /* un envoi tombé se tait : jamais une erreur de plus */ });
  } catch { /* la remontée ne doit jamais casser l'app */ }
}

// ------------------------------------------------------------
//  APRÈS-A · 09.11.2026 — LES PLANTAGES RATTRAPÉS NE SE TAISENT PLUS.
//  Les barrières d'erreur React (Grenze de faul(), Rueckfall de maB3) attrapaient
//  un plantage de rendu, montraient leur repli… et ne disaient rien : en
//  production React ne relance pas une erreur rattrapée jusqu'à window « error »,
//  donc rien n'arrivait à pushFehler ni au journal (client_fehler). Une panne
//  d'affichage de tout un écran ne laissait AUCUNE trace au serveur.
//  `grenzeMelden` la fait passer par pushFehler (donc par anServer : nettoyage,
//  plafond de 10 par session et d'une empreinte par 10 min, rien en démo), avec :
//    · catégorie « render », source = le NOM FIXE de la barrière (jamais un nom
//      de composant, de personne ou d'écran construit à partir des données) ;
//    · le message réduit : type de l'erreur + message sans AUCUN texte entre
//      guillemets (là où vivent les valeurs) — puis fehlerBereinigen au départ ;
//    · JAMAIS la pile, ni componentStack.
// ------------------------------------------------------------
export function grenzeNachricht(fehler) {
  const name = fehler && typeof fehler === "object" && typeof fehler.name === "string" ? fehler.name.slice(0, 40) : "Error";
  const roh = fehler && typeof fehler === "object" && "message" in fehler ? String(fehler.message) : String(fehler == null ? "" : fehler);
  // Chaque paire de guillemets, symétrique ou non (" ' ` « » ‘ ’ “ ” „ “), perd son contenu.
  const PAARE = [/"[^"]{0,400}"/g, /'[^']{0,400}'/g, /`[^`]{0,400}`/g, /«[^»]{0,400}»/g, /‹[^›]{0,400}›/g, /\u2018[^\u2019]{0,400}\u2019/g, /\u201C[^\u201D]{0,400}\u201D/g, /\u201E[^\u201C\u201D]{0,400}[\u201C\u201D]/g, /\u201A[^\u2018\u2019]{0,400}[\u2018\u2019]/g];
  const ohneWerte = PAARE.reduce((t, re) => t.replace(re, "\u2026"), roh).replace(/\s+/g, " ").trim().slice(0, 160);
  return `${name}: ${ohneWerte}`;
}
export function grenzeMelden(fehler, wo) {
  try { return pushFehler({ kategorie: "render", message: grenzeNachricht(fehler), quelle: String(wo || "Grenze").slice(0, 40) }); }
  catch { return null; /* la remontée ne doit jamais casser le repli */ }
}

/** Pour les bancs : la file des envois en cours. */
export function serverVersandFertig() { return _versand; }
/** Pour les bancs : une session neuve. */
export function _serverVersandZuruecksetzen() { _gesendet = 0; _zuletzt.clear(); _versand = Promise.resolve(); }

// ------------------------------------------------------------
//  S108-4 (BUGS-947) — QUI LIT CE JOURNAL NE SAVAIT PAS QU IL AVAIT BOUGE.
//  L ecran de diagnostic le relisait sur un compteur qu il fait monter
//  lui-meme (« neu pruefen ») : une erreur capturee PENDANT qu il est ouvert
//  restait invisible, alors que c est l ecran qu on ouvre pour la voir, en
//  reproduisant la panne. Le journal nomme donc ses lecteurs et les previent.
//  Un abonne qui leve n emporte pas l ecriture : le journal est deja ecrit.
// ------------------------------------------------------------
const horcher = new Set();
/** S abonner aux arrivees du journal. Rend la fonction de retrait. */
export function aufFehler(fn) {
  if (typeof fn !== "function") return () => {};
  horcher.add(fn);
  return () => horcher.delete(fn);
}
function sageEs() {
  for (const fn of [...horcher]) {
    try { fn(); } catch { /* un lecteur casse n emporte pas le journal */ }
  }
}

/** Journal courant (le plus récent d'abord). */
export function getFehler() {
  return _buffer.slice();
}

/** Vide le journal (mémoire + miroir). */
export function clearFehler() {
  _buffer = [];
  sageEs();
  if (DEMO) return; // démo : ne touche pas le vrai localStorage
  const s = ls();
  if (s) { try { s.removeItem(DIAG_KEY); } catch { /* ignore */ } }
}

/** Installe la capture globale window.onerror + unhandledrejection.
 *  Idempotent : n'attache qu'une fois. Retourne une fonction de retrait. */
export function installFehlerCapture(win) {
  const w = win || (typeof window !== "undefined" ? window : null);
  if (!w || _installed) return () => {};
  _installed = true;
  ladeDiagnose();

  const onError = (ev) => {
    try {
      const msg = (ev && (ev.message || (ev.error && ev.error.message))) || "Unbekannter Fehler";
      const src = ev && ev.filename
        ? `${ev.filename}:${ev.lineno || 0}:${ev.colno || 0}`
        : (ev && ev.error && ev.error.name) || "";
      pushFehler({ typ: "fehler", kategorie: "js", message: msg, quelle: src, stack: ev && ev.error && ev.error.stack });
    } catch { /* la capture ne doit jamais casser l'app */ }
  };
  const objektText = (r) => { const f = ["name", "code", "status", "statusText", "error"].filter((k) => typeof r[k] === "string" || typeof r[k] === "number").map((k) => `${k}=${r[k]}`); return f.length ? f.join(", ") : `Objekt (${Object.keys(r).slice(0, 8).join(", ") || "leer"})`; }; const onRejection = (ev) => {   // 11.11.2026 : les champs courts d'un objet rejeté, sinon ses noms de champs — jamais ses valeurs libres
    try {
      const r = ev && ev.reason;
      const msg = (r && (r.message || (typeof r === "object" ? objektText(r) : String(r)))) || "Unbehandelte Promise-Ablehnung";   // 11.11.2026 : un objet nu rejeté s'écrivait « [object Object] »
      pushFehler({ typ: "fehler", kategorie: "promise", message: msg, quelle: "unhandledrejection", stack: r && r.stack });
    } catch { /* idem */ }
  };

  w.addEventListener("error", onError);
  w.addEventListener("unhandledrejection", onRejection);
  return () => {
    w.removeEventListener("error", onError);
    w.removeEventListener("unhandledrejection", onRejection);
    _installed = false;
  };
}

// ---------- Démo : rendre l'écran NON vide ----------
// Seede exactement (Wortlaut de la tâche) : 1 warning mémoire + 2 anomalies.
export function seedeDemoDiagnose() {
  _buffer = [];
  pushFehler({
    typ: "warnung", kategorie: "speicher",
    message: "Lokaler Speicher fast voll (Demo) — Upload-Dateien freigeben empfohlen.",
    quelle: "Speicher-Wächter",
  });
  pushFehler({
    typ: "fehler", kategorie: "js",
    message: "TypeError: Cannot read properties of undefined (reading 'blocks')",
    quelle: "Cockpit.jsx:1042:18",
    stack: "at Cockpit (Cockpit.jsx:1042)\n  at renderWithHooks",
  });
  pushFehler({
    typ: "fehler", kategorie: "promise",
    message: "NetworkError: Excel-Import konnte nicht geladen werden (Timeout).",
    quelle: "unhandledrejection",
  });
  return getFehler();
}
