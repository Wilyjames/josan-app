// ============================================================
//  r3638 · K1-BAU-TEMPO (01.11.2026) — DIE RICHTIGSTELLUNGS-MARKE BLÄTTERT
//  DIE FENSTER-TABELLE NICHT MEHR.
//
//  BEFUND (Prod-Messung Deploy 01.11., Bank-Messung K1-BAU-TEMPO) : beim
//  Öffnen des Wochenplans holte `RichtigstellungMarke` (logHolen) mit
//  `verlaufListe()` die GANZE Fenster-Tabelle — 7–8 Seiten verlauf_seite,
//  ~1,8 MB in der Bank mit 3 500 Zeilen.
//
//  WARUM DAS NICHTS ÄNDERN KANN. Die Marke liest aus der Liste nur zweierlei
//  (verlauf.js `richtigstellungenZu`, `richtigstellungsArchivGezielt`) :
//   · Einträge `eintrag_richtiggestellt` und ihr Ziel `e.ref.korrigiert` ;
//   · die Ziel-Einträge selbst, deren `ref` ein OBJEKT mit den Koordinaten
//     (weekTag, bi, tag …) sein muss (`passt(quelle.ref)`).
//  Eine Zeile der TABELLE trägt `ref` als TEXT (`ref_text`, verlauf_seite →
//  `eintragAusZeile`) : `ref.korrigiert` ist dort `undefined`, `passt` ist
//  `false`. Eine Tabellenzeile kann also weder Richtigstellung noch Ziel einer
//  Marke sein — heute. Darum :
//   · 'tables'              : die Liste der Marke ist leer (dasselbe Ergebnis) ;
//   · 'dual' + insert seul  : nur der KV-Teil (`verlaufListeKv`, gemerkt) —
//     `vereinigen` hätte nur Tabellenzeilen dazugelegt ;
//   · sonst ('kv', 'dual')  : `verlaufListe()` wie bisher.
//  SELBSTPRÜFUNG : liefert `eintragAusZeile` eines Tages ein OBJEKT als `ref`
//  (jemand parst ref_text), greift die Abkürzung nicht mehr, und die Marke
//  liest wieder die ganze Liste — nie ein stilles Verschwinden einer Marke.
//  Schalter : `read_from["verlauf_marke"] = "aus"` → immer die volle Lesung.
//  (Befund nebenbei, NICHT geändert, Anzeige gleich : unter verlauf:kv = aus
//  landen neue Richtigstellungen nur noch in der Tabelle, mit ref als Text —
//  ihre Marke erscheint darum heute schon nicht. An den Koordinator gemeldet.)
// ============================================================
import { verlaufListe as verlaufListeVoll, verlaufListeKv } from "./verlauf.js";
import { verlaufModus, verlaufNurEinfuegen, eintragAusZeile } from "./verlaufTabelle.js";
import { readFromKarte } from "../data/backendFlag.js";

/** Trägt eine Tabellenzeile `ref` als Text (oder gar nicht) — nie als Objekt ? */
export function tabellenRefOhneObjekt() {
  try {
    const e = eintragAusZeile({ server_id: 1, id: "probe", ts: "2026-01-01T00:00:00.000Z", domaene: "plan",
      aktion: "eintrag_richtiggestellt", ref: '{"korrigiert":"x","weekTag":"w","bi":0,"tag":0}' });
    return e.ref == null || typeof e.ref !== "object";
  } catch { return false; }
}

function schalterAus() {
  try { return readFromKarte().verlauf_marke === "aus"; } catch { return false; }
}

/** Die Fensterliste, die die Marke braucht — dasselbe Ergebnis wie `verlaufListe()`
 *  für `richtigstellungenZu` / `richtigstellungsArchivGezielt`, ohne die Tabelle zu blättern.
 *  `voll` : die volle Lesung (Standard verlaufListe), für den Rückfall. */
export async function verlaufFuerMarke(voll = verlaufListeVoll) {
  if (schalterAus() || !tabellenRefOhneObjekt()) return voll();
  const modus = verlaufModus();
  if (modus === "tables") return [];
  if (modus === "dual" && verlaufNurEinfuegen()) return verlaufListeKv();
  return voll();
}
