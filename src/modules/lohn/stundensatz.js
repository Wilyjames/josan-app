// ============================================================
//  30.10.2026 · INHABER-AUFTRAG (K1-LOHN-STUNDENLOHN, Ziel r363.4) —
//  „STUNDENLÖHNE“ ÜBERSCHREIBT DIE ALTE MATRIX, ÜBERALL.
//
//  Wortlaut, mit Foto aus Prod (Lohn › Konditionen, « €/h Stundensätze »):
//  « cet écran doit lire des stundenlohn mais ça ne fonctionne pas.. ça ne
//  s'update pas.. c'est l'autre tableau qui prime.. ce qui se fait sur
//  stundenlohn doit überschreiben et ce tableau doit pouvoir bien le lire »
//
//  BEFUND (gemessen an der Quelle) :
//   · „Stundenlöhne“ speichert seine Sätze mit „gültig ab“ als Konditionen
//     (`state:lohnkonditionen`, `lohnRepository.konditionenSetzen`, Query
//     `LOHN_KONDITIONEN_QK`). Die alte Matrix ist der undatierte Grundbestand
//     `sd.loehne` (KV `state:lohnsaetze` bzw. Tabelle `lohnsaetze`).
//   · Die Matrix in Konditionen las `sd.loehne` ROH : keine datierte Version,
//     kein geerbter Satz (Grundlohn + Zusatz → „·“), kein Abo auf die
//     Konditionen → nach dem Speichern blieb sie stehen.
//   · Die Lohnrechnung (`sdZumTag` → `loehneAm`) nahm die datierte Version
//     schon für DIESELBE Reihe, ließ aber einen undatierten festen Satz der
//     alten Matrix (auch „0“) über einem datierten Grundlohn stehen — dort
//     „primait l'autre tableau“. Das schließt `loehneAm` jetzt (konditionen.js,
//     ab `STUNDENLOHN_VORRANG_AB`).
//
//  EINE LESEFUNKTION, KEIN ZWEITER WEG. `stundensatzAm` ist `satzAm` (dieselbe
//  Komposition `satzHerkunft`, derselbe Tagesbarème `sdAm`) plus die Frage
//  „woher, und was sagte die alte Matrix“. Lohn, Nachweis, AZK und Anzeige
//  lesen denselben `loehneAm`.
//
//  NICHTS WIRD GESCHRIEBEN. Die Abweichungsliste ist nur lesend.
// ============================================================
import { satzHerkunft } from "../../lib/lohn.js";
import { satzAm, sdAm, konditionTag, konditionenNorm, konditionenAngewandt,
  STUNDENLOHN_VORRANG_AB, stundenlohnVorrangAm } from "./konditionen.js";

export { STUNDENLOHN_VORRANG_AB, stundenlohnVorrangAm };

const liste = (k) => (k === undefined ? konditionenAngewandt() : k);

/** DER STUNDENSATZ eines Mitarbeiters für eine Funktion an einem Tag.
 *  `funktion` leer oder "std" → der Grundlohn (Spalte „Std.“).
 *  Rend `{ satz, art, geerbt, quelle, gueltigAb, alt, ueberschreibt, tag }` :
 *   · `satz`   — der Betrag, den die Lohnrechnung an diesem Tag nimmt (null = kein Satz) ;
 *   · `art`    — "fest" | "zusammengesetzt" | "kein_satz" (satzHerkunft) ;
 *   · `geerbt` — aus dem Std.-Satz (+ Zusatz) zusammengesetzt, kein eigener Funktionssatz ;
 *   · `quelle` — "stundenlohn" (eine datierte Version aus „Stundenlöhne“ gilt) |
 *                "matrix" (Rückfall : der undatierte Grundbestand) | "kein_satz" ;
 *   · `alt`    — was die alte Matrix allein sagt (null = nichts) ;
 *   · `ueberschreibt` — „Stundenlöhne“ gilt UND sagt etwas anderes als die alte Matrix.
 *  `konditionen` : die Liste ; weggelassen → die dem Lohnmotor angewandte. */
export function stundensatzAm(sd, maId, funktion, datum, konditionen) {
  const k = liste(konditionen);
  const tag = konditionTag(datum);
  const std = !funktion || funktion === "std";
  const altRoh = std ? grundAlt(sd, maId) : satzHerkunft(sd || {}, maId, funktion);
  const alt = std ? altRoh : (altRoh.art === "kein_satz" ? null : altRoh.satz);
  if (std) {
    const tagSd = sdAm(sd, k || [], tag);
    const l = tagSd && tagSd.loehne && tagSd.loehne[maId];
    const wert = l && l.std != null && l.std !== "" ? Number(l.std) : null;
    const version = grundVersion(k, maId, tag);
    const quelle = version ? "stundenlohn" : (wert == null ? "kein_satz" : "matrix");
    return { satz: wert, art: wert == null ? "kein_satz" : "fest", geerbt: false, quelle,
      gueltigAb: version ? version.gueltigAb : "", alt, ueberschreibt: !!version && alt !== wert, tag };
  }
  const s = satzAm(sd, k || [], maId, funktion, tag);
  const quelle = s.quelle === "kondition" ? "stundenlohn" : s.quelle === "stammdaten" ? "matrix" : "kein_satz";
  return { satz: s.satz, art: s.art, geerbt: s.art === "zusammengesetzt", quelle,
    gueltigAb: s.gueltigAb || "", alt, ueberschreibt: quelle === "stundenlohn" && alt !== s.satz, tag };
}

