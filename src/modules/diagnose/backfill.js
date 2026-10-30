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

// ============================================================
//  30.10.2026 · K3-DIAG-BACKFILL (Koordinator #20 6516519512 ; PRÜFER-24
//  #43 6510523788 Hinweis 1 + 4) — PHASE 1 PART SEULEMENT SOUS planung = kv LUE.
//
//  Depuis backfill v13, le serveur refuse la phase 1 sous `tables` (409) :
//  le bouton s'arrêtait là, et l'écran posait quand même « ✓ » devant les
//  compteurs. Pire, entre la migration 20261031099400 et v13, une v12 encore
//  en place JOUERAIT la phase 1 sous `tables` (Altformat effacé par REST,
//  Zuweisungen remplacées). Le client lit donc `read_from.planung` AVANT tout
//  appel : la phase 1 n'est envoyée que si la valeur lue vaut "kv". Sinon,
//  aucun appel (« gesperrt »), sauf derrière le Schalter : alors les phases
//  2–6 seules, et le statut dit « teilweise », jamais « fertig ». Une réponse
//  d'une version < 13 arrête la suite ; un 409 se dit « verweigert ».
//  DEPLOY (Auflage 1, K4-PRÜFER-Z #43 6517112746) : backfill v13 tourne AVANT
//  ou AVEC cette app. Entre la lecture ici et l'appel, seul le 409 de v13
//  ferme la course ; sous v12, rien côté serveur ne la ferme.
//  Le Schalter : AUS sur Prod (et tout hôte inconnu), AN sur *.workers.dev et
//  *staging* (umgebungVonHost) — Auflage 3, la bank ④b le fige.
// ============================================================
export const BACKFILL_MIN_VERSION = 13;

/** Le Schalter, pur : `env` = VITE_DIAG_BACKFILL_TABLES (`an`/`aus`) d'abord ;
 *  sinon AN exactement sur un hôte de staging, AUS partout ailleurs. */
export function diagBackfillTablesEntscheid({ env, umgebung } = {}) {
  const e = String(env || "").trim().toLowerCase();
  if (e === "an") return true;
  if (e === "aus") return false;
  return umgebung === "staging";
}

const httpStatus = (error) => (error && error.context && error.context.status) || (error && error.status) || null;

/**
 *  @param rufen  comme `backfillInPhasen`.
 *  @param lesePlanung `() => Promise<unknown>` : la valeur de
 *                `app_config.read_from.planung`. Sans elle, rien ne part.
 *  @param tablesWeiter le Schalter : sous planung ≠ kv, jouer les phases 2–6.
 *  @returns `{ ok, status, stats, phase, fehler, planung, uebersprungen, meldung }`,
 *           `status` ∈ fertig | teilweise | gesperrt | verweigert | fehler.
 */
export async function backfillInPhasenGeschuetzt(rufen, { lesePlanung = null, tablesWeiter = false, fehlerText = null, onPhase = null, minVersion = BACKFILL_MIN_VERSION } = {}) {
  const alle = BACKFILL_PHASEN;
  const gesperrt = (planung, meldung) => ({ ok: false, status: "gesperrt", stats: null, phase: null, fehler: null, planung, uebersprungen: [...alle], meldung });
  let planung;
  try {
    if (typeof lesePlanung !== "function") throw new Error("keine Lesung vorgesehen");
    planung = await lesePlanung();
  } catch (e) {
    return gesperrt(undefined, `Lesequelle (read_from.planung) nicht lesbar: ${(e && e.message) || e}. Der Backfill startet nicht. Nichts wurde aufgerufen.`);
  }
  const lesbar = typeof planung === "string" && planung !== "";
  const kv = planung === "kv";
  if (!kv && !(tablesWeiter && lesbar)) {
    return gesperrt(planung, `Phase 1 gesperrt: Lesequelle planung = ${JSON.stringify(planung === undefined ? null : planung)} — die Tabellen sind die Quelle, der KV-Stand darf sie nicht überschreiben. `
      + "Nichts wurde aufgerufen. Phase 1 läuft nur unter planung = \"kv\"" + (lesbar ? "; die Phasen 2–6 hier nur mit dem Schalter VITE_DIAG_BACKFILL_TABLES." : "."));
  }
  const phasen = kv ? alle : alle.filter((p) => p !== 1);
  const uebersprungen = kv ? [] : [1];
  let status = null;
  const geprueft = async (phase) => {
    let antwort;
    try { antwort = await rufen(phase); } catch (e) { antwort = { data: null, error: e }; }
    const { data = null, error = null } = antwort || {};
    if (error || (data && data.error)) {
      status = httpStatus(error) === 409 ? "verweigert" : "fehler";
      return antwort;
    }
    const version = data && data.stats ? Number(data.stats.version) : NaN;
    if (!(version >= minVersion)) {
      status = "fehler";
      return { data: { ...(data || {}), error: `Server-Version ${Number.isFinite(version) ? version : "unbekannt"}, erwartet ≥ ${minVersion} — weitere Phasen nicht gestartet.` }, error: null };
    }
    return antwort;
  };
  const r = await backfillInPhasen(geprueft, { phasen, fehlerText, onPhase });
  if (!r.ok) {
    const verb = status === "verweigert" ? "verweigert (Schutz)" : "fehlgeschlagen";
    return { ...r, status: status || "fehler", planung, uebersprungen, meldung: `Phase ${r.phase} ${verb}: ${r.fehler}` };
  }
  if (!kv) {
    return { ...r, ok: false, status: "teilweise", planung, uebersprungen,
      meldung: `Phasen 2–6 abgeschlossen; Phase 1 übersprungen (planung = ${JSON.stringify(planung)}). Der Backfill ist NICHT vollständig.` };
  }
  return { ...r, status: "fertig", planung, uebersprungen, meldung: "Backfill abgeschlossen (Phasen 1–6)." };
}
