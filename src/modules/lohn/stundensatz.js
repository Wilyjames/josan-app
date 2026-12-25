// ============================================================
//  30.10.2026 · INHABER-AUFTRAG (K1-LOHN-STUNDENLOHN, Ziel r363.4) —
//  „STUNDENLÖHNE“ ÜBERSCHREIBT DIE ALTE MATRIX, UND DIE MATRIX LIEST ES.
//
//  Wortlaut, mit Foto aus Prod (Lohn › Konditionen, « €/h Stundensätze »):
//  « cet écran doit lire des stundenlohn mais ça ne fonctionne pas.. ça ne
//  s'update pas.. c'est l'autre tableau qui prime.. ce qui se fait sur
//  stundenlohn doit überschreiben et ce tableau doit pouvoir bien le lire »
//
//  BEFUND (gemessen an der Quelle, 30.10.) :
//   · „Stundenlöhne“ hat zwei Schreiber : die Tabelle (undatiert, `sd.loehne`,
//     KV `state:lohnsaetze` / Tabelle `lohnsaetze`) und „Konditionen mit
//     Gültig-ab“ (datierte Versionen, `state:lohnkonditionen`, Query
//     `LOHN_KONDITIONEN_QK`). Die alte Matrix ist der undatierte Grundbestand.
//   · Die Lohnrechnung liest seit E2b am Tag der Zeile über
//     `sdZumTag` → `sdAm` → `loehneAm` : die am Tag gültige Version
//     überschreibt den Grundbestand JE ZELLE (Grundlohn → Spalte Std. und
//     alle geerbten Funktionen ; fester Satz → seine Funktion). Lohn-Monat,
//     Nachweis/PDF, DATEV und der AZK-Grundlohn (`grundlohnAm`) lesen so.
//   · Die Matrix in Konditionen las `sd.loehne` ROH : keine Version, kein
//     geerbter Satz (→ „·“), kein Abo auf `LOHN_KONDITIONEN_QK` → nach dem
//     Speichern blieb sie stehen. DORT „primait l'autre tableau“.
//
//  EINE LESEFUNKTION, KEIN ZWEITER WEG. `stundensatzAm` ist `satzAm` (dieselbe
//  Komposition `satzHerkunft`, derselbe Tagesbarème `sdAm`/`loehneAm` wie die
//  Lohnrechnung) plus die Frage „woher, und was sagte die alte Matrix“. Wer
//  den Grundlohn braucht (AZK), fragt `stundensatzAm(sd, maId, "std", tag)`.
//
//  NICHTS WIRD GESCHRIEBEN, KEIN SATZ UMGERECHNET. Die Abweichungsliste ist
//  nur lesend ; die Lohnrechnung bleibt Cent für Cent, wie sie war.
// ============================================================
import { anzeigeTag } from "../../lib/dates.js"; import { satzHerkunft } from "../../lib/lohn.js";
import { satzAm, sdAm, konditionTag, konditionenNorm, konditionenAngewandt } from "./konditionen.js";

const liste = (k) => (k === undefined ? konditionenAngewandt() : k);

const grundRoh = (sd, maId) => {
  const l = sd && sd.loehne && sd.loehne[maId];
  return l && l.std != null && l.std !== "" ? Number(l.std) : null;
};

function grundVersion(k, maId, tag) {
  let beste = null;
  for (const v of konditionenNorm(k)) {
    if (v.art !== "grundlohn" || v.mitarbeiterId !== maId || v.gueltigAb > tag) continue;
    if (!beste || v.gueltigAb > beste.gueltigAb) beste = v;
  }
  return beste;
}

/** DER STUNDENSATZ eines Mitarbeiters für eine Funktion an einem Tag — derselbe,
 *  den die Lohnrechnung an diesem Tag nimmt. `funktion` leer oder "std" → der
 *  Grundlohn (Spalte „Std.“).
 *  Rend `{ satz, art, geerbt, quelle, gueltigAb, alt, altArt, ueberschreibt, tag }` :
 *   · `satz`   — der Betrag (null = kein Satz) ;
 *   · `art`    — "fest" | "zusammengesetzt" | "kein_satz" (satzHerkunft) ;
 *   · `geerbt` — aus dem Std.-Satz (+ Zusatz) zusammengesetzt ;
 *   · `quelle` — "stundenlohn" (eine datierte Version aus „Stundenlöhne“ gilt) |
 *                "matrix" (Rückfall : der undatierte Grundbestand) | "kein_satz" ;
 *   · `alt`, `altArt` — was die alte Matrix allein sagt ;
 *   · `ueberschreibt` — „Stundenlöhne“ ersetzt hier einen EIGENEN Wert der alten
 *     Matrix (Std. oder fester Funktionssatz) durch einen anderen.
 *  `konditionen` : die Liste ; weggelassen → die dem Lohnmotor angewandte. */
