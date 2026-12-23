// ============================================================
//  W4 · RECHTE-EINHEIT (27.10.2026) — LE HELPER DES PORTES : hatRecht(name).
//
//  Une seule source de vérité : `public.role_permissions` (rolle → permission).
//  Le serveur juge avec `public.hat_recht(name)` (union des rôles du compte,
//  comme authorize()/A03) ; l'écran juge ici avec la MÊME table, lue une fois
//  au démarrage, gardée en mémoire, relue à chaque changement (Realtime).
//  On change un droit par `rechte_setzen` (RPC) : il vaut tout de suite des
//  deux côtés, sans une ligne de code.
//
//  Nommage : `<domaine>.select|write` (droits serveur historiques),
//  `schreiben.<bereich>`, `ansicht.<vue>`, `lesen.<…>`, `sonder.<nom>`.
// ============================================================
import { liveRollen, setRechteZeilen, setRechteKatalog, rechteGeladen, rechteAbonnieren, setRechteBedarf, rechteRoh, DROLE_ZU_ROLLE, rechteLesungFehlt } from "./rechteSpeicher.js";   // A2-droits-04 : rechteLesungFehlt (ligne remplacée en place)
import { standardRollen, rechteKatalog } from "./rechteKatalog.js"; import { kontoProfile, istLohnRecht } from "./lohnKontoProfile.js";   // HOTFIX 24.11 : droits de paie = tous les profils du compte
import { gemerkteWelt, WELT_MA } from "./profil-laden.js";
import { ANMELDE_WELT_KEY, RECHTE_STAND_KEY } from "./geraete-schluessel.js"; import { sitzungDa } from "../data/sitzungsPoll.js";   // L-REFUS 11.11 : même ligne — rechte.js est cité par numéro (:60, :63)

export { rechteGeladen, rechteAbonnieren };

/** Le profil courant de l'onglet (posé par App au changement de session). */
let AKTUELL = null;
export function setRechteProfil(drole) { AKTUELL = drole == null ? null : String(drole); }

/** Ce profil porte-t-il ce droit ? Table vivante d'abord, standard du code
 *  ensuite, `fallback` (liste) pour un droit serveur que le code ne connaît pas.
 *  `drole` peut être une LISTE (union, comme le serveur). */
export function hatRecht(name, drole = AKTUELL, fallback = null) {
  const rollen = Array.isArray(drole) ? drole.map(String) : (istLohnRecht(name) && drole != null && String(drole) !== "" ? kontoProfile(drole) : [String(drole == null ? "" : drole)]);   // HOTFIX 24.11 (lohnKontoProfile.js) : un droit lohn.* du profil actif compte les autres profils du compte, comme le serveur
  const liste = liveRollen(name) || standardRollen(name) || fallback || [];
  return rollen.some((r) => liste.includes(r)) || jeKontoGilt(name, rollen);   // Q6 (20261113432720) : + la ligne du compte connecté, sous read_from["rechte.je_konto"] = "ein" seulement (en bas)
} import { appTorSetzen } from "../modules/v2/kern/appTor.js"; appTorSetzen({ hatRecht });   // A61 (QUELLEN) : le droit déposé pour la V2 (kern/appTor.js), qui n'importe plus ce fichier

/** Les profils qui portent ce droit (table, sinon standard). */
export const rollenMitRecht = (name) => liveRollen(name) || standardRollen(name) || [];

/** Le catalogue de l'écran : celui du serveur (droits de la base compris),
 *  complété par celui du code pour ce que le serveur ne connaît pas encore. */
export function katalogZusammen(serverZeilen, code = rechteKatalog()) {
  const m = new Map(code.map((e) => [e.recht, e]));
  for (const z of serverZeilen || []) m.set(z.recht, { ...m.get(z.recht), ...z });
  return [...m.values()];
}

/** « Was sieht Rolle X ? » — la vue de l'écran de réglage. */
export function rechteVorschau(drole, katalog = rechteKatalog()) {
  return katalog.filter((e) => hatRecht(e.recht, drole)).map((e) => e.recht);
}

