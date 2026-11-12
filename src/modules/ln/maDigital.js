// ============================================================
//  REV-LN 1111 · P002-4 — « digital erfasst ✓ » du Mitarbeiter.
//
//  DÉCISION n° 5 (ordre de le propriétaire, 11.11) : « digital » est ADMIS. La porte
//  serveur (app_state_ln_ma_inhalt_garde) l'admet dès que les migrations
//  20261111306000 + 20261111306100 sont posées, sauf frein
//  `read_from["ln_ma_digital"] = "aus"`. Avant la pose (porte absente) ou
//  sous le frein, le bouton échouerait à chaque tap : il NE DOIT PAS être offert.
//
//  `lnMaDigitalErlaubt()` est la seule question à poser (Plan.jsx de
//  maDesign2 et l'ancien MaPlan d'App.jsx — décrits au rapport de la revue
//  ln, hors de ce domaine). Elle répond `false` dans tous les cas douteux :
//  porte absente (PGRST202 / 42883 / 404 : migration pas encore posée),
//  hors ligne, erreur, réponse illisible. Une réponse `true` est gardée en
//  mémoire 10 minutes (pas une requête par carte).
// ============================================================
export const LN_MA_DIGITAL_TUER = "ln_ma_digital_an";
const DAUER = 10 * 60 * 1000;
let cache = null; // { wert, bis }

export function lnMaDigitalCacheLeeren() { cache = null; }

export async function lnMaDigitalErlaubt({ sb = null, jetzt = Date.now() } = {}) {
  if (cache && cache.bis > jetzt) return cache.wert;
  let client = sb;
  if (!client) { try { client = (await import("../../supabase.js")).supabase; } catch { return false; } }
  if (!client || typeof client.rpc !== "function") return false;
  let antwort;
  try { antwort = await client.rpc(LN_MA_DIGITAL_TUER); } catch { return false; }
  const { data, error } = antwort || {};
  if (error) return false;
  const wert = data === true;
  cache = { wert, bis: jetzt + DAUER };
  return wert;
}
