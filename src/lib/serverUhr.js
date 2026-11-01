// ============================================================
//  R3638 · 01.11.2026 — LA BORNE HAUTE DE L'HEURE DU SERVEUR.
//
//  Staging, LN VT2609-B01 (KW43) : un Wochenplan daté « 26.11.2026 06:02 »,
//  25 jours devant l'heure réelle. La porte d'écriture du plan
//  (`planung.js#wocheAblage`) date chaque Schicht changée avec l'horloge de
//  l'APPAREIL ; une horloge en avance y pose une date future, qui refusait
//  ensuite toute signature (fassungStand.js).
//
//  CE QUI EXISTE DÉJÀ DANS LE CLIENT, ET QUI VIENT DU SERVEUR : le jeton de
//  session. Son `exp` est posé et signé par le serveur d'authentification ;
//  tant qu'une écriture passe avec ce jeton, l'heure du serveur est AVANT
//  `exp`. Une heure d'appareil bien au-delà de `exp` est donc fausse, c'est un
//  fait, pas une supposition. Ce fichier ne lit que cette borne.
//
//  CE QU'IL NE PRÉTEND PAS. `exp` n'est pas l'heure du serveur : c'est une
//  borne (jusqu'à la durée de vie du jeton plus tard). Un jeton resté en
//  magasin pendant une absence est AUSSI « dépassé » par une horloge juste :
//  la borne ne s'applique donc qu'au-delà d'une marge (`UHR_MARGE_MS`,
//  réglable), et jamais sans réseau. Sans jeton lisible : `null`, rien n'est
//  borné (le comportement d'avant).
//
//  FEUILLE, sans import : lisible par un banc sans DOM ni Supabase.
// ============================================================

export const UHR_MARGE_MS = 6 * 3600_000;

const SITZUNG = /^sb-.+-auth-token$/;

function b64urlJson(teil) {
  try {
    const b64 = String(teil || "").replace(/-/g, "+").replace(/_/g, "/");
    const roh = typeof atob === "function" ? atob(b64 + "===".slice((b64.length + 3) % 4)) : null;
    return roh ? JSON.parse(roh) : null;
  } catch { return null; }
}

/** `{ iatMs, expMs }` lus dans un jeton JWT, ou `null`. */
export function tokenUhrGrenzen(accessToken) {
  const teile = typeof accessToken === "string" ? accessToken.split(".") : [];
  if (teile.length !== 3) return null;
  const p = b64urlJson(teile[1]);
  const exp = p && Number(p.exp);
  if (!Number.isFinite(exp) || exp <= 0) return null;
  const iat = Number(p.iat);
  return { iatMs: Number.isFinite(iat) && iat > 0 ? iat * 1000 : null, expMs: exp * 1000 };
}

/** Le jeton de la session rangée par `supabase-js` dans `magazin`, ou `null`. */
export function sitzungsToken(magazin) {
  try {
    if (!magazin || typeof magazin.length !== "number") return null;
    for (let i = 0; i < magazin.length; i += 1) {
      const k = magazin.key(i);
      if (!k || !SITZUNG.test(k)) continue;
      const s = JSON.parse(magazin.getItem(k) || "null");
      const t = s && (s.access_token || (s.currentSession && s.currentSession.access_token));
      if (typeof t === "string" && t) return t;
    }
  } catch { /* magasin refusé : on ne sait pas */ }
  return null;
}

/** L'heure de la date à poser : `jetzt`, sauf s'il dépasse `grenzen.expMs` de
 *  plus que `margeMs` — alors `exp` (l'heure du serveur ne peut pas être plus
 *  tard). Rend une heure ISO. Pur. */
export function stempelZeit(jetzt, grenzen, { margeMs = UHR_MARGE_MS } = {}) {
  const j = jetzt instanceof Date ? jetzt.getTime() : typeof jetzt === "number" ? jetzt : Date.parse(jetzt);
  if (!Number.isFinite(j)) return null;
  const exp = grenzen && Number(grenzen.expMs);
  if (Number.isFinite(exp) && j > exp + margeMs) return new Date(exp).toISOString();
  return new Date(j).toISOString();
}

/** La borne lue dans la session de cet appareil, ou `null` (sans réseau, sans
 *  magasin, sans jeton lisible). */
export function uhrGrenzenDerSitzung() {
  try {
    if (typeof navigator !== "undefined" && navigator && navigator.onLine === false) return null;
    const m = typeof localStorage !== "undefined" ? localStorage : null;
    return tokenUhrGrenzen(sitzungsToken(m));
  } catch { return null; }
}
