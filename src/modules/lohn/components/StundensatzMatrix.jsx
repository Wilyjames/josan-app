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
//  · `StundensatzAbweichungen` : nur lesend, wo „Stundenlöhne“ einen eigenen
//    Wert der alten Matrix überschreibt, und wo ein eigener fester Satz der
//    alten Matrix weiter gilt. Kein Knopf, der Daten schreibt.
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { heuteIso, anzeigeTag } from "../../../lib/dates.js";   // 04.11.2026 · AUD-D02-G1-002 : « gültig ab » en TT.MM.JJJJ
import { FUNKTIONEN } from "../../../lib/woche.js";
import { lohnRepository, LOHN_KONDITIONEN_QK } from "../repository.js";
import { konditionenAngewandt } from "../konditionen.js";
import { matrixZelle, stundenlohnAbweichungen } from "../stundensatz.js";

const heute = () => heuteIso();

/** Die Konditionen aus DEMSELBEN Store wie der Editor „Stundenlöhne“. */
function useStundenlohnKonditionen() {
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

/** Die Abweichungen alte Matrix ↔ „Stundenlöhne“, nur lesend. Leer, wenn es
 *  keine gibt. Kein Knopf : hier wird nichts geändert. */
export function StundensatzAbweichungen({ sd, datum = null }) {
  const konditionen = useStundenlohnKonditionen();
  const tag = datum || heute();
  const liste = useMemo(() => stundenlohnAbweichungen(sd, FUNKTIONEN, tag, konditionen), [sd, tag, konditionen]);
  if (!liste.length) return null;
  const ueber = liste.filter((a) => a.art === "ueberschrieben");
  const bleibt = liste.filter((a) => a.art === "bleibt");
  const zeile = (a) => (
    <li key={`${a.art}|${a.maId}|${a.funktion}`}>{a.name} · {a.funktion}: <span className="mono">{zahl(a.alt)} → {zahl(a.neu)}</span>
      {a.gueltigAb ? <small> ({tt("gültig ab")} {anzeigeTag(a.gueltigAb)})</small> : null}</li>);
  return (
    <div className="hint satz-abweichungen" role="note" data-testid="kond-saetze-abweichungen">
      <b>{tt("Abweichungen alte Matrix ↔ „Stundenlöhne“")}</b> — {tt("nur lesen, nichts wird geändert")}
      {ueber.length > 0 && <div data-testid="kond-saetze-ueberschrieben">{tt("„Stundenlöhne“ überschreibt (alt → gilt)")} ({ueber.length})
        <ul className="satz-abw-liste">{ueber.map(zeile)}</ul></div>}
      {bleibt.length > 0 && <div data-testid="kond-saetze-bleibt">{tt("Eigener fester Satz der alten Matrix gilt weiter — für diese Funktion ist kein Stundenlohn eingetragen (gilt → aus dem Grundlohn)")} ({bleibt.length})
        <ul className="satz-abw-liste">{bleibt.map(zeile)}</ul></div>}
    </div>);
}
