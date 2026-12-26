// Wortlaut n°211 : « chaque processus a sa propre table, il ne doit plus y
// avoir de problème de collision ». Ce fichier EST le chemin de cette clause :
// il porte le drapeau `read_from` qui bascule un domaine du magasin unique
// (une ligne par domaine, donc une collision par geste concurrent) vers ses
// tables (une ligne par unité de métier). La bascule se fait domaine par
// domaine, et chaque domaine se prouve à l'écran avant le suivant.
// ============================================================
//  Levier central de bascule LECTURE (24.07) — qui lit quoi :
//    1. localStorage `v2:read_from` — surcharge LOCALE de recette
//       (prioritaire, ne concerne que CE navigateur) ;
//    2. app_config `read_from` = { domaine: 'kv'|'tables' } — la
//       décision d'ÉQUIPE, modifiable depuis System-Health sans
//       redéploiement (policy config.write), rollback instantané ;
//    3. défaut : 'kv'.
//  Cache mémoire best-effort, rafraîchi toutes les 5 minutes —
//  un rollback d'équipe se propage donc sans action utilisateur.
// ============================================================
import { DEMO, schreibQuittungTeamSetzen, offlineSensibelSetzen } from "../lib/storage.js"; import { betriebswerteMerken, BETRIEBSWERT_KEYS } from "../lib/betriebswerte1225.js"; import { kollisionSpurSetzen } from "../lib/kollisionSpur.js"; import { fehlerZaehlerSetzen } from "../lib/fehlerZaehler.js"; import { autopilotKarteGekommen } from "../lib/autopilot/autopilot.js"; import { vernetzungKarteGekommen } from "../lib/vernetzung/leser.js"; import "../lib/vernetzung/leserRpc.js";   // C21   // 29.10 Kollisions-Spur (ligne neutre : fichier cité par numéro de ligne)
import { vorLesenNachKarte, vorLesenVorKarte } from "./vorLesenKarte1223.js"; import { vorLesenSchalter } from "../lib/vorLesen1223.js"; import { istSitzungTot, sitzungTotMelden } from "../lib/sitzung-tot.js"; import { sitzungsPoll, sitzungDa } from "./sitzungsPoll.js";   // 30.10 K1-ABGEMELDET-POLL (ligne neutre)
import { spiegelStandSetzen } from "./quellenRegister.js"; import { cacheQuelle } from "./queryClient.js"; import { setRollenSchalter } from "../lib/roles.js"; setRollenSchalter(readFromKarte); import { schalterLeserSetzen, schalterWertGemerkt } from "../lib/schalterKarte.js"; schalterLeserSetzen(readFromKarte);   /* T40 B : la règle lit la MÊME carte par le lecteur pur */ import { setMenueSchalterLeser } from "../lib/rechteSpeicher.js"; setMenueSchalterLeser((d) => schalterAn(d) === true);   /* A2-droits-04 : rechte:menue_erst_nach_tabelle (AUS) */ import { perfStartLeserSetzen } from "../lib/imLeerlauf.js"; perfStartLeserSetzen((d) => schalterAn(d) === true);   /* H4 + H6 (41, PERF) : UN SEUL lecteur pour tous les interrupteurs perf:* (perf:start_nach_laden, perf:ma_heute_wartet) — fiches docs/schalter/perf-start-nach-laden.md et perf-ma-heute-wartet.md ; AUS tant que la carte ne dit pas « an » */   // 28.10 EXT-33 A04 : le cache suit la source ; 11.11 U-ROLES-D1 : roles.js reçoit le lecteur de la carte (stammdaten.schreiben_ohne_plan, AUS par défaut)

let konfig = null;
let geladen = false; let konfigLesung = null; let ersteLesung = null; let letzteLesung = null;   // K4-WELLE 30.10 (Audit 34 Nr. 6) : la lecture groupée du démarrage, partagée avec la planung (appConfigZeilen)

async function sb() {
  const m = await import("../supabase.js");
  return m.supabase;
}

/** supabase.functions.invoke ne remonte que « non-2xx status code » et JETTE le
 *  corps de la réponse — or c'est lui qui porte le VRAI motif ({error: …}).
 *  On le récupère depuis error.context (une Response), en clonant d'abord :
 *  un corps ne se lit qu'une fois. */
export async function edgeFehler(error, data) {
  if (data && data.error) return String(data.error);
  const ctx = error && error.context;
  if (ctx) {
    try {
      const r = typeof ctx.clone === "function" ? ctx.clone() : ctx;
      const body = await r.json();
      if (body && body.error) return String(body.error);
      if (body) return JSON.stringify(body).slice(0, 300);
    } catch { /* pas du JSON — on tente le texte brut ci-dessous */ }
    try {
      const t = typeof ctx.clone === "function" ? await ctx.clone().text() : null;
      if (t) return t.slice(0, 300);
    } catch { /* corps illisible */ }
    if (ctx.status) return `HTTP ${ctx.status}${ctx.statusText ? " " + ctx.statusText : ""}`;
  }
  return (error && error.message) || "Edge Function fehlgeschlagen";
}

