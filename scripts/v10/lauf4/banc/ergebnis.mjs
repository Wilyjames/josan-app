// ============================================================
//  LAUF 4 · LE BANC · ACCEPTÉ OU REFUSÉ, ET POURQUOI (Wortlaut 540).
//
//  Une porte de la maison dit non de plusieurs façons, relevées dans le code
//  le 11.10.2026 ; le banc les lit toutes et rend une seule forme :
//  { ergebnis: "ok" | "refus", motif, wert }.
//    · l'exception (la forme dominante) : la garde de droit
//      (src/lib/torwache.js:80, « Keine Berechtigung… », promesse rejetée
//      par `mitWache` :106, ou levée dans `sSeriell`, src/lib/storage.js:1558),
//      le mois clos (« Monat … ist geschlossen », material/repository.js:167),
//      le motif manquant (« Grund ist Pflicht »), la collision de version
//      (`.kollision = true`, storage.js:685) ;
//    · `{ refus: { code, text } }` (datencenter/registerRepository.js:271,
//      auditMappe.js:80) ;
//    · `{ ok: false, fehler | grund }` (verlauf/repository.js:152,
//      chat/repository.js:122) ;
//    · `{ ok: false, konflikt | datumFehler | doppelt }` (abwesenheit/repository.js:106) ;
//    · `{ verboten: grund }` (chat/repository.js:222), `{ verweigert: true }`
//      (ln/repository.js:104), `{ fehler: "…" }` sans `ok` (chat/repository.js:817).
//  Une non-opération idempotente (`false`, `{ schon: true }`) n'est PAS un
//  refus : la porte a dit « c'est déjà fait », et c'est ce qu'IDEMPOTENCE
//  attend d'elle.
// ============================================================

const text = (x) => (x == null ? "" : typeof x === "string" ? x : x.text || x.message || x.code || JSON.stringify(x));

/** Le motif d'une exception levée par une porte. */
export function motifAusFehler(e) {
  if (!e) return "";
  const m = e.message || String(e);
  return e.kollision ? `Kollision : ${m}` : m;
}

/** Lit la valeur rendue par une porte (ou l'exception levée). */
export function ergebnisLesen(wert, fehler) {
  if (fehler) return { ergebnis: "refus", motif: motifAusFehler(fehler), wert: null, art: fehler.kollision ? "kollision" : "exception" };
  if (wert && typeof wert === "object" && !Array.isArray(wert)) {
    if (wert.refus) return { ergebnis: "refus", motif: text(wert.refus), wert, art: "refus" };
    if (wert.verboten) return { ergebnis: "refus", motif: text(wert.verboten), wert, art: "verboten" };
    if (wert.verweigert === true) return { ergebnis: "refus", motif: text(wert.grund || wert.fehler || "verweigert"), wert, art: "verweigert" };
    if (wert.ok === false) {
      const grund = wert.fehler || wert.grund || wert.error
        || (wert.konflikt && "Konflikt") || (wert.datumFehler && `Datum : ${text(wert.datumFehler)}`)
        || (wert.doppelt && "doppelt") || "ok: false";
      return { ergebnis: "refus", motif: text(grund), wert, art: "ok-false" };
    }
    if (wert.fehler && wert.ok === undefined && !wert.id) return { ergebnis: "refus", motif: text(wert.fehler), wert, art: "fehler" };
  }
  return { ergebnis: "ok", motif: null, wert, art: "ok" };
}

/** Appelle une porte et lit son issue ; ne lève jamais. */
export async function aufrufen(fn, args) {
  const t0 = performance.now();
  try {
    const wert = await fn(...args);
    return { ...ergebnisLesen(wert, null), dauer_ms: Math.round(performance.now() - t0) };
  } catch (e) {
    return { ...ergebnisLesen(null, e), dauer_ms: Math.round(performance.now() - t0) };
  }
}

/** Le motif obtenu dit-il le motif attendu ? Mot à mot, ou par expression « /…/i ». */
export function motifPasst(erwartet, erhalten) {
  if (!erwartet) return true;
  const e = String(erwartet);
  const m = e.match(/^\/(.+)\/([a-z]*)$/);
  if (m) return new RegExp(m[1], m[2]).test(String(erhalten || ""));
  return String(erhalten || "").toLowerCase().includes(e.toLowerCase());
}

/** Un refus dit-il une collision de version ? (STALE VERSION/CAS) */
export const istKollisionsMotif = (r) => !!r && r.ergebnis === "refus"
  && (r.art === "kollision" || /kollision|veraltet|konflikt|zwischenzeitlich|inzwischen|geändert|neu laden|stale/i.test(r.motif || ""));
