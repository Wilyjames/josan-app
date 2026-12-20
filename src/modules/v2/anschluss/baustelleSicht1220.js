// ============================================================
//  V2 · ANSCHLUSS · baustelleSicht1220.js (compte 3, lot 18, 20.12.2026) — §16.5 « droits par chantier ».
//  Clé concept:v2_sicht_baustelle_1220 (AUS par défaut ; AUS = le lecteur d'hier, MÊME objet, aucune lecture, aucun calcul).
//  Décision du Chef (20.12, 21:22Z, §10.2 / §16.5) : un salarié qui travaille sur un chantier que l'utilisateur n'a pas le
//  droit de voir apparaît SEULEMENT comme « nicht verfügbar » — sans nom de chantier, sans personne, sans motif, sans horaire.
//  Ce fichier ne fait que LIRE le droit et le poser sur le lecteur V2 (sicht.js#aktuellerLeser, porte baustellenPorteSetzen) :
//  `L.baustellen` = Map (nom du chantier en minuscules → true) des chantiers VISIBLES. Le filtre est dans sicht.js.
//  Source : public.v2_sichtbare_baustellen_1220() — BESOIN COORD2 (docs/plan-1217/compte3/besoins/concept-v2-sicht-baustelle-1220.sql,
//  RIEN dans supabase/). Lue par kern/appTor (aucun import de supabase, aucune paie), une fois par compte, relue toutes les 10 min.
//   · fonction absente (migration pas posée) → la règle d'hier (aucune restriction) : le code marche sans la migration ;
//   · `eingeschraenkt: false` → aucune restriction ; `eingeschraenkt: true` → seuls les chantiers listés ;
//   · toute autre erreur, ou pas encore lu → FERMÉ (Map vide : tout chantier nommé est caché), jamais deviné ouvert.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { verlaufAkteur } from "../../../lib/akteurKarte.js";
import { appSupabase } from "../kern/appTor.js"; import { baustellenPorteSetzen } from "./sicht.js";

export const V2_SICHT_BAUSTELLE = "concept:v2_sicht_baustelle_1220";
export const BAUSTELLE_RPC = "v2_sichtbare_baustellen_1220";
export const NEU_LESEN_MS = 10 * 60 * 1000;
export const v2SichtBaustelleAn = () => { try { return schalterAn(V2_SICHT_BAUSTELLE) === true; } catch { return false; } };

const OFFEN = Object.freeze({ offen: true });
const FEHLT = new Set(["42883", "PGRST202"]);   // fonction inconnue : la migration n'est pas posée

/** Les chantiers visibles → l'index (Map, nom en minuscules → true). */
export function baustellenIndex(liste) {
  const m = new Map();
  for (const b of Array.isArray(liste) ? liste : []) { const k = (b == null ? "" : String(b)).trim().toLowerCase(); if (k) m.set(k, true); }
  return m;
}

/** La réponse du serveur → OFFEN (aucune restriction) ou une Map (restriction ; vide = fermé). */
export function antwortLesen(r) {
  if (!r || r.error) return r && r.error && FEHLT.has(String(r.error.code || "")) ? OFFEN : new Map();
  const d = r.data;
  if (d && typeof d === "object" && d.eingeschraenkt === false) return OFFEN;
  if (d && typeof d === "object" && d.eingeschraenkt === true) return baustellenIndex(d.baustellen);
  return new Map();
}

let ZUSTAND = null; let FUER = null; let GELESEN_UM = 0; let LAEUFT = null; let VERSION = 0;
const wer = () => { const a = verlaufAkteur() || {}; return `${a.name || ""}|${a.drole || ""}`; };

/** Lit le droit du compte courant. Sans client déposé : rien (relu au prochain appel). */
export async function baustellenLesen1220(client = appSupabase(), jetztMs = Date.now()) {
  if (!client || typeof client.rpc !== "function") return ZUSTAND;
  const k = wer();
  let z;
  try { z = antwortLesen(await client.rpc(BAUSTELLE_RPC)); } catch { z = new Map(); }
  ZUSTAND = z; FUER = k; GELESEN_UM = jetztMs; VERSION += 1;
  return ZUSTAND;
}

function frisch(jetztMs) {
  const k = wer();
  if (FUER !== k && ZUSTAND !== null) { ZUSTAND = null; VERSION += 1; }   // autre compte : rien de l'ancien
  if ((FUER !== k || jetztMs - GELESEN_UM >= NEU_LESEN_MS) && !LAEUFT) {
    LAEUFT = baustellenLesen1220(appSupabase(), jetztMs).catch(() => ZUSTAND).finally(() => { LAEUFT = null; });
  }
  return FUER === k ? ZUSTAND : null;
}

/** Clé de mémo du lecteur : 0 si AUS (aucune lecture) ; sinon la version du droit lu. */
export function baustellenStand1220(jetztMs = Date.now()) {
  if (!v2SichtBaustelleAn()) return 0;
  frisch(jetztMs);
  return `|b:${VERSION}`;
}

/**
 * Le lecteur avec le droit par chantier. AUS, sans profil, droits non lus, ou aucune restriction → L lui-même.
 * @param zustand  (bancs) OFFEN, une Map, ou null (pas encore lu → fermé)
 */
export function mitBaustellen1220(L, zustand = undefined, jetztMs = Date.now()) {
  if (!v2SichtBaustelleAn() || !L || !L.profil || !L.gelesen) return L;
  const z = zustand === undefined ? frisch(jetztMs) : zustand;
  if (z && z.offen === true) return L;
  return Object.freeze({ ...L, baustellen: z instanceof Map ? z : new Map() });
}

export function _baustellenLeeren1220() { ZUSTAND = null; FUER = null; GELESEN_UM = 0; LAEUFT = null; VERSION = 0; }
export const BAUSTELLE_OFFEN = OFFEN;
baustellenPorteSetzen({ mit: (L) => mitBaustellen1220(L), stand: baustellenStand1220 });
