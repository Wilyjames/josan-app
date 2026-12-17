// ============================================================
//  FIX-VITESSE 1216 (audit 3 A3, point 6 côté client) — UN GESTE DES DOKUMENTE N'ATTEND PLUS LE MÉNAGE DE L'ARCHIVE.
//  Clé client `perf:dokumente_archiv_hinten_1216`. Seul « an » allume ; toute erreur = AUS : le code d'hier.
//
//  LE FAIT (ablage.js, revérifié le 16.12) : l'en-tête de `vorgaengerAuslagern` dit « le retour n'est pas attendu par
//  l'appelant : l'écran ne doit pas clignoter pour un ménage » ; or ses deux appelants (versionAnlegen par le plan et
//  « Neue Version ») font `await vorgaengerAuslagern(…)`, et la valeur rendue n'est pas utilisée. Le geste attendait
//  donc la porte `dokument_version_archivieren` — mesurée en prod (audit 3) à 3,5 s en moyenne, 8 s au pire — quand
//  `dokumente:archiv` est allumée.
//  AN : le ménage part sans être attendu (mêmes appels, mêmes traces au Verlauf, mêmes rattrapages HF13) ; une erreur
//  du ménage ne remonte jamais au geste (elle ne le faisait pas non plus : la porte ne jette pas, versionArchivieren
//  rend { ok:false }). AUS : `await`, comme hier.
//  Fiche : docs/schalter/perf-dokumente-archiv-hinten-1216.md · Banc : src/__tests__/fix-vitesse-1216/archiv-hinten.test.js
// ============================================================

export const ARCHIV_HINTEN_SCHALTER = "perf:dokumente_archiv_hinten_1216";

/** La clé, lue sans jeter (backendFlag chargé paresseusement, comme versionenArchiv.archivAktiv). `schalter` : bancs. */
export async function archivHintenAn({ schalter = null } = {}) {
  if (typeof schalter === "boolean") return schalter;
  try { const { schalterAn } = await import("../../data/backendFlag.js"); return schalterAn(ARCHIV_HINTEN_SCHALTER) === true; } catch { return false; }
}

/** Lance le ménage `f` ; AN : sans l'attendre (rend undefined aussitôt) ; AUS : l'attend et rend sa valeur. */
export async function auslagernHinten(f, opts = {}) {
  if (await archivHintenAn(opts)) { void Promise.resolve().then(f).catch(() => {}); return undefined; }
  return f();
}