// ------------------------------------------------------------
//  Lecture + temps réel. Un échec garde l'état d'avant (jamais « personne »).
// ------------------------------------------------------------
// K4-RECHTE-SCHIRM · 30.10.2026 : deux lectures en vol (un Haken, puis un autre ; ou le Haken et l'écho
// Realtime) — la plus ANCIENNE ne recouvre jamais une plus récente déjà posée (le Haken « sautait » en arrière).
let LESUNG_NR = 0, GESETZT_NR = 0;
// l-revue-c 11.11 (PR-ma-l-05) : la vue salarié lisait les droits de TOUS les rôles (121 Ko sur 184 Ko
// de la connexion). Interrupteur `rechte_ma_eigene` (VITE_RECHTE_MA_EIGENE=an, AUS par défaut,
// docs/schalter/rechte-ma-eigene.md) : AN, la session « Mitarbeiter » ne lit que les lignes de SON rôle.
// Aucun droit ne change (le serveur juge avec sa table) ; un écran du MA ne demande que ses propres droits.
let MA_EIGENE = String(import.meta.env?.VITE_RECHTE_MA_EIGENE || "").toLowerCase() === "an";
export const rechteMaEigeneSetzen = (an) => { MA_EIGENE = !!an; };
export const MA_ROLLEN = Object.freeze([DROLE_ZU_ROLLE.mitarbeiter || "mitarbeiter"]);
/** `rollen` (liste des rôles de la table) : ne lire que leurs lignes, une page après l'autre. */
export async function rechteLaden(supabase, seite = 1000, { rollen = null } = {}) {
  const nr = ++LESUNG_NR;   // 27.10.2026 (R3.2) : par pages — PostgREST coupe à max-rows=1000 (1833 lignes en 3.2 : menus et droits manquants)
  // R3.4 · 28.10.2026 (perf login, Staging 3.4) : les pages partent PAR DEUX, en parallèle — la 2e page
  // (au-delà de 1000 lignes) attendait la 1re, un aller-retour de plus sur le chemin du menu (2676–3022 puis 3028–3513 ms).
  const lies = async (ab) => { let q = supabase.from("role_permissions").select("rolle, permission"); if (rollen) q = q.in("rolle", rollen); const { data, error } = await q.order("rolle").order("permission").range(ab, ab + seite - 1); if (error) throw error; return data || []; };
  // K3-D2 · 29.10.2026 : le catalogue part EN MÊME TEMPS que la table — un droit du catalogue sans ligne = personne.
  // Illisible (vieux serveur, refus) : pas de catalogue, comme avant ; jamais un échec de la lecture des droits.
  const katalog = (async () => { try { const k = []; for (let ab = 0; ; ab += seite) { const { data, error } = await supabase.from("rechte_katalog").select("recht").order("recht").range(ab, ab + seite - 1);
    if (error) throw error; k.push(...(data || []).map((z) => z && z.recht)); if (!data || data.length < seite) return k; } } catch (e) { console.warn("[rechte] catalogue", e); return null; } })();
  const zeilen = []; if (rollen) for (let ab = 0; ; ab += seite) { const a = await lies(ab); zeilen.push(...a); if (a.length < seite) break; }
  else for (let ab = 0; ; ab += 2 * seite) { const [a, b] = await Promise.all([lies(ab), lies(ab + seite)]);
    zeilen.push(...a); if (a.length < seite) break; zeilen.push(...b); if (b.length < seite) break; }
  const k = await katalog;
  if (nr < GESETZT_NR) return rechteGeladen();
  GESETZT_NR = nr;
  setRechteKatalog(k);
  const ok = setRechteZeilen(zeilen); VOM_SERVER = ok && k && !rollen ? rechteRoh().zeilen : null; return ok;   // SRV2 23.12 : was verliehen werden darf (Dateiende)
}

