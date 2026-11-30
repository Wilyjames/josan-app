// ============================================================
//  07.11.2026 · LAUF 4 · B.k7 — « TAUSCH AN MICH » (MA v22), LA PORTE CLIENT.
//  Le serveur (20261108200000_ma_tausch_an_kollegen.sql) porte tout : la
//  garde du titulaire, le collègue éligible, le double Tausch, le quota,
//  l'état. Ce fichier ne fait que nommer les états et appeler les RPC —
//  aucune règle recopiée. SANS UI (l'écran est chez B.k4). Le Plan n'est
//  jamais écrit ici ni par le serveur : la Disposition garde le dernier mot.
//  Jamais en démo : sans session Supabase, l'appel échoue avec un message.
// ============================================================

/** Le 8e type d'Anforderung (décision A, hbq8). */
export const TAUSCH_TYP = "tausch";

/** Les états du serveur. `offen` = encore en cours (vorgeschlagen, angenommen). */
export const TAUSCH_STATUS = Object.freeze({
  vorgeschlagen:  Object.freeze({ offen: true,  ma: "Wartet auf Antwort des Kollegen" }),
  angenommen:     Object.freeze({ offen: true,  ma: "Angenommen · wartet auf die Disposition" }),
  abgelehnt:      Object.freeze({ offen: false, ma: "Vom Kollegen abgelehnt" }),
  zurueckgezogen: Object.freeze({ offen: false, ma: "Zurückgezogen" }),
  // Le serveur n'écrit PAS le Plan : la Disposition reporte l'échange à la main (UI Dispo en pause).
  genehmigt:      Object.freeze({ offen: false, ma: "Genehmigt – wird im Plan übernommen", planVonHand: true }),
  verworfen:      Object.freeze({ offen: false, ma: "Von der Disposition abgelehnt" }),
  hinfaellig:     Object.freeze({ offen: false, ma: "Hinfällig · die Schicht hat sich geändert" }),
});

/** Les refus du serveur (SQLSTATE → texte pour l'écran). */
export const TAUSCH_FEHLER = Object.freeze({
  "42501": "Nicht erlaubt",
  "23505": "Für diese Schicht läuft schon ein Tausch",
  "54000": "Zu viele offene Tausch-Vorschläge",
  "55000": "Dieser Tausch ist nicht mehr offen",
  "22023": "Eingabe ungültig",
});

/** Une nouvelle id de Tausch (idempotence : le même clic = la même id). */
export function neueTauschId(jetzt = Date.now(), zufall = Math.random) {
  return "tausch-" + jetzt.toString(36) + "-" + Math.floor(zufall() * 36 ** 6).toString(36).padStart(6, "0");
}

/** La clé de la Schicht « woche_bi_d_pi » → { woche, bi, d, pi }, ou null. */
export function tauschSchicht(schluessel) {
  const teile = String(schluessel || "").split("_");
  if (teile.length < 4) return null;
  const [bi, d, pi] = teile.slice(-3).map((x) => (/^\d+$/.test(x) ? Number(x) : NaN));
  const woche = teile.slice(0, -3).join("_");
  if (!woche || [bi, d, pi].some(Number.isNaN)) return null;
  return { woche, bi, d, pi };
}

/** « Für dich » : les Tausch qui attendent MA réponse (lecture team_tausch_lesen). */
export function tauschFuerDich(lesung) {
  const e = Array.isArray(lesung && lesung.eintraege) ? lesung.eintraege : [];
  return e.filter((x) => x && x.fuer_dich === true);
}

/** Dispo : les Tausch acceptés par le collègue, qui attendent la validation. */
export function tauschZuEntscheiden(lesung) {
  const e = Array.isArray(lesung && lesung.eintraege) ? lesung.eintraege : [];
  return e.filter((x) => x && x.status === "angenommen");
}

async function rpc(name, args) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) {
    const f = new Error(TAUSCH_FEHLER[error.code] || error.message || "Nicht gespeichert");
    f.code = error.code || null;
    throw f;
  }
  return data;
}

export const tauschRepository = Object.freeze({
  /** MA (titulaire) : proposer SA Schicht à UN collègue (`anMa` = id de fiche). */
  vorschlagen: ({ id, schicht, anMa, grund = null }) => {
    const s = typeof schicht === "string" ? tauschSchicht(schicht) : schicht;
    if (!s) return Promise.reject(Object.assign(new Error(TAUSCH_FEHLER["22023"]), { code: "22023" }));
    return rpc("team_tausch_vorschlagen", { p_id: id, p_woche: s.woche, p_bi: s.bi, p_d: s.d, p_pi: s.pi, p_an_ma: anMa, p_grund: grund });
  },
  /** MA (le collègue nommé) : accepter (`ja` = true) ou refuser. */
  antworten: (id, ja, grund = null) => rpc("team_tausch_antworten", { p_id: id, p_ja: ja === true, p_grund: grund }),
  /** MA (le proposant) : retirer, tant que la Dispo n'a pas décidé. */
  zurueckziehen: (id) => rpc("team_tausch_zurueckziehen", { p_id: id }),
  /** Dispo (sonder.antrag_tausch) : valider ou rejeter un Tausch accepté. SANS ÉCRAN (Dispo en pause). */
  entscheiden: (id, genehmigt, grund = null) => rpc("team_tausch_entscheiden", { p_id: id, p_genehmigt: genehmigt === true, p_grund: grund }),
  /** MA : ses Tausch (von / an, `fuer_dich`) ; Dispo : tous. → { sicht, eintraege }
   *  VAGUE 3 · F3 (C22, 30.11) : la voie est ARCHIVÉE (20261130230300 : RPC client révoquées, Tausch ouverts
   *  → « archiviert » ; prod : 0 ligne). La lecture ne part plus : elle rendait toujours une liste vide, et
   *  après la révocation elle rendrait 42501 (« Tausch nicht verfügbar » sous team:tausch_403_text_1121).
   *  Même forme qu'avant ; « Tausch an mich » vit dans les Anträge (tauschAntragRoute.js). */
  lesen: () => Promise.resolve(tauschArchiviertLesung()),
});

/** C22 : la lecture d'une voie archivée — vide (un objet neuf à chaque appel). */
export function tauschArchiviertLesung() { return { sicht: null, eintraege: [], archiviert: true }; }
