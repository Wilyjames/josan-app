// ============================================================
//  kontenCache — LA LISTE DES COMPTES GARDÉE 60 s EN MÉMOIRE.
//
//  04.11.2026 · Business-Audit AUD-D01-G1-012 (S3). « Mein Konto » (KontoView)
//  et les Stammdaten relançaient `admin-accounts list` à CHAQUE ouverture :
//  2,0–3,0 s à chaud pour le master. La liste est désormais gardée 60 s,
//  par profil (drole) et par mode (démo / réel) : une réouverture dans la
//  minute la montre sans requête. Toute ÉCRITURE de compte relit la liste
//  (`loadKonten` après le geste) et la remet en cache : on ne montre jamais
//  une liste plus vieille que le dernier geste fait ici.
//
//  Changement de session (connexion, déconnexion, autre utilisateur) : le
//  cache est vidé — une liste lue par un compte ne s'affiche jamais à un
//  autre (`kontenCacheBinden`).
// ============================================================

export const KONTEN_CACHE_MS = 60_000;

let eintraege = new Map();
let gebunden = false;

/** La liste gardée pour `schluessel`, ou `null` si absente ou plus vieille que 60 s. */
export function kontenAusCache(schluessel, jetzt = Date.now()) {
  const e = eintraege.get(String(schluessel));
  if (!e || jetzt - e.am >= KONTEN_CACHE_MS || jetzt < e.am) return null;
  return e.profiles;
}

/** Garde la liste lue du serveur pour `schluessel` ; rend la liste. */
export function kontenMerken(schluessel, profiles, jetzt = Date.now()) {
  if (Array.isArray(profiles)) eintraege.set(String(schluessel), { am: jetzt, profiles });
  return profiles;
}

/** Vide tout (changement de session). */
export function kontenVergessen() {
  eintraege = new Map();
}

/** Vide le cache à chaque changement de session — une seule fois par client. */
export function kontenCacheBinden(client) {
  if (gebunden || !client || !client.auth || typeof client.auth.onAuthStateChange !== "function") return;
  gebunden = true;
  try {
    client.auth.onAuthStateChange((ereignis) => {
      if (ereignis !== "TOKEN_REFRESHED" && ereignis !== "INITIAL_SESSION") kontenVergessen();
    });
  } catch { gebunden = false; }
}
