// ============================================================
//  V2 · L6 GEDÄCHTNIS · nachspielen.js (T-D, 16.12.2026) — LE REJEU : CE QUI ÉTAIT CONNU À L'INSTANT DU CHOIX,
//  ET CE QUE LES CORRECTIONS ONT CHANGÉ DEPUIS. Concept §13.1 (passé : les deux lectures), §13.2 (quatre dates d'un fait),
//  §13.5 (prévision juste : cible nommée, résultats non additionnés), §16.8 (correction d'un constat : révision datée,
//  constat connu lors de la décision conservé), recette R24.
//  Sources réelles (lues ailleurs, jamais ici) :
//   · zwilling_kette_woche { montag, glied, stunden, geschrieben_am } — migration 20261213140000:22 (écrite une fois) ;
//   · zwilling_kette_woche_verlauf { montag, glied, vorher, nachher, am, grund } — migration 20261213650100:147.
//  Même idée que q2/wocheNachspielen.js:1 (« ce qui était connu alors, contre ce que l'on sait aujourd'hui ») mais à
//  n'importe quel INSTANT (celui d'une décision), pas seulement à la clôture. Ce module ne lit rien : il reçoit les lignes.
//  PUR.
// ============================================================
const NICHT = "nicht gemessen";
const iso = (v) => { const s = v == null ? "" : String(v).trim(); return s && Number.isFinite(Date.parse(s)) ? new Date(Date.parse(s)).toISOString() : null; };
const zahl = (v) => (v == null || v === "" || !Number.isFinite(Number(v)) ? null : Number(v));

/**
 * Les quatre dates d'un fait (§13.2). Une date absente reste « nicht gemessen », jamais devinée.
 * fakt : { wirkungAm, gemeldetAm, eingegangenAm, geprueftAm }  (alias acceptés : montag → wirkungAm, geschrieben_am → eingegangenAm)
 */
export function vierDaten(fakt = {}) {
  const f = fakt || {};
  const wirkung = iso(f.wirkungAm ?? f.montag), meldung = iso(f.gemeldetAm), eingang = iso(f.eingegangenAm ?? f.geschrieben_am), pruefung = iso(f.geprueftAm);
  const fehlend = [["wirkung", wirkung], ["meldung", meldung], ["eingang", eingang], ["pruefung", pruefung]].filter(([, v]) => !v).map(([k]) => k);
  return {
    wirkung: wirkung || NICHT, meldung: meldung || NICHT, eingang: eingang || NICHT, pruefung: pruefung || NICHT, fehlend,
    // une déclaration reçue avant son effet n'est pas une erreur (une absence annoncée) ; une réception avant la déclaration l'est
    widerspruch: !!(meldung && eingang && eingang < meldung),
  };
}

/**
 * La valeur d'une ligne telle qu'elle était CONNUE à l'instant `t`.
 * zeile : { stunden (valeur d'aujourd'hui), geschrieben_am } ; korrekturen : [{ am, vorher, nachher, grund }] pour CETTE ligne.
 * → { bekannt, damals: number|null|"nicht gemessen", heute, spaeter: [{ am, vorher, nachher, grund }], geaendert }
 *   bekannt false : la ligne n'existait pas encore à `t` (le responsable ne pouvait pas la connaître).
 */
export function wertZumZeitpunkt(zeile = {}, korrekturen = [], t) {
  const tt = iso(t);
  const geschrieben = iso(zeile && zeile.geschrieben_am);
  const heute = zahl(zeile && zeile.stunden);
  const ks = (Array.isArray(korrekturen) ? korrekturen : []).map((k) => ({ am: iso(k.am), vorher: zahl(k.vorher), nachher: zahl(k.nachher), grund: k.grund == null ? null : String(k.grund) }))
    .filter((k) => k.am).sort((a, b) => (a.am < b.am ? -1 : 1));
  if (!tt) return { bekannt: false, damals: NICHT, heute: heute ?? NICHT, spaeter: ks, geaendert: false, grund: "zeitpunkt_unlesbar" };
  if (!geschrieben || geschrieben > tt) return { bekannt: false, damals: NICHT, heute: heute ?? NICHT, spaeter: ks.filter((k) => !geschrieben || k.am > tt), geaendert: false };
  const spaeter = ks.filter((k) => k.am > tt);
  const damalsWert = spaeter.length ? spaeter[0].vorher : heute;   // la 1re correction postérieure porte la valeur d'alors
  const damals = damalsWert ?? NICHT, h = heute ?? NICHT;
  return { bekannt: true, damals, heute: h, spaeter, geaendert: damals !== h };
}

/**
 * La semaine d'une décision rejouée : chaque maillon tel que connu à `t`, et tel qu'aujourd'hui, côte à côte.
 * zeilen : lignes zwilling_kette_woche d'UNE semaine ; verlauf : lignes zwilling_kette_woche_verlauf de cette semaine.
 * → { montag, zeitpunkt, glieder: [{ glied, …wertZumZeitpunkt }], korrigiert: [glied], text }
 */
export function wocheZumZeitpunkt(zeilen = [], verlauf = [], t) {
  const z = (Array.isArray(zeilen) ? zeilen : []).filter((x) => x && Number.isInteger(Number(x.glied)));
  const montag = z.length ? String(z[0].montag).slice(0, 10) : null;
  const glieder = z.map((x) => ({ glied: Number(x.glied), ...wertZumZeitpunkt(x, (Array.isArray(verlauf) ? verlauf : []).filter((k) => Number(k.glied) === Number(x.glied) && String(k.montag).slice(0, 10) === String(x.montag).slice(0, 10)), t) }))
    .sort((a, b) => a.glied - b.glied);
  const korrigiert = glieder.filter((g) => g.geaendert).map((g) => g.glied);
  const unbekannt = glieder.filter((g) => !g.bekannt).map((g) => g.glied);
  const teile = [];
  teile.push(korrigiert.length ? `${korrigiert.length} ${korrigiert.length === 1 ? "Glied" : "Glieder"} später korrigiert` : "seither nicht korrigiert");
  if (unbekannt.length) teile.push(`${unbekannt.length} damals noch nicht erfasst`);
  return { montag, zeitpunkt: iso(t), glieder, korrigiert, text: `Stand zur Entscheidung · ${teile.join(" · ")}` };
}

/**
 * §13.5 · une prévision contre ses cibles nommées. Les écarts sont rendus séparément, jamais additionnés.
 * prognose : { minuten, ausgegebenAm } ; ziele : [{ ziel: "plan"|"ausfuehrung"|"ln", minuten|null, reifAm }]
 */
export function prognoseVergleichen(prognose = {}, ziele = [], jetzt = null) {
  const p = zahl(prognose && prognose.minuten);
  const j = iso(jetzt);
  const out = (Array.isArray(ziele) ? ziele : []).map((z) => {
    const m = zahl(z.minuten), reif = iso(z.reifAm);
    if (p == null) return { ziel: z.ziel, abweichung: NICHT, grund: "keine_prognose" };
    if (reif && j && j < reif) return { ziel: z.ziel, abweichung: NICHT, grund: "noch_nicht_reif", reifAm: reif };
    if (m == null) return { ziel: z.ziel, abweichung: NICHT, grund: "ziel_nicht_gemessen" };
    return { ziel: z.ziel, wert: m, abweichung: m - p };
  });
  return { prognose: p ?? NICHT, vergleiche: out, summiert: false };
}