function ladeKonfig() {
  if (geladen || DEMO || typeof window === "undefined" || !window.storage) return;
  geladen = true; karteNachFrist();   // 25.12 : la dernière carte de l'appareil, si le serveur se tait (fin du fichier)
  const lesen = async (darf) => {   // 30.10 K1-ABGEMELDET-POLL : `darf` (./sitzungsPoll.js) — sans session, pas de requête
    try {
      const supabase = await sb(); if (darf && !(await darf(supabase.auth))) return "aus"; if (!konfig) vorLesenVorKarte(supabase, schalterWertGemerkt(vorLesenSchalter()));   // Z1 24.12 : le téléphone du Mitarbeiter n'attend plus la carte pour relancer ses lectures
      // R3.3 · Perf P2 : `kv_spiegel` vient dans la MÊME lecture — le
      // rapprochement à la lecture suit l'état des copies serveur
      // (quellenRegister.abgleichBeimLesen), sans aller-retour de plus.
      const { data, error, status } = await mitFrist(supabase.from("app_config")
        .select("key,value").in("key", ["read_from", "kv_spiegel", "kollision_spur", "schreib_quittung", ...BETRIEBSWERT_KEYS]));   // 29.10 : + le Schalter de la Kollisions-Spur, même lecture ; 30.10 K3-GPT-S03 : + celui de la Schreib-Quittung
      // n°339 — BALAYAGE DE FAMILLE : `error` n'était même pas destructuré.
      // Cette lecture repart toutes les 5 minutes ; sur une session morte
      // elle échouait en silence et l'app se rabattait sur 'kv' — la bonne
      // valeur aujourd'hui, mais pour la mauvaise raison, et sans témoin.
      const tot = istSitzungTot(error, status); if (tot) sitzungTotMelden();
      if (error || !Array.isArray(data)) { if (!konfig && !karteVomGeraet()) konfigSetzen(null); return tot; }   // L-REFUS-6 · T-03 (11.11) : une relecture TOMBÉE (réseau, 5xx) garde la carte déjà lue — sinon 5 min en « kv » en pleine session (lecture ET écriture changent de chemin)   // 30.10 K1-ABGEMELDET-POLL : `true` (401) arrête la relecture, cf. ./sitzungsPoll.js
      const zeile = (k) => data.find((z) => z && z.key === k); betriebswerteMerken(data);
      konfigGeantwortet = true; konfigSetzen((zeile("read_from") && zeile("read_from").value) || null);   schalterMerken((zeile("read_from") && zeile("read_from").value) || null); bootSchalterMerken((zeile("read_from") && zeile("read_from").value) || null);   // off-l-03 ③ : la dernière valeur LUE des interrupteurs « hors ligne » reste sur l'appareil
      if (konfig && konfig["perf:start_motoren_1223"] === "an") import("../lib/motorReihe1223.js").then((m) => m.verkehrZaehlen(supabase)).catch(() => {});   // Z5 23.12 : les surveillants partent quand l'écran a fini de lire
      vorLesenNachKarte(supabase, konfig); if (konfig && konfig["perf:start_lesen_1223"] === "an") import("../lib/startLesen1223.js").then((m) => m.startFensterAuf(supabase)).catch(() => {});   // Z5 23.12 : le démarrage ne redemande pas ce qu'il vient de lire ; Z4 23.12 : le téléphone du Mitarbeiter lit pendant que le code arrive
      spiegelStandSetzen(zeile("kv_spiegel") ? zeile("kv_spiegel").value : null); kollisionSpurSetzen(zeile("kollision_spur") ? zeile("kollision_spur").value : null); schreibQuittungTeamSetzen(zeile("schreib_quittung") ? zeile("schreib_quittung").value : null); return data;   // Vereinigung (K3-QCM-2, Nachzug auf r363.3m) : der Schalter der Schreibquittung vom Train UND das `return data` der Welle — die Boot-Lesung gibt ihre Zeilen weiter (appConfigZeilen, R5)
    } catch { /* app_config indisponible : on reste sur 'kv' */ }
  };
  // 30.10 K1-ABGEMELDET-POLL (Deploy 22:22Z) : sans session, ni lecture ni minuterie ; 401 ou SIGNED_OUT → arrêt ; SIGNED_IN/TOKEN_REFRESHED → reprise. Connecté : comme avant.
  try { const lesenUndMerken = (darf) => { if (lesungLaeuft) return lesungLaeuft; letzteLesung = konfigLesung = lesen(darf); lesungBegleiten(konfigLesung); if (!ersteLesung) ersteLesung = konfigLesung; lesungMerken(konfigLesung); return konfigLesung; }; const poll = sitzungsPoll({ lesen: lesenUndMerken, ms: 5 * 60 * 1000 }); karteNochmal = () => lesenUndMerken(poll.darf); poll.starten(); } catch { /* hors navigateur */ }   // Vereinigung (K3-TRAIN-2, Auflage B/7) : der Takt der Abmeldung UND die Boot-Lesung der Welle — `konfigLesung` haelt die Zusage der Lesung, die der Takt ohnehin fuehrt, damit `appConfigZeilen` sie einmal weitergeben kann
} /** K4-WELLE : les lignes de la lecture groupée du démarrage (read_from, kv_spiegel, kollision_spur), ou undefined (pas de mode équipe, lecture tombée) — la planung les reprend au lieu de relire read_from. */ export async function appConfigZeilen() { ladeKonfig(); const p = konfigLesung; konfigLesung = null; const z = await oderGeraet(p); return Array.isArray(z) ? z : undefined; } /** Z1 24.12 : attendre la dernière lecture sans la prendre : le paquet d'ouverture (lib/oeffnungVorab.js) la prenait, et la planung relisait 84 Ko à chaque ouverture. */ export async function appConfigAbwarten() { ladeKonfig(); await oderGeraet(letzteLesung); }   // R5 (K4-PRÜFER-W) : la lecture du démarrage sert UNE fois ; un nouvel essai de la planung relit lui-même

