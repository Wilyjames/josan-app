// ============================================================
//  REV-LN 1111 · D1 — TRANCHÉ selon la recommandation (délégation de le propriétaire
//  du 10.11) : une phase posée sur un DOSSIER vaut pour TOUS ses jours dus.
//
//  Mesuré : « Archivieren » sur un dossier de cinq jours n'écrivait que le
//  premier jour pflichtig ; le toast disait « Phase gesetzt », le dossier
//  (qui agrège ses jours) restait « akzeptiert ». Désormais la phase part sur
//  chaque jour pflichtig (le premier d'abord : s'il est refusé, RIEN n'est
//  écrit, comme avant) ; un refus en cours de route dit combien de jours ont
//  été posés. Le retour (« zurücknehmen ») défait les mêmes jours — chaque
//  jour se défait seul, aucune donnée n'est supprimée.
// ============================================================
export function phaseZielTage(dossier, ziel, filter = null) {
  const tage = (dossier && Array.isArray(dossier.tage) ? dossier.tage : []);
  const pflichtig = tage.filter((t) => t && t.pflichtig);
  const basis = pflichtig.length ? pflichtig : (ziel ? [ziel] : []);
  const geordnet = ziel ? [ziel, ...basis.filter((t) => t !== ziel && t.key !== ziel.key)] : basis;
  return typeof filter === "function" ? geordnet.filter(filter) : geordnet;
}

export async function phaseAufAlleTage(dossier, ziel, schreibe, filter = null) {
  const tage = phaseZielTage(dossier, ziel, filter);
  let gesetzt = 0;
  for (const t of tage) {
    try { await schreibe(t); gesetzt += 1; }
    catch (e) {
      if (!gesetzt) throw e;
      throw new Error(`${gesetzt} von ${tage.length} Tagen geändert — ${String((e && e.message) || e)}`, { cause: e });
    }
  }
  return { gesetzt, gesamt: tage.length };
}