export function stundensatzAm(sd, maId, funktion, datum, konditionen) {
  const k = liste(konditionen) || [];
  const tag = konditionTag(datum);
  if (!funktion || funktion === "std") {
    const tagSd = sdAm(sd, k, tag);
    const satz = grundRoh(tagSd, maId);
    const alt = grundRoh(sd, maId);
    const version = grundVersion(k, maId, tag);
    return { satz, art: satz == null ? "kein_satz" : "fest", geerbt: false,
      quelle: version ? "stundenlohn" : (satz == null ? "kein_satz" : "matrix"),
      gueltigAb: version ? version.gueltigAb : "", alt, altArt: alt == null ? "kein_satz" : "fest",
      ueberschreibt: !!version && alt != null && alt !== satz, tag };
  }
  const altH = satzHerkunft(sd || {}, maId, funktion);
  const s = satzAm(sd, k, maId, funktion, tag);
  const quelle = s.quelle === "kondition" ? "stundenlohn" : s.quelle === "stammdaten" ? "matrix" : "kein_satz";
  const alt = altH.art === "kein_satz" ? null : altH.satz;
  return { satz: s.satz, art: s.art, geerbt: s.art === "zusammengesetzt", quelle,
    gueltigAb: s.gueltigAb || "", alt, altArt: altH.art,
    ueberschreibt: quelle === "stundenlohn" && altH.art === "fest" && alt !== s.satz, tag };
}

const zahl = (v) => String(Math.round(Number(v) * 100) / 100).replace(".", ",");

/** DIE ZELLE der Matrix : Text, Klasse, Titel — eine Autorität für jede
 *  Anzeige der Matrix. Geerbt → grau „15 (Std.)“ ; echte 0 → „0 €“, markiert ;
 *  kein Satz → „·“ (auf dem Telefon ausgeblendet, `satz-leer`). */
export function matrixZelle(sd, maId, funktion, datum, konditionen) {
  const s = stundensatzAm(sd, maId, funktion, datum, konditionen);
  if (s.satz == null) return { ...s, text: "·", klasse: "satz-leer", titel: "kein Stundensatz" };
  const herkunft = s.quelle === "stundenlohn" ? `Stundenlöhne, gültig ab ${anzeigeTag(s.gueltigAb)}` : "alte Matrix (kein datierter Stundenlohn)";
  const altText = s.ueberschreibt ? ` · alte Matrix: ${zahl(s.alt)}` : "";
  if (Number(s.satz) === 0) return { ...s, text: "0 €", klasse: "satz-null", titel: `0 €/h — ${herkunft}${altText}` };
  if (s.geerbt) return { ...s, text: `${zahl(s.satz)} (Std.)`, klasse: "satz-geerbt", titel: `Std.-Satz + Zusatz — ${herkunft}${altText}` };
  return { ...s, text: zahl(s.satz), klasse: s.quelle === "stundenlohn" ? "satz-stundenlohn" : "", titel: `${herkunft}${altText}` };
}

/** DIE ABWEICHUNGEN alte Matrix ↔ „Stundenlöhne“ an `datum`, nur lesend.
 *  `art` : "ueberschrieben" — „Stundenlöhne“ ersetzt einen eigenen Wert der alten
 *  Matrix (alt → neu) ; "bleibt" — der Mitarbeiter hat einen datierten Grundlohn,
 *  aber die alte Matrix trägt für diese Funktion einen EIGENEN festen Satz, und
 *  der gilt weiter (kein Stundenlohn für diese Funktion eingetragen) — `neu` ist
 *  dann, was der Grundlohn ergäbe. `[{ art, maId, name, funktion, alt, neu, gueltigAb }]`. */
export function stundenlohnAbweichungen(sd, funktionen, datum, konditionen) {
  const k = liste(konditionen) || [];
  const tag = konditionTag(datum);
  const out = [];
  for (const m of (sd && sd.mitarbeiter) || []) {
    const grund = grundVersion(k, m.id, tag);
    for (const f of ["std", ...(funktionen || [])]) {
      const s = stundensatzAm(sd, m.id, f, tag, k);
      const name = f === "std" ? "Std." : f;
      if (s.ueberschreibt) { out.push({ art: "ueberschrieben", maId: m.id, name: m.name, funktion: name, alt: s.alt, neu: s.satz, gueltigAb: s.gueltigAb }); continue; }
      if (f === "std" || !grund || s.quelle !== "matrix" || s.art !== "fest") continue;
      const ohneFest = { ...sdAm(sd, k, tag) };
      ohneFest.loehne = { ...ohneFest.loehne, [m.id]: { std: grund.wert, zusaetze: ((ohneFest.loehne || {})[m.id] || {}).zusaetze } };
      const ausGrund = satzHerkunft(ohneFest, m.id, f).satz;
      if (ausGrund !== s.satz) out.push({ art: "bleibt", maId: m.id, name: m.name, funktion: name, alt: s.satz, neu: ausGrund, gueltigAb: grund.gueltigAb });
    }
  }
  return out;
}
