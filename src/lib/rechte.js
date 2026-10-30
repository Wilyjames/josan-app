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
import { liveRollen, setRechteZeilen, setRechteKatalog, rechteGeladen, rechteAbonnieren, DROLE_ZU_ROLLE } from "./rechteSpeicher.js";
import { standardRollen, rechteKatalog } from "./rechteKatalog.js";

export { rechteGeladen, rechteAbonnieren };

/** Le profil courant de l'onglet (posé par App au changement de session). */
let AKTUELL = null;
export function setRechteProfil(drole) { AKTUELL = drole == null ? null : String(drole); }

/** Ce profil porte-t-il ce droit ? Table vivante d'abord, standard du code
 *  ensuite, `fallback` (liste) pour un droit serveur que le code ne connaît pas.
 *  `drole` peut être une LISTE (union, comme le serveur). */
export function hatRecht(name, drole = AKTUELL, fallback = null) {
  const rollen = Array.isArray(drole) ? drole.map(String) : [String(drole == null ? "" : drole)];
  const liste = liveRollen(name) || standardRollen(name) || fallback || [];
  return rollen.some((r) => liste.includes(r));
}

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
export async function rechteLaden(supabase, seite = 1000) {
  const nr = ++LESUNG_NR;   // 27.10.2026 (R3.2) : par pages — PostgREST coupe à max-rows=1000 (1833 lignes en 3.2 : menus et droits manquants)
  // R3.4 · 28.10.2026 (perf login, Staging 3.4) : les pages partent PAR DEUX, en parallèle — la 2e page
  // (au-delà de 1000 lignes) attendait la 1re, un aller-retour de plus sur le chemin du menu (2676–3022 puis 3028–3513 ms).
  const lies = async (ab) => { const { data, error } = await supabase.from("role_permissions").select("rolle, permission").order("rolle").order("permission").range(ab, ab + seite - 1); if (error) throw error; return data || []; };
  // K3-D2 · 29.10.2026 : le catalogue part EN MÊME TEMPS que la table — un droit du catalogue sans ligne = personne.
  // Illisible (vieux serveur, refus) : pas de catalogue, comme avant ; jamais un échec de la lecture des droits.
  const katalog = (async () => { try { const k = []; for (let ab = 0; ; ab += seite) { const { data, error } = await supabase.from("rechte_katalog").select("recht").order("recht").range(ab, ab + seite - 1);
    if (error) throw error; k.push(...(data || []).map((z) => z && z.recht)); if (!data || data.length < seite) return k; } } catch (e) { console.warn("[rechte] catalogue", e); return null; } })();
  const zeilen = []; for (let ab = 0; ; ab += 2 * seite) { const [a, b] = await Promise.all([lies(ab), lies(ab + seite)]);
    zeilen.push(...a); if (a.length < seite) break; zeilen.push(...b); if (b.length < seite) break; }
  const k = await katalog;
  if (nr < GESETZT_NR) return rechteGeladen();
  GESETZT_NR = nr;
  setRechteKatalog(k);
  return setRechteZeilen(zeilen);
}

let KANAL = null;
export function starteRechte(supabase) {
  if (!supabase || KANAL) return;
  // R3.4 · 28.10.2026 (perf boot) — UNE lecture au démarrage, pas deux.
  // Boot-bank (RTT 250) : `role_permissions` (60 Ko) lu deux fois de suite —
  // l'événement de session initial ET `getSession` plus bas. Une lecture en
  // vol sert les deux ; une session déjà lue pour le même compte ne relit pas
  // (rafraîchissement du jeton). Un changement des droits (temps réel) relit
  // TOUJOURS, après la lecture en vol.
  let imFlug = null, gelesenFuer = null;
  const lesen = (konto) => {
    const p = rechteLaden(supabase)
      .then(() => { gelesenFuer = konto; }, (e) => { console.warn("[rechte] lecture", e); })
      .finally(() => { if (imFlug === p) imFlug = null; });
    imFlug = p;
    return p;
  };
  const neu = (konto = null) => {
    if (imFlug) return imFlug;
    if (konto && gelesenFuer === konto) return Promise.resolve();
    return lesen(konto);
  };
  const geaendert = () => (imFlug || Promise.resolve()).then(() => lesen(gelesenFuer));
  try {
    supabase.auth.onAuthStateChange((evt, s) => { if (s) neu(s.user && s.user.id); else { gelesenFuer = null; setRechteZeilen([]); } });
    KANAL = supabase.channel("rechte_rt")
      .on("postgres_changes", { event: "*", schema: "public", table: "role_permissions" }, geaendert)
      .subscribe();
  } catch (e) { console.warn("[rechte] temps réel", e); }
  Promise.resolve(supabase.auth.getSession?.()).then((r) => { if (r?.data?.session) neu(r.data.session.user && r.data.session.user.id); }).catch(() => {});   // 27.10.2026 : pas de lecture anon avant login (401 role_permissions)
}

/** Change des droits côté serveur, en une transaction. `aenderungen` =
 *  [{ drole, recht, an }]. Le serveur refuse (42501/P0001) avec un motif
 *  allemand : Administrator, dernière rôle, auto-verrouillage. */
export async function rechteSetzen(supabase, aenderungen) {
  const liste = (aenderungen || []).map((a) => ({
    rolle: DROLE_ZU_ROLLE[a.drole] || a.drole, recht: a.recht, an: !!a.an }));
  const { error } = await supabase.rpc("rechte_setzen", { p_aenderungen: liste });
  if (error) throw new Error(error.message || "Rechte nicht gespeichert");
  await rechteLaden(supabase);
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