/** K3-FIX-W1M-RECHTE · 30.10.2026 (Audit 20-M7) : la session ouverte par
 *  l'onglet « Mitarbeiter » (choix rangé par AuthGate AVANT la porte). La vue
 *  salarié ne juge aucun menu : elle ne lit la table qu'à la PREMIÈRE question
 *  d'un droit (`liveRollen`), jamais au login. Sans choix rangé : comme avant. */
function maWeltSitzung(s) {
  try { return gemerkteWelt(JSON.parse(localStorage.getItem(ANMELDE_WELT_KEY) || "null"), s && s.user && s.user.email) === WELT_MA; }
  catch { return false; }
}

/** K3-FIX-W1M-RECHTE · 30.10.2026 (Audit 20-K4) : la table lue en dernier,
 *  gardée dans l'appareil POUR CE COMPTE. Hors ligne, ou quand la lecture
 *  échoue avant toute table, on pose celle-ci au lieu du standard du code :
 *  un menu que le propriétaire a retiré ne revient pas avec le réseau qui
 *  tombe. Jamais à la place d'une lecture réussie ; jamais pour un autre compte. */
export function rechteStandMerken(konto, rollen = null) {
  const { zeilen, katalog } = rechteRoh();
  if (!konto || !Array.isArray(zeilen) || !zeilen.length) return false;
  const rechte = {};
  for (const z of zeilen) if (z && z.rolle && typeof z.permission === "string") (rechte[z.rolle] = rechte[z.rolle] || []).push(z.permission);
  try { localStorage.setItem(RECHTE_STAND_KEY, JSON.stringify({ konto, am: new Date().toISOString(), rechte, katalog: katalog || null, ...(rollen ? { nurRollen: rollen } : {}) })); return true; }
  catch { return false; }   // stockage plein ou refusé : rien de pire qu'avant
}
export function rechteStandNehmen(konto, rollen = null) {
  if (!konto || rechteGeladen()) return false;
  let roh;
  try { roh = JSON.parse(localStorage.getItem(RECHTE_STAND_KEY) || "null"); } catch { return false; }
  if (!roh || roh.konto !== konto || !roh.rechte || typeof roh.rechte !== "object") return false;
  // PR-ma-l-05 : une table partielle (le seul rôle MA) ne sert jamais une session qui lit tout
  if (Array.isArray(roh.nurRollen) && !(rollen && roh.nurRollen.every((r) => rollen.includes(r)))) return false;
  const zeilen = [];
  for (const [rolle, l] of Object.entries(roh.rechte)) if (Array.isArray(l)) for (const permission of l) zeilen.push({ rolle, permission });
  setRechteKatalog(Array.isArray(roh.katalog) ? roh.katalog : null);
  return setRechteZeilen(zeilen);
}

let KANAL = null;
/** `entprellen` (ms) : les événements temps réel d'une même rafale (un
 *  « Speichern » de 20 droits = 40+ lignes) se lisent en UNE lecture, au plus
 *  `entprellen` après le premier (Audit 20-M7). */
