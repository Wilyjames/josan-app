// ============================================================
//  30.10.2026 · INHABER-AUFTRAG (K1-LOHN-STUNDENLOHN) — DIE MATRIX LIEST
//  „STUNDENLÖHNE“ UND AKTUALISIERT SICH.
//
//  « cet écran doit lire des stundenlohn mais ça ne fonctionne pas.. ça ne
//  s'update pas.. c'est l'autre tableau qui prime »
//
//  · Jede Zelle kommt aus `matrixZelle` (stundensatz.js) : der am Tag gültige
//    Satz aus „Stundenlöhne“, sonst die alte Matrix als Rückfall. Geerbt →
//    grau „15 (Std.)“ ; eine echte 0 → „0 €“, markiert, nie versteckt.
//  · DERSELBE Store wie der Editor : `LOHN_KONDITIONEN_QK`. Speichern in
//    „Stundenlöhne“ invalidiert ihn (KonditionenGueltigAb) → die Matrix
//    rechnet neu, ohne Neuladen. Der Grundbestand kommt über `sd` (dasselbe
//    `data.stammdaten`, das die Tabelle „Stundenlöhne“ schreibt).
//  · `StundensatzAbweichungen` : nur lesend, wo „Stundenlöhne“ die alte
//    Matrix überschreibt, und welche Monate das ändert. Kein Knopf, der
//    Daten schreibt.
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { heuteIso } from "../../../lib/dates.js";
import { sGet } from "../../../lib/storage.js";
import { FUNKTIONEN } from "../../../lib/woche.js";
import { lohnRepository, LOHN_KONDITIONEN_QK } from "../repository.js";
import { konditionenAngewandt, konditionenNorm } from "../konditionen.js";
import { matrixZelle, stundenlohnAbweichungen, stundenlohnVorrangMonate, STUNDENLOHN_VORRANG_AB } from "../stundensatz.js";

const heute = () => heuteIso();

/** Die Konditionen aus DEMSELBEN Store wie der Editor „Stundenlöhne“. */
export function useStundenlohnKonditionen() {
  const q = useQuery({ queryKey: LOHN_KONDITIONEN_QK, queryFn: () => lohnRepository.konditionen() });
  return Array.isArray(q.data) ? q.data : (konditionenAngewandt() || []);
}

const zahl = (v) => (v == null ? "—" : String(Math.round(Number(v) * 100) / 100).replace(".", ","));

/** Die Matrix „Stundensätze je Mitarbeiter & Funktion“, nur lesend. */
export default function StundensatzMatrix({ sd, funktionenVonMa = null, datum = null }) {
  const konditionen = useStundenlohnKonditionen();
  const tag = datum || heute();
  const mitarbeiter = (sd && sd.mitarbeiter) || [];
  return (
    <div className="tbl-wrap ts-karten satz-matrix" data-testid="kond-saetze-matrix"><table className="tbl loehne tbl-karten lohn-tbl">
      <thead><tr><th>{tt("Mitarbeiter")}</th><th className="r">{tt("Std.")}</th>
        {FUNKTIONEN.map((f) => <th key={f} className="r" title={f}>{f.split(" ")[0]}<small>{f.split(" ").slice(1).join(" ")}</small></th>)}
      </tr></thead>
      <tbody>{mitarbeiter.map((m) => {
        const fn = typeof funktionenVonMa === "function" ? funktionenVonMa(m) : [];
        const std = matrixZelle(sd, m.id, "std", tag, konditionen);
        return (<tr key={m.id}><td className="b" data-lbl={tt("Mitarbeiter")}>{m.name}
          <div className="hint fn-liste">{fn.length ? fn.join(", ") : tt("keine Funktion hinterlegt")}</div></td>
          <td className={`r mono ${std.klasse}`.trim()} data-lbl={tt("Std.")} title={tt(std.titel)} data-quelle={std.quelle}>{std.satz == null ? "—" : std.text}</td>
          {/* Sur téléphone (cartes), une fonction sans taux ne prend pas de ligne : `satz-leer` (styles.js, ≤ 620 px). */}
          {FUNKTIONEN.map((f) => {
            const z = matrixZelle(sd, m.id, f, tag, konditionen);
            return <td key={f} className={`r mono ${z.klasse}`.trim()} data-lbl={f} title={tt(z.titel)} data-quelle={z.quelle}>{z.text}</td>;
          })}
        </tr>);
      })}</tbody></table></div>);
}

