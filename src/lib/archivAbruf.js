// ============================================================
//  R3.5.5 · EXT-27 · P17 (28.10.2026, Koordinator #20 6479380000) — DIE
//  ARCHIVE (Wochen außerhalb des Startfensters, `wochenFenster`) AUF ABRUF.
//  Hinter dem Schalter `app_config.read_from.archive_auf_abruf` (planung.js,
//  `archiveAufAbruf`), standardmäßig AUS :
//   · AUS (Standard, fehlend, nicht gelesen) : das Nachladen beginnt sofort
//     nach dem Boot, wie bisher ;
//   · AN : es beginnt beim ersten Abruf (`archivAbrufen` : Wochen-Navigation
//     am Rand, Knopf « Archiv ») und spätestens nach `ARCHIV_SPAETESTENS_MS`
//     — der Katalog wird also immer vollständig, nur nicht im Boot.
//  Einmal : ein zweiter Abruf startet nichts neu.
//  Bank : src/__tests__/r355-archiv-auf-abruf.test.js
// ============================================================
import { archiveAufAbruf } from "../data/repositories/planung.js";

export const ARCHIV_SPAETESTENS_MS = 20000;
let wartend = null;
let uhr = null;

/** Das Nachladen `start` einplanen (Schalter AUS : sofort). */
export function archivPlanen(start, { an = archiveAufAbruf, frist = ARCHIV_SPAETESTENS_MS } = {}) {
  if (typeof start !== "function") return;
  let schalter = false;
  try { schalter = !!an(); } catch { schalter = false; }
  if (!schalter) { start(); return; }
  wartend = start;
  if (uhr) clearTimeout(uhr);
  uhr = setTimeout(archivAbrufen, frist);
}

/** Der Abruf : startet das eingeplante Nachladen, einmal. */
export function archivAbrufen() {
  const s = wartend; wartend = null;
  if (uhr) { clearTimeout(uhr); uhr = null; }
  if (s) s();
}

/** Für die Bänke. */
export function _archivVergessen() { wartend = null; if (uhr) clearTimeout(uhr); uhr = null; }