export function starteRechte(supabase, { entprellen = 2000 } = {}) {
  if (!supabase || KANAL || RT_GESTARTET) return; const nurMitSitzung = RT_SITZUNG; if (nurMitSitzung) RT_GESTARTET = true; jeKontoStarten(supabase);   // 12.11.2026 · M2 : interrupteur rechte_rt_sitzung (fin de fichier) ; AUS : comme avant ; Q6 : les droits du compte (en bas ; rien ne se lit sous AUS)
  // R3.4 · 28.10.2026 (perf boot) — UNE lecture au démarrage, pas deux.
  // Boot-bank (RTT 250) : `role_permissions` (60 Ko) lu deux fois de suite —
  // l'événement de session initial ET `getSession` plus bas. Une lecture en
  // vol sert les deux ; une session déjà lue pour le même compte ne relit pas
  // (rafraîchissement du jeton). Un changement des droits (temps réel) relit
  // TOUJOURS, après la lecture en vol.
  let imFlug = null, gelesenFuer = null, gelesenMit = null, nurRollen = null;   // PR-ma-l-05 : rôles lus pour la session MA (interrupteur AN), sinon null = tous
  // L-REFUS · 11.11.2026 : `role_permissions` et `rechte_katalog` n'ont AUCUN GRANT pour anon (manifeste prod) —
  // 33 refus 42501 en 24 h, par salves : la minuterie temps réel qui part après la déconnexion, une session
  // morte (jeton refusé, deuxième onglet) pendant que l'écran charge. La session est demandée AU MOMENT de
  // la lecture : sans elle, aucune requête, l'état d'avant reste (jamais « personne »).
  const lesen = (konto, erst = false) => {   // SRV2 23.12 : `erst`, die Lesung bei der Anmeldung ; im Worker mit geliehener Tabelle entfällt nur sie (Dateiende)
    const rollen = nurRollen;
    const p = sitzungDa(supabase.auth).then((da) => (!da || (erst && GELIEHEN) ? undefined : rechteLaden(supabase, undefined, { rollen })
      .then((ok) => { gelesenFuer = konto; gelesenMit = rollen; if (ok) rechteStandMerken(konto, rollen); else rechteStandNehmen(konto, rollen); },
        (e) => { console.warn("[rechte] lecture", e); rechteStandNehmen(konto, rollen); rechteLesungFehlt(); })))   // 20-K4 : hors ligne, la table lue en dernier ; A2-droits-04 : sans table gardée, le standard reprend
      .finally(() => { if (imFlug === p) imFlug = null; });
    imFlug = p;
    return p;
  };
  const neu = (konto = null) => {
    if (imFlug) return imFlug;
    if (konto && gelesenFuer === konto && gelesenMit === nurRollen) return Promise.resolve();   // PR-ma-l-05 : une table partielle ne vaut pas pour une session qui lit tout
    return lesen(konto, true);
  };
  // 20-M7 · la vue salarié dort : ni lecture au login, ni relecture temps réel,
  // tant qu'aucun écran n'a demandé un droit. La première question la réveille.
  let ruhend = null;   // konto de la session « Mitarbeiter » pas encore lue, sinon null
  const sitzung = (s) => {
    const konto = s.user && s.user.id;
    const maWelt = maWeltSitzung(s);
    nurRollen = MA_EIGENE && maWelt ? MA_ROLLEN : null;
    if (maWelt && gelesenFuer !== konto) { ruhend = konto; setRechteBedarf(() => { if (ruhend === konto) { ruhend = null; setRechteBedarf(null); neu(konto); } }); return; }
    ruhend = null; setRechteBedarf(null); neu(konto);
  };
  let uhr = null, zuletzt = -Infinity;   // C2-ROLLEN16 23.12. : un droit changé se relit après 0,3 s (hier 2 s) ; deux relectures restent espacées de `entprellen`
  const geaendert = () => {
    if (ruhend || uhr) return;
    uhr = setTimeout(() => { uhr = null; zuletzt = Date.now(); (imFlug || Promise.resolve()).then(() => lesen(gelesenFuer)); }, Math.max(Math.min(300, entprellen), zuletzt + entprellen - Date.now()));
  };
  try {
    supabase.auth.onAuthStateChange((evt, s) => { if (s) { if (nurMitSitzung) rtKanalAuf(supabase, geaendert); sitzung(s); } else { if (nurMitSitzung) rtKanalZu(supabase); gelesenFuer = null; ruhend = null; setRechteBedarf(null); setRechteZeilen([]); } });
    if (!nurMitSitzung) rtKanalAuf(supabase, geaendert);   // AUS : le canal « rechte_rt » s'ouvre au chargement, comme avant ; AN : à la connexion (rtKanalAuf / rtKanalZu, fin de fichier)
    // (le canal lui-même : rtKanalAuf, en fin de fichier — même canal, même filtre role_permissions, même rappel)
    // 12.11.2026 · M2 (RAPPORT-m2-realtime-anon-1112) : AN, une page sans session ne garde plus de websocket.
  } catch (e) { console.warn("[rechte] temps réel", e); }
  Promise.resolve(supabase.auth.getSession?.()).then((r) => { if (r?.data?.session) { if (nurMitSitzung) rtKanalAuf(supabase, geaendert); sitzung(r.data.session); } }).catch(() => {});   // 27.10.2026 : pas de lecture anon avant login (401 role_permissions)
}