/** Die Abweichungen alte Matrix → Stundenlöhne, nur lesend, mit den Monaten,
 *  die der Vorrang ändert. Leer, wenn es keine gibt. */
export function StundensatzAbweichungen({ sd, datum = null }) {
  const konditionen = useStundenlohnKonditionen();
  const tag = datum || heute();
  const zuQ = useQuery({ queryKey: ["lohn", "stundenlohn-vorrang", "abschluesse"],
    queryFn: async () => ({ bau: await sGet("state:monatsabschluss", {}), buero: await sGet("state:bueroabschluss", {}) }) });
  const liste = useMemo(() => stundenlohnAbweichungen(sd, FUNKTIONEN, tag, konditionen), [sd, tag, konditionen]);
  const monate = useMemo(() => {
    if (!zuQ.data) return null;
    const zu = new Set();
    for (const [m, r] of Object.entries(zuQ.data.bau || {})) if (r && r.status === "geschlossen") zu.add(m);
    for (const [m, r] of Object.entries(zuQ.data.buero || {})) if (r && r.status !== "offen") zu.add(m);
    const ab = konditionenNorm(konditionen).map((k) => k.gueltigAb.slice(0, 7)).sort()[0];
    if (!ab) return { offen: [], geschlossenGeschuetzt: [], geschlossenGetroffen: [] };
    const bis = tag.slice(0, 7);
    const reihe = [];
    let [j, mo] = ab.split("-").map(Number);
    while (reihe.length < 240) {
      const m = `${j}-${String(mo).padStart(2, "0")}`;
      if (m > bis) break;
      reihe.push(m);
      if (mo === 12) { j += 1; mo = 1; } else mo += 1;
    }
    return stundenlohnVorrangMonate({ sd, funktionen: FUNKTIONEN, monate: [...reihe, ...zu], geschlossen: [...zu], konditionen });
  }, [zuQ.data, sd, tag, konditionen]);
  if (!liste.length) return null;
  return (
    <div className="hint satz-abweichungen" role="note" data-testid="kond-saetze-abweichungen">
      <b>{tt("„Stundenlöhne“ überschreibt die alte Matrix")}</b> — {tt("nur lesen, nichts wird geändert")} ({liste.length})
      <ul className="satz-abw-liste">{liste.map((a) => (
        <li key={`${a.maId}|${a.funktion}`}>{a.name} · {a.funktion}: <span className="mono">{zahl(a.alt)} → {zahl(a.neu)}</span>
          {a.gueltigAb ? <small> ({tt("gültig ab")} {a.gueltigAb})</small> : null}</li>))}</ul>
      {monate && <div className="satz-abw-monate" data-testid="kond-saetze-abweichungen-monate">
        {tt("Betroffene offene Monate")}: {monate.offen.length ? monate.offen.join(", ") : "—"}
        {" · "}{tt("Geschlossene Monate bleiben unverändert")} ({tt("vor")} {STUNDENLOHN_VORRANG_AB}): {monate.geschlossenGeschuetzt.length ? monate.geschlossenGeschuetzt.join(", ") : "—"}
        {monate.geschlossenGetroffen.length ? <b className="satz-null"> · {tt("Geschlossen und betroffen")}: {monate.geschlossenGetroffen.join(", ")}</b> : null}
      </div>}
    </div>);
}