// ---------------------------------------------------------------------------
//  PURGE du drapeau de recette (24.07) — CAUSE de « rien ne fonctionne plus ».
//  Pendant la recette, chaque testeur posait `localStorage v2:read_from=tables`
//  dans sa console. Ce drapeau LOCAL prime sur la décision d'équipe : après le
//  rollback (tous les domaines revenus au KV, miroirs vers les tables coupés),
//  un navigateur ayant gardé le drapeau continuait de LIRE LES TABLES — qui ne
//  reçoivent plus rien. D'où une cloche vide, un workflow figé… et AUCUNE
//  erreur en console, puisque le code lisait simplement la mauvaise source.
//  La recette étant terminée, le drapeau est effacé au démarrage : personne ne
//  doit dépendre d'une commande console pour retrouver une app fonctionnelle.
let purgeGemacht = false;
function purgeRezeptFlag() {
  if (purgeGemacht) return;
  purgeGemacht = true;
  try {
    if (typeof localStorage === "undefined") return;
    if (localStorage.getItem("v2:read_from") != null) {
      localStorage.removeItem("v2:read_from");
      console.warn("[v2] Recette-Flag »v2:read_from« entfernt — die App liest wieder das KV.");
    }
  } catch { /* localStorage indisponible */ }
}

// ---------------------------------------------------------------------------
//  28.09.2026 (F3) — LES DOMAINES QUI ONT VRAIMENT UNE BRANCHE DE LECTURE.
//
//  Le relevé U14 du 28.09 (§3, troisième mesure) : « `backendFuer` … n'est
//  appelé que par quatre repositories : chat, kraftstoff, ln, notifications.
//  Les vingt et un autres domaines n'ont même pas de branche de lecture vers
//  les tables. » Or System-Health offre de poser N'IMPORTE QUEL domaine à
//  `tables` : un domaine sans branche accepterait la bascule, ne changerait
//  rien de visible au premier coup d'œil, et laisserait croire que la
//  migration est faite. C'est le piège de la purge du 24.07, vu de l'autre
//  côté — « le code lisait simplement la mauvaise source ».
//
//  Cette liste est donc la liste du CABLE, et elle se lit comme un fait :
//  un domaine n'y entre que le jour où son repository appelle `backendFuer`.
//  Elle ne refuse rien par elle-même — elle donne à System-Health de quoi
//  DIRE ce qu'une bascule ferait, au lieu de le laisser deviner.
// ---------------------------------------------------------------------------
export const VERDRAHTETE_DOMAENEN = [
  "chat", "kraftstoff", "ln", "notifications",
  // F3, 28.09.2026 : `verwaltung` (app:stammdaten) et `lohn` (state:lohnsaetze)
  // par `data/repositories/stammdatenTabellen.js`. Câblés, PAS basculés : la
  // lecture reste une surcouche du blob tant que quatre colonnes manquent à
  // `mitarbeiter` (voir l'en-tête de ce module-là).
  "verwaltung", "lohn",
];

/** Ce domaine a-t-il une branche de lecture vers ses tables ? */
export function istVerdrahtet(domain) {
  return VERDRAHTETE_DOMAENEN.includes(domain);
}

/** Backend de LECTURE d'un domaine : 'tables' ou 'kv'. */
export function backendFuer(domain) {
  purgeRezeptFlag();
  ladeKonfig();
  return konfig && konfig[domain] === "tables" ? "tables" : "kv";
}

/** P15 (26.10.2026) — le MODE d'un domaine qui connaît l'état intermédiaire :
 *  'kv' | 'dual' | 'tables'. Seul le journal (`verlauf`) l'emploie : 'dual'
 *  écrit KV ET table et lit les deux unis ; 'tables' n'écrit plus le KV mais
 *  le lit encore (ancien format). Toute autre valeur = 'kv'. */
export function modusFuer(domain) {
  // 26.10.2026 · R2 : PAS de purgeRezeptFlag ici — le journal s'écrit au milieu d'une saisie du plan ; la purge y retirait `v2:read_from` (que planung.js honore) et la lecture suivante changeait de magasin (w2-zwei-planer ②④⑥bis).
  ladeKonfig();
  const w = konfig && konfig[domain];
  return w === "tables" || w === "dual" ? w : "kv";
}

/** Plan KV, étape 3 (audit Welle 2, 26.10.2026) — un domaine DÉJÀ lu dans
 *  ses tables cesse d'écrire sa copie au KV quand `read_from["<domaine>:kv"]`
 *  vaut "aus". Hors `tables`, jamais : le KV reste alors la source. Absent =
 *  la copie continue, comme aujourd'hui. Retour en arrière : retirer la
 *  valeur (le cache se relit toutes les 5 minutes). */
export function kvAus(domain) {
  return backendFuer(domain) === "tables" && !!konfig && konfig[domain + ":kv"] === "aus";
}

/** K3-DOKUMENT-VERSIONEN · DOK-SCHLANK A — UN INTERRUPTEUR QUI N'EST PAS UN
 *  MODE DE LECTURE. `modusFuer` ne connaît que kv / dual / tables, et
 *  `kvAus` exige d'être DÉJÀ en tables ; l'archive des versions dépassées
 *  (`read_from["dokumente:archiv"] = "an"`) n'est ni l'un ni l'autre : la clé
 *  reste la source, seule la CHAÎNE se recharge et seule la version dépassée
 *  s'en va. Absent, ou toute autre valeur : ÉTEINT — c'est le Standard et
 *  l'état de Prod. Retour en arrière : retirer la valeur (le cache se relit
 *  toutes les 5 minutes, sans redéploiement).
 *  La surcharge locale `v2:read_from` vaut ici comme partout (recette). */
export function schalterAn(domain) {
  ladeKonfig();
  return !!konfig && konfig[domain] === "an";
}

