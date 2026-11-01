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
//  Marke sein — heute (s. u. : GENAU DAS WAR DER BUG, behoben in der Folge). Darum (bis zur Folge) :
//   · 'tables'              : die Liste der Marke ist leer (dasselbe Ergebnis) ;
//   · 'dual' + insert seul  : nur der KV-Teil (`verlaufListeKv`, gemerkt) —
//     `vereinigen` hätte nur Tabellenzeilen dazugelegt ;
//   · sonst ('kv', 'dual')  : `verlaufListe()` wie bisher.
//  SELBSTPRÜFUNG : liefert `eintragAusZeile` eines Tages ein OBJEKT als `ref`
//  (jemand parst ref_text), greift die Abkürzung nicht mehr, und die Marke
//  liest wieder die ganze Liste — nie ein stilles Verschwinden einer Marke.
//  Schalter : `read_from["verlauf_marke"] = "aus"` → immer die volle Lesung.
// ============================================================
//  r3638 TEMPO Folge (01.11.2026, Koordinator 02:05Z) — DER BUG DAHINTER.
//  Die Abkürzung oben stimmte nur, weil eine Tabellenzeile `ref` als TEXT trug —
//  und genau das war der Fehler in Prod : unter verlauf:kv = aus steht eine NEUE
//  Richtigstellung nur in der Tabelle, und ihre Marke erschien nie. Jetzt trägt
//  die Tabellenzeile `ref` als Objekt (verlaufTabelle.js `refAusText`), und die
//  Marke holt die Tabellenzeilen, die eine Marke tragen können, GEZIELT :
//  `verlauf_richtigstellungen` (Migration 20261101572000) — die Richtig-
//  stellungen und ihre Ziele, jedes Alters, dieselbe Leseregel wie verlauf_seite.
//   · 'tables'             : diese Zeilen ;
//   · 'dual' + insert seul : KV-Teil ∪ diese Zeilen (`vereinigen`, über die id) ;
//   · sonst ('kv', 'dual') : `verlaufListe()` wie bisher ;
//   · Tür fehlt / fällt, Schalter `read_from["verlauf_marke"] = "aus"` : die volle
//     Lesung (die jetzt dank `refAusText` die Marke ebenfalls findet).
// ============================================================
import { verlaufListe as verlaufListeVoll, verlaufListeKv } from "./verlauf.js";
import { verlaufModus, verlaufNurEinfuegen, vereinigen, tabelleRichtigstellungen, tabelleZuRefs, aufTabellenEintrag } from "./verlaufTabelle.js";
import { readFromKarte } from "../data/backendFlag.js";

export { aufTabellenEintrag };

function schalterAus() {
  try { return readFromKarte().verlauf_marke === "aus"; } catch { return false; }
}

/** Die Liste, die die Marke braucht (richtigstellungenZu / richtigstellungsArchivGezielt),
 *  ohne die Fenster-Tabelle zu blättern. `voll` : die volle Lesung, für den Rückfall. */
export async function verlaufFuerMarke(voll = verlaufListeVoll) {
  if (schalterAus()) return voll();
  const modus = verlaufModus();
  const dualEinfuegen = modus === "dual" && verlaufNurEinfuegen();
  if (modus !== "tables" && !dualEinfuegen) return voll();
  try {
    if (modus === "tables") return await tabelleRichtigstellungen();
    // Richtigstellungen aus dem eingefrorenen KV, deren Ziel nur in der Tabelle liegt.
    const kv = await verlaufListeKv();
    const ids = new Set(kv.map((e) => e?.id));
    const ziele = kv.map((e) => e?.aktion === "eintrag_richtiggestellt" ? e?.ref?.korrigiert : null).filter((x) => x && !ids.has(x));
    return vereinigen(kv, await tabelleRichtigstellungen(ziele));
  } catch (e) {
    console.warn("[marke] verlauf_richtigstellungen nicht lesbar — volle Lesung wie bisher", e);
    return voll();
  }
}

// r3638 Folge 2) · DIE LAGE-BILANZ LIEST GEZIELT. `bilanzFuer` (lib/smart/bilanz.js)
//   braucht aus dem Verlauf nur die Gesten zu verschwundenen Entscheidungen :
//   ref === id oder ref.entscheidung === id, id aus den Momentaufnahmen (`vorher`).
//   In 'tables' und 'dual' + insert seul liest die Tür verlauf_zu_refs genau diese
//   Zeilen (statt 7–8 Seiten verlauf_seite) ; im dual dazu der eingefrorene KV.
//   KV-Modus, dual mit kv = an, Schalter read_from.verlauf_marke = "aus",
//   mehr als 2000 Bezüge oder eine fehlende/fallende Tür : volle Lesung wie bisher.
export function bilanzBezuege(wochen) {
  const ids = new Set();
  for (const w of Array.isArray(wochen) ? wochen : []) {
    for (const e of Array.isArray(w && w.vorher) ? w.vorher : []) {
      const id = String(e && e.id != null ? e.id : "").trim();
      if (id) ids.add(id);
    }
  }
  return [...ids].sort();
}
export async function verlaufFuerBilanz(wochen, voll = verlaufListeVoll) {
  if (schalterAus()) return voll();
  const modus = verlaufModus();
  const dualEinfuegen = modus === "dual" && verlaufNurEinfuegen();
  if (modus !== "tables" && !dualEinfuegen) return voll();
  const refs = bilanzBezuege(wochen);
  if (refs.length > 2000) return voll();
  try {
    const tab = refs.length ? await tabelleZuRefs(refs) : [];
    if (modus === "tables") return tab;
    return vereinigen(await verlaufListeKv(), tab);
  } catch (e) { console.warn("[bilanz] verlauf_zu_refs nicht lesbar — volle Lesung wie bisher", e); return voll(); }
}
