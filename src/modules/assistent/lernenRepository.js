// ============================================================
//  SMART JA8 · 12.11.2026 — JOSAN APPREND DES REFUS (PLAN-SMART-1112 §5.c JA8).
//
//  L'avis « War das hilfreich? Ja / Nein » reste posé sur l'appareil comme
//  avant (`lib/assistent/rueckmeldung.js`). Quand l'interrupteur
//  `read_from["josan.lernen"]` est EIN, il part AUSSI sur le compte
//  (`josan_rueckmeldung_setzen`, migration 20261112420500), par profil et par
//  famille de question. Une famille jugée « nein » sur trois questions
//  distinctes descend en fin des exemples ; l'écran dit pourquoi
//  (« Weniger davon, weil du 3× Nein gesagt hast ») et offre « Rückgängig ».
//  Le compte vaut sur tous les appareils de la personne, jamais pour un autre.
//
//  AUS (défaut) : aucun appel, la liste des exemples est rendue TELLE QUELLE
//  (même objet), au bit près comme hier.
// ============================================================
import { readFromKarte } from "../../data/backendFlag.js";
import { fremdesProfil } from "../../lib/refusVorab1218.js";

export const LERNEN_SCHALTER = "josan.lernen";
/** À partir de combien de « nein » une famille descend. */
export const LERNEN_SCHWELLE = 3;

export function lernenAn(karte = null) {
  try { const k = karte || readFromKarte(); return !!k && k[LERNEN_SCHALTER] === "ein"; } catch { return false; }
}

async function echtesRpc(name, args) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}
const txt = (v) => (v == null ? "" : String(v)).trim();
const istStand = (r) => Array.isArray(r) && r.every((x) => x && typeof x === "object");

/** Lit ce que le compte sait. AUS : `undefined` ; illisible : `null`. */
export async function lernenLesen(profil, { rpc = echtesRpc, karte = null, jetzt = Date.now } = {}) {
  if (!lernenAn(karte) || !txt(profil)) return undefined;
  const ruhe = LERNEN_VERWEIGERT.get(txt(profil));
  if (ruhe && jetzt() - ruhe < LERNEN_RUHE_MS) return null;   // HOTFIX 18.11 : refusé → on ne redemande pas à chaque retour sur Heute
  if (fremdesProfil(txt(profil))) return null;   // 23.12.2026 : le compte n'a pas ce profil, le serveur refuserait (403) : même réponse, sans appel
  try { const r = await rpc("josan_rueckmeldung_lesen", { p_profil: txt(profil) }); return istStand(r) ? r : null; }
  catch (e) { if (verweigert(e)) LERNEN_VERWEIGERT.set(txt(profil), jetzt()); return null; }
}

// ============================================================
//  HOTFIX 18.11.2026 (lenteur MA-Ansicht, prod f42b) — un admin qui regarde
//  l'app d'un Mitarbeiter (vue empruntée) n'a pas le profil « mitarbeiter » :
//  la garde serveur (josan_lernen_garde) répond 42501 → HTTP 403, et
//  AssistentFrage redemandait à CHAQUE retour sur Heute. Le refus est
//  maintenant retenu LERNEN_RUHE_MS par profil (même modèle que les loquets
//  KETTEN_WIEDER_MS / LIES_ZEILE_RUHE_MS). Le résultat rendu ne change pas :
//  `null` (« illisible »), comme après le 403. Un autre échec (réseau, 5xx)
//  ne pose aucun loquet.
// ============================================================
export const LERNEN_RUHE_MS = 10 * 60_000;
const LERNEN_VERWEIGERT = new Map();   // profil → instant du refus
const verweigert = (e) => !!e && (e.code === "42501" || e.status === 403 || /\b(42501|403|forbidden|permission denied)\b/i.test(String(e.message || "")));
/** Bancs : oublie les refus retenus. */
export function lernenRuheVergessen() { LERNEN_VERWEIGERT.clear(); }

/** L'avis vient d'être posé sur l'appareil : il part sur le compte. Rend le
 *  stand neuf, `undefined` si AUS, `null` si le serveur a refusé. */
export async function lernenMerken({ profil, familie, frage, urteil }, { rpc = echtesRpc, karte = null } = {}) {
  if (!lernenAn(karte)) return undefined;
  if (!txt(profil) || !txt(frage) || !txt(urteil)) return null;
  try {
    const r = await rpc("josan_rueckmeldung_setzen", { p_profil: txt(profil), p_familie: txt(familie) || null, p_frage: txt(frage), p_urteil: txt(urteil) });
    return istStand(r) ? r : null;
  } catch { return null; }
}

/** « Rückgängig » : les refus de cette famille recomptent de zéro. */
export async function lernenZuruecksetzen({ profil, familie }, { rpc = echtesRpc, karte = null } = {}) {
  if (!lernenAn(karte)) return undefined;
  if (!txt(profil) || !txt(familie)) return null;
  try { const r = await rpc("josan_rueckmeldung_zuruecksetzen", { p_profil: txt(profil), p_familie: txt(familie) }); return istStand(r) ? r : null; } catch { return null; }
}

/** Les familles qui descendent, d'après le stand du compte. */
export function weniger(stand) {
  if (!Array.isArray(stand)) return [];
  return stand.filter((x) => x && Number(x.nein) >= LERNEN_SCHWELLE).map((x) => txt(x.familie)).filter(Boolean);
}

/** L'ordre des exemples. Sans stand (AUS, pas lu) : la liste ELLE-MÊME.
 *  Sinon : les familles refusées passent en fin, dans leur ordre d'origine ;
 *  rien n'est retiré. */
export function beispieleOrdnen(liste, stand) {
  const w = weniger(stand);
  if (!Array.isArray(liste) || !w.length) return liste;
  const unten = new Set(w);
  return [...liste.filter((id) => !unten.has(id)), ...liste.filter((id) => unten.has(id))];
}