/** System-Health : carte actuelle (lecture fraîche, pas le cache).
 *  app_config est lisible par tout compte connecté (policy select true). */
export async function leseReadFrom() {
  const supabase = await sb(); if (!(await sitzungDa(supabase.auth))) throw new Error("app_config: keine Sitzung");   // L-REFUS 11.11 : sans session, pas de requête (app_config sans GRANT anon → 42501)
  const { data, error } = await supabase.from("app_config")
    .select("value").eq("key", "read_from").maybeSingle();
  if (error) throw new Error("app_config: " + error.message);
  return (data && data.value) || {};
}

/** System-Health : contrôle de préparation AVANT une bascule d'équipe —
 *  en lecture tables la RLS décide de tout (un compte sans rôle v2 ou un
 *  Mitarbeiter non relié à sa fiche verrait un écran vide). */
export async function pruefeBereitschaft() {
  const supabase = await sb();
  const { data, error } = await supabase.functions.invoke("konfig", { body: { action: "pruefen" } });
  if (error || (data && data.error)) throw new Error(await edgeFehler(error, data));
  return (data && data.pruefung) || {};
}

/** System-Health : le jeton de connexion porte-t-il le rôle v2 ?
 *  Décisif : profiles.rolle n'a d'effet QUE si le hook « Custom Access Token »
 *  est activé (Dashboard → Authentication → Hooks). Sans lui, authorize() est
 *  toujours faux et toute lecture tables soumise à un rôle renvoie du vide.
 *  On lit le claim directement dans le jeton de la session en cours. */
export async function pruefeJwtRolle() {
  const supabase = await sb();
  const { data } = await supabase.auth.getSession();
  const token = data && data.session && data.session.access_token;
  if (!token) return { angemeldet: false };
  try {
    const teil = token.split(".")[1];
    const claims = JSON.parse(decodeURIComponent(escape(atob(teil.replace(/-/g, "+").replace(/_/g, "/")))));
    return {
      angemeldet: true,
      userRole: claims.user_role || null,
      // Multi-profils (Wortlaut 24.07) : le jeton porte TOUS les rôles du
      // compte — un profil secondaire ne doit pas perdre ses droits.
      userRoles: Array.isArray(claims.user_roles) ? claims.user_roles : [],
      hookAktiv: !!claims.user_role,
      ausgestelltAm: claims.iat ? new Date(claims.iat * 1000).toISOString() : null,
    };
  } catch (e) { return { angemeldet: true, fehler: String(e.message || e) }; }
}

/** System-Health : attribue les rôles v2 (profiles.rolle) depuis les rôles v1.
 *  Sans cette colonne, le claim JWT user_role est absent → authorize() faux →
 *  écrans vides en lecture tables. N'affecte PAS l'app (qui lit role/drole).
 *  `trocken: true` = simulation, aucune écriture. */
export async function setzeRollenV2({ trocken = false } = {}) {
  const supabase = await sb();
  const { data, error } = await supabase.functions.invoke("konfig", {
    body: { action: "rollen_setzen", trocken },
  });
  if (error || (data && data.error)) throw new Error(await edgeFehler(error, data));
  return data || {};
}

/** System-Health : bascule UN domaine pour toute l'équipe.
 *  Passe par l'Edge Function `konfig` (service_role + contrôle master/chefin) :
 *  la RLS `config.write` exige le claim JWT user_role administrator/GF, que les
 *  comptes v1 (disposition/master) ne portent pas — écriture directe refusée. */
export async function setzeReadFrom(domain, wert) {
  const supabase = await sb();
  const { data, error } = await supabase.functions.invoke("konfig", {
    body: { action: "setzen", domain, wert },
  });
  if (error || (data && data.error)) throw new Error(await edgeFehler(error, data));
  konfigSetzen((data && data.read_from) || konfig); // effet immédiat sur CE navigateur
  return konfig;
}

/** W2 Stufe D (27.10.2026) — où vivent les binaires `file:*`/`foto:*` :
 *  'kv' | 'dual' | 'storage' (`read_from.dateien`, lib/dateienSpeicher.js).
 *  Toute autre valeur, ou rien = 'kv' : le comportement d'aujourd'hui.
 *  En fin de fichier : backendFlag.js est cité par numéro de ligne. */
export function dateienModus(key) {
  ladeKonfig();
  // EXT-28 (28.10.2026) : avec une clé, `dateien_file` / `dateien_foto` priment
  // pour leur famille (lib/dateienSpeicher.js dateienModusAus) ; sans clé, ou
  // schalter absent/inconnu : `dateien`, comme avant.
  const fam = typeof key === "string" ? (/^(demo:)?foto:/.test(key) ? "foto" : /^(demo:)?file:/.test(key) ? "file" : null) : null;
  const f = fam && konfig ? konfig["dateien_" + fam] : undefined;
  if (f === "kv" || f === "dual" || f === "storage") return f;
  const w = konfig && konfig.dateien;
  return w === "dual" || w === "storage" ? w : "kv";
}
// 28.10.2026 · EXT-33 A04 — toute nouvelle carte `read_from` passe ici : si elle diffère de la précédente, le cache TanStack est vidé (data/queryClient.js cacheQuelle).
function konfigSetzen(neu) { konfig = neu; if (neu) letzteKarte = neu; cacheQuelle(neu); offlineSensibelSetzen(neu ? neu.offline_sensibel : null); fehlerZaehlerSetzen(neu ? neu["diag:fehler_zaehler"] : null); if (neu || konfigGeantwortet) automatikKarteGekommen(); vernetzungKarteGekommen(neu); autopilotKarteGekommen(neu); }   // perf-0311 : la dernière carte LUE reste connue (konfigZuletzt)

