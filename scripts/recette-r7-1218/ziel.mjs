// ============================================================
//  18.12.2026 · R7 — la garde de cible et le masquage communs aux recettes R7 (même règle que la recette MA,
//  scripts/recette-1218 : staging seulement, production refusée partout, rien de secret à l'écran).
// ============================================================
export const STAGING_BASE = "https://josan-app-staging.josan-cockpit.workers.dev";
export const STAGING_REF = "sbiwnyrmfroabvnbjslj";
export const PROD_REF = "uvtruhrykxkvjutbzkup";
export const PROD_HOST = "josan-cockpit.de";
export const STAGING_SUPABASE = `https://${STAGING_REF}.supabase.co`;
const LOKAL = new Set(["127.0.0.1", "localhost"]);

const host = (u) => { try { return new URL(String(u)).hostname.toLowerCase(); } catch { return null; } };

/** La garde : { ok, grund }. Staging : la base EST l'adresse de staging, le Supabase EST le ref staging.
 *  À sec : la base est 127.0.0.1 / localhost, et rien de réel n'est visé. La production est refusée partout. */
export function zielPruefen({ base, supabaseUrl = null, trocken = false } = {}) {
  const b = String(base || "");
  const hb = host(b);
  if (!hb) return { ok: false, grund: "base illisible" };
  if (b.includes(PROD_REF) || String(supabaseUrl || "").includes(PROD_REF)) return { ok: false, grund: "PRODUCTION visée (ref prod) — refus" };
  if (hb === PROD_HOST || hb === "www." + PROD_HOST) return { ok: false, grund: "PRODUCTION visée (josan-cockpit.de) — refus" };
  if (trocken) {
    if (!LOKAL.has(hb)) return { ok: false, grund: "à sec : la base doit être 127.0.0.1 ou localhost" };
    return { ok: true, grund: null };
  }
  if (b.replace(/\/+$/, "") !== STAGING_BASE) return { ok: false, grund: `staging seulement : la base doit être ${STAGING_BASE}` };
  if (host(supabaseUrl) !== `${STAGING_REF}.supabase.co`) return { ok: false, grund: "staging seulement : le Supabase doit être le ref staging" };
  return { ok: true, grund: null };
}

/** Un hôte que le navigateur de la recette peut joindre. Tout le reste est coupé (et noté). */
export function hostErlaubt(url, { base, trocken = false } = {}) {
  const h = host(url);
  if (!h) return true;   // data:, blob:, about:
  if (h.includes(PROD_REF) || h === PROD_HOST || h === "www." + PROD_HOST) return false;
  if (trocken) return LOKAL.has(h);
  return h === host(base) || h === `${STAGING_REF}.supabase.co` || h === "fonts.googleapis.com" || h === "fonts.gstatic.com";
}

/** Ce qui sort à l'écran ou dans un fichier : jamais un jeton, une clé, un mot de passe. */
export function maskieren(text, geheim = []) {
  let s = String(text ?? "");
  for (const g of geheim) if (g && String(g).length >= 4) s = s.split(String(g)).join("‹masqué›");
  s = s.replace(/eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g, "‹jwt›");
  s = s.replace(/(sb_(?:secret|publishable)_)[A-Za-z0-9_-]+/g, "$1‹masqué›");
  s = s.replace(/(token_hash=)[^&\s"]+/g, "$1‹masqué›");
  return s;
}