/** L-REFUS · 11.11.2026 — le catalogue pour un ÉCRAN (Module je Profil, Rechte-Matrix) : même garde de session que
 *  starteRechte. Sans session : `{ data: null, error: null }`, aucune requête (rechte_katalog sans GRANT anon → 42501). */
export async function rechteKatalogLesen(supabase, spalten = "recht") {
  if (!supabase || typeof supabase.from !== "function") return { data: null, error: null };
  if (!(await sitzungDa(supabase.auth))) return { data: null, error: null };
  return supabase.from("rechte_katalog").select(spalten);
}

/** Change des droits côté serveur, en une transaction. `aenderungen` =
 *  [{ drole, recht, an }]. Le serveur refuse (42501/P0001) avec un motif
 *  allemand : Administrator, dernière rôle, auto-verrouillage. */
export async function rechteSetzen(supabase, aenderungen) {
  const liste = (aenderungen || []).map((a) => ({
    rolle: DROLE_ZU_ROLLE[a.drole] || a.drole, recht: a.recht, an: !!a.an }));
  const { error } = await supabase.rpc("rechte_setzen", { p_aenderungen: liste });
  if (error) throw new Error(error.message || "Rechte nicht gespeichert");
  try { await rechteLaden(supabase); } catch (e) { console.warn("[rechte] relecture après écriture", e); }   // audit 11.11 (L1) : le droit EST enregistré — une relecture en échec n'est pas un échec de l'écriture (le temps réel relit)
  return true;
}

/** Une ligne de la matrice des Schreibrechte : de la liste `alt` à `neu`. */
export function schreibListeSetzen(supabase, bereich, alt, neu) {
  const a = new Set(alt || []), n = new Set(neu || []);
  const recht = "schreiben." + bereich;
  const aenderungen = [
    ...[...n].filter((r) => !a.has(r)).map((drole) => ({ drole, recht, an: true })),
    ...[...a].filter((r) => !n.has(r)).map((drole) => ({ drole, recht, an: false })),
  ];
  return aenderungen.length ? rechteSetzen(supabase, aenderungen) : Promise.resolve(false);
}

// ============================================================
//  12.11.2026 · M2 (RAPPORT-m2-realtime-anon-1112) — LE CANAL « rechte_rt »
//  SEULEMENT AVEC UNE SESSION. Interrupteur `rechte_rt_sitzung`
//  (VITE_RECHTE_RT_SITZUNG=an, AUS par défaut ; banc : rechteRtSitzungSetzen).
//  AUS : « rechte_rt » s'ouvre au chargement, sans session (aujourd'hui : chaque
//  page anonyme garde un websocket). AN : le canal s'ouvre à la connexion et se
//  retire à la déconnexion ; connecté, c'est le même canal qu'avant.
//  Fiche : docs/schalter/rechte-rt-sitzung.md. Mise en forme A.chef-lib : lignes
//  de starteRechte changées sur place, le code neuf ici (src/lib, LIENS ⑦).
// ============================================================
let RT_SITZUNG = String(import.meta.env?.VITE_RECHTE_RT_SITZUNG || "").toLowerCase() === "an";
export const rechteRtSitzungSetzen = (an) => { RT_SITZUNG = !!an; };
let RT_GESTARTET = false;
function rtKanalAuf(supabase, geaendert) {
  if (KANAL) return;
  try {
    KANAL = supabase.channel("rechte_rt")
      .on("postgres_changes", { event: "*", schema: "public", table: "role_permissions" }, geaendert)
      .subscribe(rtStatus(geaendert));   // M10-B4 (04.12) : le refus du canal se dit (n°342) — fin de fichier
  } catch (e) { console.warn("[rechte] temps réel", e); }
}
function rtKanalZu(supabase) {   // AN seulement : à la déconnexion, plus de socket pour une page sans session
  const k = KANAL; if (!k) return; KANAL = null; kanalAbsichtlichSchliessen("rechte_rt");   // M10-B4 (04.12) : fermeture voulue, le CLOSED qui suit ne dit rien
  try { Promise.resolve(supabase.removeChannel(k)).catch(() => {}); } catch { /* déjà retiré */ }
}