/** EXT-32 (28.10.2026, audit P10/P11) — le bilan des fils de chat (boîte des
 *  Abteilungen, badge de non-lus) calculé au SERVEUR (rpc chat_faden_bilanz,
 *  migration 20261030390200) au lieu de rapatrier les fils entiers. Interrupteur
 *  `read_from["chat:bilanz"] = "server"`, ÉTEINT par défaut (Koordinator #20
 *  6479167889, point 0) : la lecture groupée d'aujourd'hui rafraîchissait aussi
 *  le miroir hors ligne de chaque fil lu ; le bilan ne le fait pas. Allumé sur
 *  Staging pour le retest. */
export function chatBilanzServer() {
  ladeKonfig();
  return !!konfig && konfig["chat:bilanz"] === "server";
}

/** EXT Domänen E (29.10.2026, K3-DOMAENEN, #20 6492572997 ②) — SCHREIBEN JE
 *  EINTRAG für dossiers / praesenz / lohnsaetze (rpc kv_eintraege_setzen,
 *  migration 20261031070100, Muster docs/MUSTER-CAS-JE-EINTRAG.md).
 *  Interrupteur `read_from["<domaine>:cas"] = "eintrag"`, ÉTEINT par défaut :
 *  absent ou autre valeur = la clé entière comme aujourd'hui. Le serveur
 *  relit le même interrupteur (kv_eintrag_cas_modus). */
export function casJeEintrag(domain) {
  ladeKonfig();
  return !!konfig && konfig[domain + ":cas"] === "eintrag";
}
/** Banc : poser la carte `read_from` de CE navigateur comme si elle venait
 *  d'être lue (la relecture d'app_config ne repart que toutes les 5 minutes). */
export function _readFromFuerBank(neu) { geladen = true; konfigSetzen(neu || null); }
/** K4-KOLL-EVENTLOG (30.10.2026) — `read_from["verlauf:kv"] = "aus"`, lu SEULEMENT
 *  en `read_from.verlauf = "dual"` : le journal cesse d'écrire son KV (insert seul
 *  en table). Toute autre valeur, ou un autre mode : faux. Retour : retirer la
 *  valeur (le cache se relit toutes les 5 minutes). */
export function verlaufKvAus() {
  return modusFuer("verlauf") === "dual" && !!konfig && konfig["verlauf:kv"] === "aus";
}

/** QCM F9 (30.10.2026) — DIE GELADENE KARTE, OHNE ABFRAGE.
 *  `leseReadFrom()` fragt den Server und ist damit die Wahrheit; diese
 *  Lesung hier gibt die Karte, die dieser Browser schon hat (dieselbe, die
 *  `modusFuer`/`dateienModus` benutzen — Auffrischung alle fünf Minuten).
 *  Sie dient der Sperre der globalen Demo als RÜCKFALL: scheitert die
 *  Abfrage (kein Netz), bleibt die geladene Karte das Beste, was belegt
 *  ist. Ein leeres Objekt heißt « nichts umgestellt », wie überall sonst.
 *  Neuer Code steht am ENDE: diese Datei wird nach Zeilennummer zitiert
 *  (siehe die Notiz bei `dateienModus`). */
export function readFromKarte() {
  ladeKonfig();
  return konfig && typeof konfig === "object" ? karteKopie(konfig) : {};   // hotfix 15.11 : plus une copie de toutes les clés à chaque appel (fin du fichier)
}

/** K1-UMZUG-U1 · KERN (31.10.2026, Koordinator #43 6541892984) — DER SCHALTER
 *  JE DOMÄNE « die Zeile statt des Blobs » : `read_from["schreib_zeile.<d>"] = "ein"`.
 *  Absent, oder jeder andere Wert : AUS (der heutige Weg, byte-gleich). Der
 *  Server liest denselben Schalter (`schreib_zeile_an`, 20261031161100).
 *  Retour : retirer la valeur (le cache se relit toutes les 5 minutes). */
export function schreibZeile(domain) {
  ladeKonfig();
  return !!konfig && konfig["schreib_zeile." + domain] === "ein";
}

/** K1-BAU-ZEILE-B (01.11.2026) — LESEN AUS DEN ZEILEN : `read_from["lies_zeile.<d>"] = "ein"`,
 *  nur zusammen mit `schreib_zeile.<d>` = "ein" (ohne Schreiben je Zeile folgen die
 *  Zeilen dem KV nicht). Absent, oder jeder andere Wert : AUS (der heutige Weg).
 *  Der Server liest dieselbe Bedingung (`lies_zeile_an`, 20261101570000).
 *  Retour : retirer la valeur (le cache se relit toutes les 5 minutes). */
export function liesZeile(domain) {
  ladeKonfig();
  return !!konfig && konfig["lies_zeile." + domain] === "ein" && konfig["schreib_zeile." + domain] === "ein";
}

/** K1-BAU-ZEILE-B (01.11.2026, Befund Deploy, Prod nur lesend) — DIE ALTE WEICHE
 *  `read_from[chat|kraftstoff|ln] = "tables"` liest die ALTEN relationalen Tabellen
 *  (nachrichten/konversationen, kraftstoff_anfragen/tankbelege/kraftstoff_transaktionen,
 *  leistungsnachweise) — in Prod leer, kein Spiegel schreibt sie : Umschalten =
 *  leere Bildschirme (Falle wie 24.07). Veraltet, NICHT gelöscht : `backendFuer`
 *  bleibt unverändert ; System-Health sperrt den Knopf « Tables » für diese drei.
 *  Der Weg aus den Zeilen ist `lies_zeile.<d>` (oben). */
