// ============================================================
//  26.10.2026 · W2 O02 — LA PREMIÈRE LECTURE DE SESSION A SON ÉCHÉANCE.
//
//  AuthGate lançait `getSession().then(...)` sans `catch` ni délai : tant que
//  la bibliothèque ne rendait rien (verrou d'un autre onglet, stockage muet),
//  l'écran tenait « Lädt … » sans fin, AVANT les veilleurs du profil (S57) et
//  de l'Anmeldung (S70). Même remède que ses sœurs : on ne coupe rien (une
//  réponse tardive pose quand même la session), on NOMME le silence et on
//  offre un « Erneut versuchen ». Module sans import, lisible par un banc.
// ============================================================

/** Délai avant de dire « rien n'est venu ». `online === false` est le seul fait. */
export function sitzungWartefrist({ online = true, langMs = 10_000, kurzMs = 3_000 } = {}) {
  return online === false ? kurzMs : langMs;
}

/**
 * Pilote la lecture : `lesen()` lance la lecture (promesse), `still(bool)`
 * pose l'état « silence/erreur ». `lauf()` (re)lance avec une échéance neuve ;
 * `ende()` éteint tout (démontage). Un rejet compte comme un silence nommé.
 */
export function sitzungsLeser({ lesen, still, frist, uhr = globalThis }) {
  let wecker = null;
  let aus = false;
  let generation = 0;
  const lauf = (leise = false) => {   // `leise` (K11 23.12, lib/startWiederholt.js) : l'écran de la panne reste jusqu'à la réponse
    if (aus) return Promise.resolve();
    const meine = ++generation;
    uhr.clearTimeout(wecker);
    if (leise !== true) still(false);
    wecker = uhr.setTimeout(() => { if (!aus && meine === generation) still(true); }, frist());
    return Promise.resolve()
      .then(lesen)
      .then(() => { if (meine === generation) { uhr.clearTimeout(wecker); if (leise === true && !aus) still(false); } },
        () => { if (meine === generation) uhr.clearTimeout(wecker); if (!aus && meine === generation) still(true); });
  };
  return { lauf, ende: () => { aus = true; uhr.clearTimeout(wecker); } };
}
