// ============================================================
//  04.11.2026 · L'ARRIVÉE PAR UN LIEN D'E-MAIL (Inhaber : « parfois quand on
//  clique sur réinitialiser le mot de passe … l'endroit où on met le nouveau
//  mot de passe n'y est pas »).
//  Deux causes, deux réponses :
//  ① La marque `type=recovery` / `type=invite` vit dans le hash de l'URL, et
//    la bibliothèque d'auth l'EFFACE en consommant le jeton. Selon l'ordre de
//    chargement, l'écran ne la voyait plus. Elle est donc lue ICI, premier
//    module importé par main.jsx, et retenue pour l'onglet (sessionStorage).
//  ② Le lien est À USAGE UNIQUE. Une messagerie ou un antivirus qui l'ouvre
//    pour le contrôler (Outlook Safe Links, Gmail…), ou un second clic, le
//    consomme : Supabase renvoie `#error_code=otp_expired`. L'écran affichait
//    la connexion sans un mot. L'erreur est retenue et l'écran la DIT.
//  Rien n'est envoyé nulle part ; aucune règle d'accès ne change.
// ============================================================
export const ANKUNFT_SCHLUESSEL = "josan:ankunft";

/** Lit l'arrivée dans un hash et une query : { art, fehler }. Pur. */
export function ankunftLesen(hash = "", search = "") {
  const h = String(hash || "").replace(/^#/, "");
  const q = String(search || "").replace(/^\?/, "");
  const p = new URLSearchParams(h);
  const s = new URLSearchParams(q);
  const typ = p.get("type") || s.get("type") || "";
  const art = typ === "recovery" ? "recovery" : typ === "invite" ? "invite" : null;
  const code = p.get("error_code") || s.get("error_code") || p.get("error") || s.get("error") || null;
  const th = art ? (s.get("token_hash") || p.get("token_hash") || null) : null;
  return th ? { art, fehler: code ? String(code) : null, th: String(th) } : { art, fehler: code ? String(code) : null };
}

function lager() {
  try { return typeof window !== "undefined" ? window.sessionStorage : null; } catch { return null; }
}

/** Ce que l'onglet a retenu (ou ce que l'URL porte encore). */
export function ankunftGemerkt() {
  const jetzt = typeof window !== "undefined" ? ankunftLesen(window.location.hash, window.location.search) : { art: null, fehler: null };
  let alt;
  try { const l = lager(); alt = l ? JSON.parse(l.getItem(ANKUNFT_SCHLUESSEL) || "null") : null; } catch { alt = null; }
  return { art: jetzt.art || (alt && alt.art) || null, fehler: jetzt.fehler || (alt && alt.fehler) || null };
}

// 18.12.2026 · HOTFIX EINLADUNG (Proprietaire : « quand il clique sur le lien, on lui
// dit toujours que le lien est abgelaufen »). L'e-mail part par Microsoft (OF-3) ;
// le scanner de la messagerie ouvre le lien Supabase /verify AVANT la personne et
// consomme le jeton à usage unique. Le lien porte désormais `?token_hash=…&type=…`
// vers l'APP : un GET n'use rien. Le jeton n'est échangé (verifyOtp) qu'au clic
// « Passwort speichern », par la personne. Retenu pour l'onglet comme l'arrivée.
export function ankunftTokenHash() {
  const jetzt = typeof window !== "undefined" ? ankunftLesen(window.location.hash, window.location.search) : {};
  if (jetzt.th) return jetzt.th;
  try { const l = lager(); const alt = l ? JSON.parse(l.getItem(ANKUNFT_SCHLUESSEL) || "null") : null; return (alt && alt.th) || null; } catch { return null; }
}

/** Une fois le mot de passe posé (ou l'erreur dite), l'onglet oublie. */
export function ankunftVergessen() {
  try { const l = lager(); if (l) l.removeItem(ANKUNFT_SCHLUESSEL); } catch { /* stockage refusé */ }
}

// Effet de bord voulu, au chargement : retenir l'arrivée avant que la
// bibliothèque d'auth n'efface le hash.
if (typeof window !== "undefined" && window.location) {
  const a = ankunftLesen(window.location.hash, window.location.search);
  if (a.art || a.fehler) {
    try { const l = lager(); if (l) l.setItem(ANKUNFT_SCHLUESSEL, JSON.stringify(a)); } catch { /* stockage refusé : le hash reste la source */ }
  }
}