export const TABLES_WEICHE_VERALTET = Object.freeze({
  chat: "nachrichten, konversationen",
  kraftstoff: "kraftstoff_anfragen, tankbelege, kraftstoff_transaktionen",
  ln: "leistungsnachweise",
});
export function tablesWeicheVeraltet(domain) {
  return Object.prototype.hasOwnProperty.call(TABLES_WEICHE_VERALTET, domain);
}

/** PERF-0311 (03.11.2026, audit collisions Prod) — LA PREMIÈRE LECTURE DE
 *  read_from, ATTENDUE PAR LES ÉCRIVAINS. Avant elle, `backendFuer` rend « kv »
 *  et `kvAus` faux : les sentinelles du démarrage (sende/sendeAlle/
 *  zurueckziehen) réécrivaient `state:notifv2` — copie abandonnée sous kvAus —
 *  depuis une lecture périmée (15 traces, 3 appareils, une entrée perdue le
 *  28.10). La promesse rend dès que la première lecture a répondu (ou échoué), au plus
 *  `maxMs` ; sans lecture en cours (DEMO, hors navigateur, banc, déjà lue) : null. */
export function konfigWarten(maxMs = 4000) {
  // ne LANCE rien (la première lecture KV du démarrage — modusFuer — l'a lancée) ; rien à attendre :
  // null, SANS tick (l'appelant décide dans le même tour, comme avant)
  if (!ersteLesung || konfig) return null;
  let t = null;
  return Promise.race([Promise.resolve(ersteLesung).catch(() => {}), new Promise((ok) => { t = setTimeout(ok, maxMs); })])
    .finally(() => { if (t) clearTimeout(t); });
}
/** perf-0311 (03.11.2026, audit d'écriture Prod) — LA CARTE PAS ENCORE LUE.
 *  Avant la première réponse de `app_config` (démarrage) ou après une relecture
 *  tombée (`konfigSetzen(null)`), `modusFuer` rend « kv » : le journal partait
 *  alors au KV (state:eventlog, ses tranches, l'archive, les compteurs) alors
 *  que l'équipe est en tables — c'est la double écriture mesurée (archives
 *  écrites encore le 01.11 et le 02.11, 125 entrées seulement au KV).
 *  `konfigAusstehend()` : une lecture a été lancée et aucune carte n'est là ;
 *  `konfigZuletzt()` : la dernière carte lue (null si jamais). Rien ne change pour un poste sans
 *  lecture (démo, bancs, hors navigateur). */
let lesungGestartet = false; let letzteKarte = null;
function lesungMerken() { lesungGestartet = true; }
export function konfigAusstehend() { return !konfig && lesungGestartet; }
export function konfigZuletzt() { return letzteKarte; }

// ============================================================
//  off-l-03 ③ (M2.fautes-app, 12.11.2026) — UN INTERRUPTEUR QUI SERT HORS LIGNE DOIT SE LIRE HORS LIGNE.
//  La carte ci-dessus ne vit qu'en mémoire : une page rouverte SANS réseau ne la relit pas (`ladeKonfig`,
//  lecture tombée → `konfigSetzen(null)`), et tout interrupteur y vaut AUS. Mesuré par M2.chef-preuves
//  (12.11 08:44Z, sonde off-l-03 sous piège) : le patch StartWache allumé par `start_wache_netz_tot`
//  restait sans effet, réseau mort. Pour les SEULS interrupteurs de `GEMERKTE_SCHALTER`, la dernière
//  valeur LUE au serveur est gardée sur l'appareil (localStorage `v2:schalter_gemerkt`) et
//  `schalterAnGemerkt` la rend quand la carte n'a pas pu être lue. Le serveur reste la source : chaque
//  lecture réussie réécrit (ou efface) la mémoire. Aucun autre interrupteur ne change de lecture.
// ============================================================
export const GEMERKTE_SCHALTER = Object.freeze(["plan:verfuegbarkeit_woche_1226", "netz:nicht_warten_1226", "netz:letzter_stand_1225", "start_wache_netz_tot", "anmeldung:speicher_voll_raeumen", "offline:ausstand_verfall", "netz:app_config_wache", "ma:heute_block_1219", "start_wiederholt_1223", "fix:sitzung_haengt_1223", "perf:ma_heute_sofort_1223", "netz:lese_bremse_1224", "kraftstoff:offline_wartet_netz", "tank:beleg_ausgang_1224", "ma:zwei_geraete_1224", "perf:ma_vorlesen_1223", "perf:buero_vorlesen_1226", "perf:ma_start_karte_1225", "ma:klare_worte_1225", "lesen:nur_neues_1225", "perf:ma_erstes_bild_1225"]);   // + MSK.A (19.12) : lu par la coque MA AVANT la carte (ma/maSchale.js heuteBlockAn)   // C5 : lu sur l'ECRAN DE CONNEXION, avant toute carte du serveur
const GEMERKT_KEY = "v2:schalter_gemerkt";
export function schalterMerken(karte) {
  karteBehalten(karte);
  try {
    if (typeof localStorage === "undefined") return;
    const o = {};
    for (const k of GEMERKTE_SCHALTER) if (karte && (karte[k] === "an" || karte[k] === "ein")) o[k] = karte[k];
    if (Object.keys(o).length) localStorage.setItem(GEMERKT_KEY, JSON.stringify(o)); else localStorage.removeItem(GEMERKT_KEY);
  } catch { /* stockage indisponible : on reste sur la carte en mémoire */ }
}
// 17.11.2026 · DÉPLOIEMENT SANS COUPURE (M6.DIAG) — `boot_auto_neu_laden` se lit dans public/boot-wache.js, AVANT
// l'app : quand l'app ne démarre pas, il n'y a pas de carte. La dernière valeur LUE reste sur l'appareil, sous sa
// propre clé (la liste GEMERKTE_SCHALTER ci-dessus ne bouge pas). AUS par défaut ; fiche docs/schalter/boot-auto-neu-laden.md.
export const BOOT_SCHALTER = "boot_auto_neu_laden"; export const BOOT_SCHALTER_KEY = "v2:boot_auto_neu_laden";
export function bootSchalterMerken(karte) {
  try {
    if (typeof localStorage === "undefined") return;
    if (karte && karte[BOOT_SCHALTER] === "an") localStorage.setItem(BOOT_SCHALTER_KEY, "an"); else localStorage.removeItem(BOOT_SCHALTER_KEY);
  } catch { /* stockage indisponible : boot-wache reste sur AUS */ }
}
/** Comme `schalterAn`, mais pour un interrupteur de `GEMERKTE_SCHALTER`, sans carte lue (hors ligne) : la
 *  dernière valeur lue au serveur sur cet appareil. Tout autre interrupteur : la carte seule (AUS sans elle). */
