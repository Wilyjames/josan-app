// ============================================================
//  01.10.2026 · Wortlaut 310 et Wortlaut 334 (PLAN-42, fiche 25) — LE
//  REMPLISSAGE DES TABLES SE JOUE PHASE PAR PHASE.
//
//  CE QUI ÉTAIT LÀ. L'écran appelait la fonction de bord `backfill` UNE fois,
//  avec `{ phase: "alle" }`. Mesuré dans la séquence finale : le 25.09
//  « Request idle timeout limit (150s) reached », le 26.09
//  « WORKER_RESOURCE_LIMIT ». La fonction sait pourtant jouer six phases
//  séparées ; personne ne les appelait une à une.
//
//  CE QUE CE FICHIER FAIT. Il appelle les phases 1 à 6 l'une après l'autre,
//  cumule leurs compteurs, et s'arrête à la PREMIÈRE qui échoue en disant
//  laquelle. Les compteurs atteints avant l'échec sont rendus : l'écran les
//  affiche, pour qu'on sache jusqu'où le remplissage est allé.
//
//  PUR : l'appel réseau est injecté (`rufen`), ce qui le rend jouable au banc.
// ============================================================
export const BACKFILL_PHASEN = Object.freeze([1, 2, 3, 4, 5, 6]);

/** Deux jeux de compteurs fondus : les nombres s'additionnent, le reste est
 *  remplacé par le plus récent. Une phase ne doit pas effacer le compte d'une
 *  autre qui porte le même nom. */
export function statsVereinen(a, b) {
  const out = { ...(a && typeof a === "object" ? a : null) };
  for (const [k, v] of Object.entries(b && typeof b === "object" ? b : {})) {
    out[k] = typeof v === "number" && typeof out[k] === "number" ? out[k] + v : v;
  }
  return out;
}

/**
 *  @param rufen  `(phase) => Promise<{ data, error }>` : un appel de la
 *                fonction de bord pour UNE phase.
 *  @param fehlerText `(error, data) => Promise<string>|string` : le motif
 *                lisible d'un échec (celui de `edgeFehler`).
 *  @returns `{ ok, stats, phase, fehler }` ; `phase` est la dernière phase
 *           jouée (celle qui a échoué quand `ok` est faux).
 */
export async function backfillInPhasen(rufen, { phasen = BACKFILL_PHASEN, fehlerText = null, onPhase = null } = {}) {
  let stats = null;
  for (const phase of phasen) {
    if (onPhase) onPhase(phase);
    let antwort;
    try { antwort = await rufen(phase); } catch (e) { antwort = { data: null, error: e }; }
    const { data = null, error = null } = antwort || {};
    if (data && data.stats) stats = statsVereinen(stats, data.stats);
    if (error || (data && data.error)) {
      const roh = fehlerText ? await fehlerText(error, data) : String((error && error.message) || (data && data.error) || error);
      return { ok: false, stats, phase, fehler: roh };
    }
  }
  return { ok: true, stats, phase: phasen[phasen.length - 1] || null, fehler: null };
}