// ============================================================
//  Q6 · M2 12.11.2026 — UN DROIT POUR UN COMPTE (migration 20261113432720).
//  Interrupteur read_from["rechte.je_konto"] : seule la valeur « ein » allume.
//  AUS (absent, autre valeur, carte illisible) : hatRecht rend mot pour mot ce
//  qu'il rendait — le complément répond non sans rien lire, et aucune lecture
//  de `rechte_je_konto` ne part.
//  EIN : les lignes ACTIVES du compte connecté (bis vide ou futur) valent pour
//  SES profils seulement (profiles.drole/droles du compte) : jamais pour un
//  autre compte, ni pour la question « was sieht Rolle X ? » d'un autre profil.
//  Liste FERMÉE, comme le serveur (rechte_je_konto_gebbar) : pour tout autre
//  droit, le complément s'arrête au premier test, sans lire l'interrupteur.
//  Lu à la première question sous EIN, relu à chaque événement de session et
//  après chaque geste de la direction (jeKontoGeben / jeKontoBeenden).
//  Ajouté en fin de module : les lignes du haut sont citées par numéro.
// ============================================================
export const JE_KONTO_SCHALTER = "rechte.je_konto";
export const JE_KONTO_GEBBAR = Object.freeze(["baustellen.adresse_bearbeiten"]);
const JE_KONTO_LEER = Object.freeze({ konto: null, drolen: [], zeilen: [] });
let JE_KONTO = JE_KONTO_LEER, JE_KONTO_LESER = null, JE_KONTO_SB = null, JE_KONTO_STAND = "offen", JE_KONTO_NR = 0;

/** Le lecteur de la carte read_from (posé par modules/stammdaten/baustellenAdressen.js : readFromKarte ; un banc pose le sien).
 *  Sans lecteur : AUS. Pas d'import de backendFlag ici (cycle de modules, et rechte.js reste sans effet de bord). */
export function setJeKontoSchalterLeser(fn) { JE_KONTO_LESER = typeof fn === "function" ? fn : null; }
export function jeKontoAn() {
  try { return !!JE_KONTO_LESER && (JE_KONTO_LESER() || {})[JE_KONTO_SCHALTER] === "ein"; } catch { return false; }
}
const jeKontoAktiv = (z) => !!z && (z.bis == null || z.bis === "" || Date.parse(z.bis) > Date.now());

/** Pose les lignes du compte connecté (konto, [{ recht, bis }], ses profils). Prévient les écrans. */
export function setJeKontoZeilen(konto, zeilen = [], drolen = []) {
  JE_KONTO = konto ? { konto: String(konto), drolen: (drolen || []).filter(Boolean).map(String),
    zeilen: (Array.isArray(zeilen) ? zeilen : []).filter((z) => z && JE_KONTO_GEBBAR.includes(z.recht)).map((z) => ({ recht: z.recht, bis: z.bis || null })) } : JE_KONTO_LEER;
  JE_KONTO_STAND = konto ? "fertig" : "offen";
  setRechteKatalog(rechteRoh().katalog);   // même catalogue : seulement « melden » (les écrans relisent hatRecht)
}
export const jeKontoZeilen = () => JE_KONTO;