export function schalterAnGemerkt(domain) {
  ladeKonfig();
  if (konfig) return konfig[domain] === "an";
  if (!GEMERKTE_SCHALTER.includes(domain)) return false;
  try { return typeof localStorage !== "undefined" && JSON.parse(localStorage.getItem(GEMERKT_KEY) || "{}")[domain] === "an"; } catch { return false; }
} import { gemerktLeserSetzen } from "../lib/schalterKarte.js"; gemerktLeserSetzen((k) => (konfig || !GEMERKTE_SCHALTER.includes(k) ? undefined : JSON.parse(localStorage.getItem(GEMERKT_KEY) || "{}")[k])); import { datesSchalterLeserSetzen } from "../lib/dates.js"; datesSchalterLeserSetzen(schalterAn); import { lohnEntscheideQuelle } from "../lib/lohnEntscheide1111.js"; lohnEntscheideQuelle(schalterAn); import { lohnGruppeQuelleSetzen } from "../modules/lohn/lohnGruppeQuelle.js"; lohnGruppeQuelleSetzen(schalterAn);   /* n°1047 (M3.w10e) : lohn:gruppe_maid_1122 lu par `schalterAn` à chaque question, comme avant ; lohnGruppeMaId.js reste hors de src/data (t40) */   import { netzTotSchalterSetzen } from "./netzTot.js"; netzTotSchalterSetzen((k) => schalterAnGemerkt(k)); import { leseRepriseSchalterSetzen } from "./leseReprise.js"; leseRepriseSchalterSetzen((k) => schalterAn(k)); import { leseBremseSchalterSetzen } from "./leseBremse.js"; leseBremseSchalterSetzen((k) => schalterAnGemerkt(k));   /* n°202 : netz:lese_reprise_einmal_1123, lu dans la carte (AUS par défaut) */   import { speicherRaeumenSchalterSetzen } from "../lib/sitzungsmagazin.js"; speicherRaeumenSchalterSetzen((k) => schalterAnGemerkt(k));   import { ausstandVerfallSchalterSetzen } from "./ausstandVerfall.js"; ausstandVerfallSchalterSetzen((k) => schalterAnGemerkt(k));   // 11.11.2026 · ENTSCHEIDE DES INHABERS (m2/lohn-entscheide-1111) : die Schalter `lohn:entscheide_1111_*` (src/lib/lohnEntscheide1111.js, rein) lesen `read_from` über `schalterAn` — nur "an" schaltet EIN ; Fiche docs/schalter/lohn-entscheide-1111.md // G4 (PR-off-l-03 suite) : le signal « reseau mort » (src/data/netzTot.js) lit start_wache_netz_tot par la MEMOIRE DE L'APPAREIL — hors ligne la carte des interrupteurs ne se lit pas, et c'est la qu'il sert ; fiche docs/schalter/start_wache_netz_tot.md // C5 : le vide-miroirs du magasin de session lit anmeldung:speicher_voll_raeumen par la memoire de l'appareil (AUS par defaut) // G5 : les saisies hors ligne trop vieilles lisent offline:ausstand_verfall par la memoire de l'appareil (AUS par defaut)
// HOTFIX 15.11.2026 (lenteur, profil CPU du Wochenplan : 363 ms sur 678 dans readFromKarte) — la copie de la carte se fait UNE fois par carte lue, pas à chaque question. Rendue GELÉE : personne ne peut modifier la carte d’un autre lecteur ; une nouvelle carte (konfigSetzen) donne une nouvelle copie.
function karteKopie(k) { if (karteKopie.von !== k) { karteKopie.von = k; karteKopie.fest = Object.freeze({ ...k }); } return karteKopie.fest; }
// 23.12.2026 · C4-ABNAHME-3 (app_config en 503) — une clé non lue n'est pas une clé éteinte : tant que la première carte
// est attendue, aucun automate n'écrit (lib/automatikTor.js) ; l'arrivée de la carte (konfigSetzen) les relance.
import { automatikTorLeserSetzen, automatikKarteGekommen } from "../lib/automatikTor.js"; automatikTorLeserSetzen(() => { ladeKonfig(); return konfigGeantwortet || !konfigAusstehend(); });
/** « app_config a répondu », même sans ligne `read_from` : une réponse vide est une lecture (toutes les clés éteintes), une panne n'en est pas une. */
let konfigGeantwortet = false; export function konfigHatGeantwortet() { return konfigGeantwortet || !!konfig; }
// 23.12.2026 · C4-ABNAHME-3 — DIE KARTE BALD NOCH EINMAL. Fällt die erste Lesung, kam die nächste erst nach 5 min : so lange liefen die Gesten einer
// Person über den alten Weg, und die Automaten standen still. Solange app_config noch NIE geantwortet hat, wird deshalb neu gelesen : nach 15 s, dann alle
// 30 s, ab dem neunten Versuch alle 60 s, bis app_config antwortet ; sofort, wenn das Netz zurückkommt ; und sofort, wenn ein Schirm neu entsteht, der auf die Karte
// wartet (« Erneut versuchen » lässt die App neu entstehen). Nie zwei Lesungen zugleich, nie nach einem 401, ohne Sitzung geht kein Request hinaus (poll.darf).
import { automatikNachfragenSetzen } from "../lib/automatikTor.js"; automatikNachfragenSetzen(() => karteNachholen());
let karteNochmal = null; let lesungLaeuft = null; let lesungEnde = 0; let lesung401 = false; let baldZahl = 0; let baldUhr = null; let netzHoert = false;
/** Eine stumme Lesung hält die nächste nicht auf : nach 30 s gilt sie als gefallen. */
function mitFrist(frage) { return frage && typeof frage.abortSignal === "function" && typeof AbortSignal !== "undefined" && AbortSignal.timeout ? frage.abortSignal(AbortSignal.timeout(30_000)) : frage; }
function lesungBegleiten(p) {
  if (!netzHoert && typeof window !== "undefined" && typeof window.addEventListener === "function") { netzHoert = true; window.addEventListener("online", () => { baldZahl = 0; lesungEnde = 0; karteNachholen(); }); }
  lesungLaeuft = p; p.then((r) => r, () => undefined).then((r) => {
    lesungLaeuft = null; lesungEnde = Date.now(); lesung401 = r === true;
    if (konfigHatGeantwortet() || r === true || r === "aus" || baldUhr) return;
    baldUhr = setTimeout(() => { baldUhr = null; if (!konfigHatGeantwortet() && !lesungLaeuft && karteNochmal) karteNochmal(); }, !baldZahl ? 15_000 : baldZahl < 8 ? 30_000 : 60_000); baldZahl += 1;
  });
}
/** Jetzt noch einmal lesen, wenn app_config noch nie geantwortet hat (sonst nichts). Höchstens alle 3 s. */
export function karteNachholen() {
  if (!karteNochmal || konfigHatGeantwortet() || lesungLaeuft || lesung401 || Date.now() - lesungEnde < 3000) return;
  if (baldUhr) { clearTimeout(baldUhr); baldUhr = null; } karteNochmal();
}
/** « Gefragt, und app_config hat noch nie geantwortet ». Anders als konfigAusstehend() : eine Antwort ohne Zeile read_from ist eine Antwort. */
export function karteFehlt() { return konfigAusstehend() && !konfigHatGeantwortet(); }
/** K11 (start_wiederholt_1223) : der Schirm der Panne fragt mit jeder Bitte auch die Karte. EINE Nachfrage im ganzen Modul (oben, ohne Schalter) : dieselbe Tür. */
export function karteErneut() { karteNachholen(); }