function grundAlt(sd, maId) {
  const l = sd && sd.loehne && sd.loehne[maId];
  return l && l.std != null && l.std !== "" ? Number(l.std) : null;
}

function grundVersion(k, maId, tag) {
  let beste = null;
  for (const v of konditionenNorm(k)) {
    if (v.art !== "grundlohn" || v.mitarbeiterId !== maId || v.gueltigAb > tag) continue;
    if (!beste || v.gueltigAb > beste.gueltigAb) beste = v;
  }
  return beste;
}

const zahl = (v) => String(Math.round(Number(v) * 100) / 100).replace(".", ",");

/** DIE ZELLE der Matrix : Text, Klasse, Titel — eine Autorität für Konditionen
 *  und Stammdaten. Geerbt → grau „15 (Std.)“ ; echte 0 → „0 €“ markiert ;
 *  kein Satz → „·“ (auf dem Telefon ausgeblendet, `satz-leer`). */
export function matrixZelle(sd, maId, funktion, datum, konditionen) {
  const s = stundensatzAm(sd, maId, funktion, datum, konditionen);
  if (s.satz == null) return { ...s, text: "·", klasse: "satz-leer", titel: "kein Stundensatz" };
  const herkunft = s.quelle === "stundenlohn" ? `Stundenlöhne, gültig ab ${s.gueltigAb}` : "alte Matrix (Rückfall)";
  const altText = s.ueberschreibt ? ` · alte Matrix: ${s.alt == null ? "—" : zahl(s.alt)}` : "";
  if (Number(s.satz) === 0) return { ...s, text: "0 €", klasse: "satz-null", titel: `0 €/h — ${herkunft}${altText}` };
  if (s.geerbt) return { ...s, text: `${zahl(s.satz)} (Std.)`, klasse: "satz-geerbt", titel: `Std.-Satz + Zusatz — ${herkunft}${altText}` };
  return { ...s, text: zahl(s.satz), klasse: s.quelle === "stundenlohn" ? "satz-stundenlohn" : "", titel: `${herkunft}${altText}` };
}

/** DIE ABWEICHUNGEN : wo „Stundenlöhne“ etwas anderes sagt als die alte
 *  Matrix, an `datum`. Nur lesend. `[{ maId, name, funktion, alt, neu, gueltigAb }]`. */
export function stundenlohnAbweichungen(sd, funktionen, datum, konditionen) {
  const out = [];
  for (const m of (sd && sd.mitarbeiter) || []) {
    for (const f of ["std", ...(funktionen || [])]) {
      const s = stundensatzAm(sd, m.id, f, datum, konditionen);
      if (!s.ueberschreibt) continue;
      out.push({ maId: m.id, name: m.name, funktion: f === "std" ? "Std." : f, alt: s.alt, neu: s.satz, gueltigAb: s.gueltigAb });
    }
  }
  return out;
}

const monatsTage = (monat, k) => {
  const tage = new Set([`${monat}-01`]);
  for (const v of konditionenNorm(k)) if (v.gueltigAb.slice(0, 7) === monat) tage.add(v.gueltigAb);
  return [...tage].sort();
};

/** WELCHE MONATE ÄNDERT DER VORRANG? Für jeden Monat : rechnet ein Satz mit
 *  der neuen Regel anders als mit der alten (undatierter fester Satz vor
 *  datiertem Grundlohn) ? `geschlossen` : die geschlossenen Monate.
 *  Rend `{ offen: [...], geschlossenGeschuetzt: [...], geschlossenGetroffen: [...] }` :
 *  ein geschlossener Monat vor dem Stichtag rechnet unverändert (geschützt) ;
 *  `geschlossenGetroffen` muss leer sein, sonst ist der Stichtag zu früh. */
export function stundenlohnVorrangMonate({ sd, funktionen, monate, geschlossen, konditionen } = {}) {
  const k = liste(konditionen) || [];
  const zu = new Set(geschlossen || []);
  const out = { offen: [], geschlossenGeschuetzt: [], geschlossenGetroffen: [] };
  for (const monat of [...new Set(monate || [])].sort()) {
    let anders = false;
    for (const tag of monatsTage(monat, k)) {
      const alt = sdAm(sd, k, tag, { vorrang: false });
      const neu = sdAm(sd, k, tag, { vorrang: true });
      if (alt === neu) continue;
      for (const m of (sd && sd.mitarbeiter) || []) {
        for (const f of funktionen || []) {
          if (satzHerkunft(alt, m.id, f).satz !== satzHerkunft(neu, m.id, f).satz) { anders = true; break; }
        }
        if (anders) break;
      }
      if (anders) break;
    }
    if (!anders) continue;
    if (!zu.has(monat)) out.offen.push(monat);
    else if (stundenlohnVorrangAm(`${monat}-01`)) out.geschlossenGetroffen.push(monat);
    else out.geschlossenGeschuetzt.push(monat);
  }
  return out;
}
