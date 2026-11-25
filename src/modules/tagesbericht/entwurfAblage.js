// ============================================================
//  TAGESBERICHT · les brouillons locaux de la saisie (lot A4, 25.11.2026, constat N2 de TB.2, DSGVO).
//
//  TagEditor garde, hors ligne, un brouillon par (profil, datum) dans localStorage — commodité locale
//  seulement, jamais une vérité. Sur un poste PARTAGÉ, un brouillon resté en clair est une donnée
//  personnelle qui traîne. Ce module en est la seule porte, et il les purge :
//    ① à la DÉCONNEXION (supabase.auth.onAuthStateChange → SIGNED_OUT) : TOUS les brouillons
//       `tagesbericht:entwurf:*`, et rien d'autre du stockage ;
//    ② au changement de compte, et au montage de l'éditeur : ceux d'un AUTRE profil que le compte
//       connecté — jamais lus, effacés ;
//    ③ après ENTWURF_TAGE (14 jours, décision du propriétaire Q5) : effacés, jamais lus.
//  Chaque accès au stockage passe sous try/catch : navigation privée, stockage plein ou bloqué →
//  aucun brouillon, la saisie continue. Aucune donnée réelle, aucun appel réseau ici : le client
//  Supabase est chargé à la demande, comme modules/dispoteam/komm/markiert.js.
// ============================================================

export const ENTWURF_PRAEFIX = "tagesbericht:entwurf:";
/** Durée de vie d'un brouillon (décision du propriétaire Q5). */
export const ENTWURF_TAGE = 14;
const LEBENSDAUER_MS = ENTWURF_TAGE * 24 * 60 * 60 * 1000;

/** La clé d'un brouillon : `tagesbericht:entwurf:<profil>:<datum>`. */
export const entwurfSchluessel = (profil, datum) => ENTWURF_PRAEFIX + String(profil || "ich") + ":" + String(datum || "");

/** Le profil d'une clé de brouillon (ou null si la clé n'en est pas une). */
const profilVon = (k) => {
  if (typeof k !== "string" || !k.startsWith(ENTWURF_PRAEFIX)) return null;
  const rest = k.slice(ENTWURF_PRAEFIX.length);
  const i = rest.indexOf(":");
  return i > 0 ? rest.slice(0, i) : null;
};

function ablage() {
  try { return typeof window !== "undefined" && window && window.localStorage ? window.localStorage : null; } catch { return null; }
}
function entfernen(a, k) { try { a.removeItem(k); } catch { /* bloqué : rien à faire de plus */ } }
function roh(a, k) { try { const t = a.getItem(k); return t ? JSON.parse(t) : null; } catch { return undefined; } }
const abgelaufen = (r, jetzt) => !r || typeof r !== "object" || typeof r.am !== "number" || !(jetzt - r.am <= LEBENSDAUER_MS);

/** Toutes les clés de brouillon présentes (lues d'abord : on n'efface pas en parcourant). */
function entwurfSchluesselAlle(a) {
  const raus = [];
  try {
    const n = Number(a.length) || 0;
    for (let i = 0; i < n; i++) { const k = a.key(i); if (typeof k === "string" && k.startsWith(ENTWURF_PRAEFIX)) raus.push(k); }
  } catch { /* stockage illisible : rien */ }
  return raus;
}

/** Lire SON brouillon. Plus vieux que 14 jours, illisible : effacé, jamais rendu. */
export function entwurfLesen(k, jetzt = Date.now()) {
  const a = ablage();
  if (!a) return null;
  const r = roh(a, k);
  if (r === null) return null;
  if (r === undefined || abgelaufen(r, jetzt)) { entfernen(a, k); return null; }
  return r;
}

export function entwurfSchreiben(k, wert) {
  const a = ablage();
  if (!a) return;
  try { a.setItem(k, JSON.stringify(wert)); } catch { /* plein, privé : la saisie continue sans brouillon */ }
}

export function entwurfLoeschen(k) { const a = ablage(); if (a) entfernen(a, k); }

/** ② + ③ : efface les brouillons d'un autre profil que `profil` (si donné) et ceux de plus de 14 jours.
 *  @returns {number} le nombre de brouillons effacés */
export function entwuerfeAufraeumen({ profil = null, jetzt = Date.now() } = {}) {
  const a = ablage();
  if (!a) return 0;
  let n = 0;
  for (const k of entwurfSchluesselAlle(a)) {
    const fremd = profil != null && profilVon(k) !== String(profil);
    if (fremd || abgelaufen(roh(a, k), jetzt)) { entfernen(a, k); n += 1; }
  }
  return n;
}

/** ① : efface TOUS les brouillons du Tagesbericht (et rien d'autre). */
export function alleEntwuerfeLoeschen() {
  const a = ablage();
  if (!a) return 0;
  const alle = entwurfSchluesselAlle(a);
  for (const k of alle) entfernen(a, k);
  return alle.length;
}

// La garde de session : une seule inscription par onglet. SIGNED_OUT → tout effacer ; un autre compte
// connecté → effacer ceux des autres profils. Le client se charge à la demande (aucun réseau au banc).
let wache = null;
const klientLaden = () => import("../../supabase.js").then((m) => m.supabase);

/** Branche la purge sur la session (idempotent). `laden` : le chargeur du client (banc). */
export function entwurfWacheStarten(laden = klientLaden) {
  if (wache) return wache;
  wache = Promise.resolve().then(laden).then((supabase) => {
    const auth = supabase && supabase.auth;
    if (!auth || typeof auth.onAuthStateChange !== "function") { wache = null; return false; }
    let konto;
    auth.onAuthStateChange((ereignis, sitzung) => {
      const k = (sitzung && sitzung.user && sitzung.user.id) || null;
      if (ereignis === "SIGNED_OUT" || (konto && !k)) alleEntwuerfeLoeschen();
      else if (k && k !== konto) entwuerfeAufraeumen({ profil: k });
      konto = k;
    });
    return true;
  }, () => { wache = null; return false; });
  return wache;
}

/** Banc seulement : oublier l'inscription. */
export function entwurfWacheVergessen() { wache = null; }
