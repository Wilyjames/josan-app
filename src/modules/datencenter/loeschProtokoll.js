// ============================================================
//  30.10.2026 · K4-FIX-DATENCENTER-LADEN (Audit 22-14) — DAS LÖSCH-PROTOKOLL
//  WIRD NICHT BEI JEDEM ÖFFNEN NEU GELESEN.
//
//  `DatencenterView` las `state:baustelle_delete_audit` bei jedem Öffnen ohne
//  Zwischenspeicher. Hier : eine Lesung je fünf Minuten (oder nach einer
//  eigenen Schreibung, `frisch`), eine Lesung im Flug geteilt. Kein
//  react-query : der Schirm wird in Bänken auch ohne Provider gerendert.
// ============================================================
import { sGet } from "../../lib/storage.js";
import { BAUSTELLE_DELETE_AUDIT_KEY } from "../../lib/baustelleCascade.js";

export const LOESCH_PROTOKOLL_MS = 5 * 60_000;
let gemerkt = null;      // { am, liste }
let imFlug = null;

/** Das zuletzt gelesene Protokoll (oder `null`), ohne zu lesen. */
export const loeschProtokollGemerkt = () => (gemerkt ? gemerkt.liste : null);

/** Liest das Protokoll — aus dem Zwischenspeicher, solange er jünger als 5 min ist. */
export function loeschProtokollLesen(frisch = false, jetzt = Date.now()) {
  if (!frisch && gemerkt && jetzt - gemerkt.am < LOESCH_PROTOKOLL_MS) return Promise.resolve(gemerkt.liste);
  if (imFlug && !frisch) return imFlug;
  const p = sGet(BAUSTELLE_DELETE_AUDIT_KEY, []).then((roh) => {
    const liste = Array.isArray(roh) ? roh : [];
    gemerkt = { am: Date.now(), liste };
    return liste;
  }).finally(() => { if (imFlug === p) imFlug = null; });
  imFlug = p;
  return p;
}

/** Nur für Bänke. */
export function _loeschProtokollVergessen() { gemerkt = null; imFlug = null; }