function jeKontoGilt(name, rollen) {
  if (!JE_KONTO_GEBBAR.includes(name) || !jeKontoAn()) return false;
  if (JE_KONTO_STAND === "offen") jeKontoNachladen();
  return rollen.some((r) => JE_KONTO.drolen.includes(r)) && JE_KONTO.zeilen.some((z) => z.recht === name && jeKontoAktiv(z));
}

/** Le droit vient-il SEULEMENT de la ligne du compte (« Freigegeben für dich ») ? */
export function jeKontoFreigabe(name, drole = AKTUELL) {
  const rollen = Array.isArray(drole) ? drole.map(String) : [String(drole == null ? "" : drole)];
  const liste = liveRollen(name) || standardRollen(name) || [];
  return !rollen.some((r) => liste.includes(r)) && jeKontoGilt(name, rollen);
}

/** Lit les lignes du compte connecté (RLS : le compte ne voit que les siennes). Sous AUS : rien. */
export async function jeKontoLesen(supabase = JE_KONTO_SB) {
  if (!supabase || typeof supabase.from !== "function" || !jeKontoAn()) return false;
  if (!(await sitzungDa(supabase.auth))) return false;
  const nr = ++JE_KONTO_NR;
  const r = await supabase.auth.getSession();
  const konto = r && r.data && r.data.session && r.data.session.user && r.data.session.user.id;
  if (!konto) return false;
  const profil = async () => {
    let p = await supabase.from("profiles").select("drole, droles").eq("id", konto).maybeSingle();
    if (p && p.error) p = await supabase.from("profiles").select("drole").eq("id", konto).maybeSingle();   // base sans `droles` (comme AuthGate)
    const d = (p && p.data) || {};
    return [d.drole, ...(Array.isArray(d.droles) ? d.droles : [])];
  };
  const [z, drolen] = await Promise.all([supabase.from("rechte_je_konto").select("recht, bis").eq("konto", konto), profil()]);
  if (z && z.error) throw z.error;
  if (nr !== JE_KONTO_NR) return false;   // une lecture plus récente est partie
  setJeKontoZeilen(konto, (z && z.data) || [], drolen);
  return true;
}
function jeKontoNachladen() {
  if (!JE_KONTO_SB || JE_KONTO_STAND !== "offen") return;
  JE_KONTO_STAND = "laeuft";
  jeKontoLesen(JE_KONTO_SB).then((ok) => { if (!ok && JE_KONTO_STAND === "laeuft") JE_KONTO_STAND = "offen"; },
    (e) => { console.warn("[rechte] je Konto", e); JE_KONTO_STAND = "fertig"; });   // refus (table absente…) : pas de relecture en boucle, la session suivante relit
}
function jeKontoStarten(supabase) {
  JE_KONTO_SB = supabase;
  try { supabase.auth.onAuthStateChange(() => { JE_KONTO = JE_KONTO_LEER; JE_KONTO_STAND = "offen"; JE_KONTO_NR++; }); } catch { /* sans auth : rien */ }
}

/** La direction (rechte.write) donne / finit un droit de la liste pour UN compte. Le serveur juge (42501, 22023, 55000). */
export async function jeKontoGeben(supabase, { konto, recht, bis = null, grund = null }) {
  const { data, error } = await supabase.rpc("rechte_je_konto_geben", { p_konto: konto, p_recht: recht, p_bis: bis || null, p_grund: grund || null });
  if (error) throw Object.assign(new Error(error.message || "Recht nicht gespeichert"), { code: error.code });
  return data;
}
export async function jeKontoBeenden(supabase, { konto, recht }) {
  const { data, error } = await supabase.rpc("rechte_je_konto_beenden", { p_konto: konto, p_recht: recht });
  if (error) throw Object.assign(new Error(error.message || "Recht nicht beendet"), { code: error.code });
  return data;
}

