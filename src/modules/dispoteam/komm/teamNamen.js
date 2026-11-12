// ============================================================
//  10.11.2026 · KOMM-12 · lot ⑦ — les NOMS COMPLETS dans Team (le propriétaire : « c'est les noms et prénoms qui doivent être
//  dans les chats, pas les coupures d'e-mail »). Le serveur (team_namen_lesen) rend, pour « Alle Mitarbeiter » et pour
//  un groupe Team, le nom de chaque auteur et de chaque membre : la fiche Stammdaten d'un Mitarbeiter, sinon le nom du
//  compte, sinon (comme avant) le nom tiré de l'e-mail. Tant que la migration n'est pas posée, ou en démo : null —
//  l'écran garde les noms d'avant, rien ne casse.
// ============================================================
//  ⑦c (112500) : le nom qu'un compte Dispo saisit pour lui-même (ou l'administration, sonder.vollzugriff) — team_anzeigename,
//  lu en premier par team_namen_lesen, aussi pour le fil 'dispo_gruppe' (Ganzes Team). profiles.name n'est jamais réécrit.
import { DEMO } from "../../../lib/storage.js";
import { kommWeltAktiv } from "../../../lib/demo/kommWelt.js";

const LEER = Object.freeze({ nachrichten: Object.freeze({}), mitglieder: Object.freeze({}) });
const rpc = async (name, args) => {
  const { supabase } = await import("../../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) { const e = new Error(error.message || "Namen nicht erreichbar"); e.code = error.code; throw e; }
  return data;
};

/** Range la réponse du serveur : deux dictionnaires de chaînes non vides, rien d'autre. */
export function namenAus(r) {
  const nur = (o) => Object.fromEntries(Object.entries(o && typeof o === "object" ? o : {})
    .filter(([k, v]) => k && typeof v === "string" && v.trim() && !v.includes("@")).map(([k, v]) => [k, v.trim()]));
  if (!r || typeof r !== "object") return LEER;
  return { nachrichten: nur(r.nachrichten), mitglieder: nur(r.mitglieder) };
}

/** Le nom à afficher : le nom complet s'il est connu, sinon celui d'avant. */
export const nameFuer = (namen, id, vorher) => (namen && namen[id]) || vorher;

/** Le même juge que team_name_setzen (112500) : 3–80 signes, au moins deux mots, lettres (latin étendu), . ' - ; jamais '@'. */
const B = "A-Za-zÀ-ÖØ-öø-ÿĀ-ž";
const NAME_RE = new RegExp(`^[${B}][${B}.'-]*( [${B}][${B}.'-]*)+$`);
export const nameSauberSetzen = (s) => String(s == null ? "" : s).trim().replace(/\s+/g, " ");
export const nameGueltig = (s) => { const n = nameSauberSetzen(s); return n.length >= 3 && n.length <= 80 && NAME_RE.test(n); };
let DEMO_NAMEN = {};   // démo / monde komm : la mémoire du tab (sGet/sSet visent le serveur hors DEMO)
/** Démo, ou monde « komm » (DEV, ?welt=komm) : les noms saisis restent dans ce tab, aucun appel serveur. */
const lokal = () => DEMO || kommWeltAktiv();
const demoNamen = () => DEMO_NAMEN;

export const teamNamen = {
  /** quelle : "alle" | "gruppe" (avec gruppe) | "dispo_gruppe" → { nachrichten, mitglieder } ou null (pas de migration, refus).
   *  En démo (et monde komm) : null, sauf Ganzes Team (les noms saisis dans ce tab). */
  async lesen(quelle, gruppe = null) {
    if (lokal()) return quelle === "dispo_gruppe" ? namenAus({ nachrichten: {}, mitglieder: demoNamen() }) : null;
    try { return namenAus(await rpc("team_namen_lesen", { p_quelle: quelle, p_gruppe: gruppe })); }
    catch (e) { console.warn("[komm] Namen", e && e.code); return null; }
  },
  /** Mon nom (selbst : le serveur prend auth.uid()) ou, avec sonder.vollzugriff, celui d'un autre compte Dispo → { profil, name, neu }.
   *  Le serveur juge ; 22023 = le nom, 42501 = pas le droit. */
  async setzen(profil, name, { selbst = false } = {}) {
    const n = nameSauberSetzen(name);
    if (!nameGueltig(n)) { const e = new Error("Bitte Vor- und Nachnamen eingeben"); e.code = "22023"; throw e; }
    if (lokal()) {
      const m = demoNamen(), k = String(profil || "");
      if (!k) { const e = new Error("Keine Berechtigung"); e.code = "42501"; throw e; }
      if (m[k] === n) return { profil: k, name: n, neu: false };
      DEMO_NAMEN = { ...m, [k]: n };
      return { profil: k, name: n, neu: true };
    }
    return rpc("team_name_setzen", { p_profil: selbst ? null : profil || null, p_name: n });
  },
};

/** Ganzes Team : la lecture du groupe avec les noms complets (membres, auteur de chaque message). Sans noms : tel quel. */
export function gruppeMitNamen(g, volle) {
  const mg = (volle && volle.mitglieder) || {}, nn = (volle && volle.nachrichten) || {};
  if (!g || (!Object.keys(mg).length && !Object.keys(nn).length)) return g;
  const mitglieder = (g.mitglieder || []).map((x) => (x && x.id && mg[x.id] && mg[x.id] !== x.name ? { ...x, name: mg[x.id] } : x));
  const nachrichten = (g.nachrichten || []).map((m) => {
    const n = (m && (nn[m.id] || mg[m.fromId])) || "";
    return n && n !== m.fromName ? { ...m, fromName: n } : m;
  });
  return { ...g, mitglieder, nachrichten };
}

/** Adresse → nom complet (membres du Ganzes Team), pour les lignes de personnes et les messages directs. */
export function nameJeAdresse(mitglieder, volle) {
  const mg = (volle && volle.mitglieder) || {}, aus = new Map();
  for (const x of mitglieder || []) if (x && x.email && x.id && mg[x.id]) aus.set(String(x.email).toLowerCase(), mg[x.id]);
  return aus;
}

/** Nachrichteninfo d'un groupe (112100) : le serveur y rend l'ANCIEN nom affiché (team_anzeige_name). Les membres du groupe
 *  portent ce même ancien nom avec leur id : ancien nom → id → nom complet. Un ancien nom porté par deux membres reste tel quel. */
export function volleNamenFuerInfo(liste, mitglieder, volle) {
  const zahl = new Map(), zuId = new Map();
  for (const m of mitglieder || []) { if (!m || !m.name) continue; zahl.set(m.name, (zahl.get(m.name) || 0) + 1); zuId.set(m.name, String(m.id)); }
  return (liste || []).map((x) => {
    const id = zahl.get(x && x.name) === 1 ? zuId.get(x.name) : null;
    return id && volle && volle[id] ? { ...x, name: volle[id] } : x;
  });
}

/** HOTFIX 10.11 (le propriétaire : « sur le chat on doit voir les prénoms ») — la qualité d'un nom : chaque mot plein (deux lettres au
 *  moins, pas une initiale « A. ») compte. « Anna Nkem » (2) > « A Nkem » / « A. Nkem » (1) > « » (0). */
export function nameGuete(n) {
  const w = String(n == null ? "" : n).trim().split(/\s+/).filter(Boolean);
  return w.filter((t) => /^\p{L}[\p{L}'’-]+$/u.test(t)).length;
}
/** Le meilleur des deux noms : celui du serveur (team_namen_lesen) l'emporte, sauf s'il est moins plein que l'autre
 *  (le nom saisi dans le profil de l'app — state:dispoprofiles — face au nom tiré de l'adresse). */
export const besserName = (server, lokal) => (nameGuete(lokal) > nameGuete(server) ? String(lokal).trim() : server);

/** Les noms du serveur (team_namen_lesen 'dispo_gruppe'), complétés par ceux saisis dans le profil de l'app quand ils sont plus
 *  pleins : membre (id) et auteur de chaque message. `profilName(email)` → nom propre du profil de l'app, ou "". */
export function volleMitProfilen(volle, gruppe, profilName) {
  if (!volle || !gruppe || typeof profilName !== "function") return volle;
  const mg = { ...(volle.mitglieder || {}) }, nn = { ...(volle.nachrichten || {}) };
  let anders = false;
  const besser = new Map();
  for (const x of gruppe.mitglieder || []) {
    if (!x || !x.id || !x.email) continue;
    const n = besserName(mg[x.id] || "", profilName(x.email));
    if (n && n !== mg[x.id]) { mg[x.id] = n; anders = true; }
    if (n) besser.set(String(x.id), n);
  }
  for (const m of gruppe.nachrichten || []) {
    const n = m && m.fromId != null ? besser.get(String(m.fromId)) : null;
    if (n && nameGuete(n) > nameGuete(nn[m.id] || "")) { nn[m.id] = n; anders = true; }
  }
  return anders ? { ...volle, mitglieder: mg, nachrichten: nn } : volle;
}