// ============================================================
//  25.12.2026 · HOTFIX (netz:letzter_stand_1225, AUS) — SANS RÉSEAU, L'APP GARDE SON VISAGE.
//  Mesuré : rouverte sans réseau, l'app ne connaissait que les Schalter de `GEMERKTE_SCHALTER` ; tous les autres
//  valaient AUS : anciens écrans, anciens chemins d'écriture. La dernière carte lue reste donc sur l'appareil ; elle sert
//  si la lecture tombe ou se tait KARTE_FRIST_MS, et cède dès que le serveur répond. Les automatismes n'en partent pas.
// ============================================================
var KARTE_KEY = "v2:karte_letzte_1225", LETZTER_STAND = "netz:letzter_stand_1225", KARTE_FRIST_MS = 2500;
function karteBehalten(karte) {
  try {
    if (typeof localStorage === "undefined") return;
    if (!karte || karte[LETZTER_STAND] !== "an") { localStorage.removeItem(KARTE_KEY); return; }
    const text = JSON.stringify(Object.fromEntries(Object.entries(karte).filter(([k]) => !k.startsWith("autopilot:"))));
    if (localStorage.getItem(KARTE_KEY) !== text) localStorage.setItem(KARTE_KEY, text);
  } catch { /* stockage plein : comme avant */ }
}
function karteVomGeraet() {
  if (konfig || konfigGeantwortet) return !!konfig;
  try {
    const k = JSON.parse((typeof localStorage !== "undefined" && localStorage.getItem(KARTE_KEY)) || "null");
    if (!k || k[LETZTER_STAND] !== "an") return false;
    konfig = k; cacheQuelle(k); offlineSensibelSetzen(k.offline_sensibel); return true;
  } catch { return false; }
}
var geraeteKarte = null;   // `var` : ladeKonfig peut être appelé pendant l'évaluation du module
function karteNachFrist() { try { if (localStorage.getItem(KARTE_KEY)) geraeteKarte = new Promise((ok) => { setTimeout(() => { if (karteVomGeraet()) ok([{ key: "read_from", value: konfig }]); }, KARTE_FRIST_MS); }); } catch { /* hors navigateur */ } }
/** Qui attend la lecture de la carte n'attend pas plus que la copie de l'appareil. */
function oderGeraet(p) { return geraeteKarte ? Promise.race([p, geraeteKarte]) : p; }