// ============================================================
//  M10-B4 · 04.12.2026 — LE CANAL « rechte_rt » DIT SON REFUS (transmis par B5,
//  B/echtzeit-nav.md ligne 3 ; décision de la propriétaire relayée par M10).
//  `.subscribe()` était appelé NU : un refus (CHANNEL_ERROR / TIMED_OUT) ne
//  s'inscrivait ni au registre `kanalZustand` ni à la console — famille n°342,
//  que les trois autres chemins temps réel lisent déjà. Le statut passe ici par
//  `kanalStatusLeser("rechte_rt")` (lib/kanalstatus.js, sans import, sans effet
//  hors registre et console). Aucun droit, aucune lecture ne change.
//  Banc : src/lib/__tests__/b4-rechte-rt-kanalstatus.test.js.
// ============================================================
// Clé `rechte:rt_wieder_lesen_1204` (AUS, lib/rechteRtWiederLesen.js) : sous « an », le RETOUR du canal après un
// trou (CHANNEL_ERROR / TIMED_OUT / CLOSED) relit la table par le chemin de l'événement temps réel (`geaendert` :
// débounce puis lecture) — un droit changé pendant le trou arrive sans rechargement. Le premier abonnement n'est pas
// un retour. Chaque canal garde son propre trou. AUS : le lecteur seul, aucune lecture de plus.
// Banc : src/lib/__tests__/b4-rechte-rt-wieder-lesen.test.js ; fiche docs/schalter/rechte-rt-wieder-lesen-1204.md.
function rtStatus(geaendert) {
  const lesen = kanalStatusLeser("rechte_rt");
  let loch = false;
  return function rechteRtStatus(status, fehler) {
    const z = lesen(status, fehler);
    const st = String(status || "");
    if (st === "SUBSCRIBED") { const zurueck = loch; loch = false; if (zurueck && rechteRtWiederLesenAn() && typeof geaendert === "function") geaendert(); }
    else if (st === "CHANNEL_ERROR" || st === "TIMED_OUT" || st === "CLOSED") loch = true;
    return z;
  };
}
import { rechteRtWiederLesenAn } from "./rechteRtWiederLesen.js";   // M10-B4 : clé (b), AUS
import { kanalStatusLeser, kanalAbsichtlichSchliessen } from "./kanalstatus.js";   // M10-B4 : import en bas — les lignes du haut sont citées par numéro

// ============================================================
//  SRV2-SCHNELL · 23.12.2026 — DIE TABELLE VERLEIHEN, STATT SIE IM WORKER NOCH EINMAL ZU LESEN.
//  Der Worker des Zwillings hat einen eigenen Speicher und las beim Öffnen die ganze Rechte-Tabelle und den Katalog ein
//  zweites Mal. Schlüssel zwilling:rechte_geliehen_1223 (aus) ; Fiche docs/schalter/zwilling-rechte-geliehen-1223.md.
//  Verliehen wird nur, was diese Seite VOLLSTÄNDIG VOM SERVER gelesen hat und was gerade gilt : nie der Stand aus dem Gerät,
//  nie die Teiltabelle eines Mitarbeiters, nie ohne Katalog, nie nach dem Abmelden. Sonst null : der Worker liest wie bisher.
// ============================================================
var VOM_SERVER = null, GELIEHEN = false;   // var : rechteLaden und starteRechte stehen weiter oben
export const rechteLeihgabe = () => { const { zeilen, katalog } = rechteRoh(); return zeilen && katalog && zeilen === VOM_SERVER ? { zeilen, katalog } : null; };
/** Im Worker. → true, wenn die Tabelle jetzt steht ; sonst liest er selbst. */
export function rechteLeihen(l) {
  if (!l || !Array.isArray(l.zeilen) || !l.zeilen.length || !Array.isArray(l.katalog) || !l.katalog.length) return false;
  GESETZT_NR = ++LESUNG_NR;   // eine ältere Lesung, die noch unterwegs ist, überschreibt sie nicht
  setRechteKatalog(l.katalog); return (GELIEHEN = setRechteZeilen(l.zeilen));   // auch supabase.js startet im Worker starteRechte : die Tabelle gilt für alle Konten, also liest es sie dort nicht noch einmal
}
