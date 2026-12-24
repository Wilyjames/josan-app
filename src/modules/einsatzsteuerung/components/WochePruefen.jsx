// ============================================================
//  SMART CH9 · 12.11.2026 — « DIESE WOCHE PRÜFEN » AU WOCHENPLAN.
//  (docs/PLAN-SMART-1112.md, CH9 ; concept V5 §3 ligne 1.)
//
//  Un bouton ; au clic seulement, le Zwilling lit ses sources et juge les
//  postes ouverts de la semaine affichée (`wochePruefen`). Le résultat se lit,
//  rien ne s'écrit. Le panneau ne se monte que si
//  read_from["smart.zwilling_woche"] = "an" : AUS = le Wochenplan d'avant.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { anzeigeTag } from "../../../lib/dates.js";
import { ZEILEN_STAND } from "../../../lib/zwilling/machbarkeit.js";
import { useVerwaltung } from "../../verwaltung/hooks.js";
import { wochePruefen, WOCHE_PRUEFEN_TEXT, zwillingWocheAn } from "../wochePruefen.js"; import WocheKonflikt1215 from "../wocheKonflikt1215.jsx"; import { libellDazu } from "../../v2/ansicht/libellen/LibellZeile.jsx"; import { machbarkeitAusErgebnis } from "../../v2/ansicht/libellen/modell.js";

const STATUS_WORT = Object.freeze({
  [ZEILEN_STAND.GEDECKT]: "gedeckt",
  [ZEILEN_STAND.ZU_BESTAETIGEN]: "zu bestätigen",
  [ZEILEN_STAND.LUECKE]: "Lücke",
  [ZEILEN_STAND.NICHT_BEURTEILBAR]: "nicht beurteilbar",
});

/** Le résultat, rendu. Exporté pour le banc. */
export function WochePruefenErgebnis({ ergebnis }) {
  const e = ergebnis || null;
  if (!e) return null;
  if (!e.gelesen) return <p className="jd-leer" data-anker="zwilling.woche.nicht-gelesen">{tt(WOCHE_PRUEFEN_TEXT.NICHT_GELESEN)}</p>;
  // 24.12 : une Schicht sans personne et sans fonction — jamais « kein Posten offen » à côté d'elle
  const ohne = Array.isArray(e.ohneFunktion) ? e.ohneFunktion : [];
  const ohneTeil = ohne.length ? (
    <div data-anker="zwilling.woche.ohne-funktion">
      <p className="kf-item-g"><b>{ohne.length}</b> {tt(ohne.length === 1 ? "Schicht ohne Person und ohne Funktion" : "Schichten ohne Person und ohne Funktion")}</p>
      <ul className="jd-liste">{ohne.map((s) => (
        <li key={`${s.block}-${s.iso}`} className="kf-item" data-status="luecke"><div className="kf-item-h"><b className="kf-item-t">{s.baustelle || "—"} · {anzeigeTag(s.iso)}{s.uhrzeit ? ` · ${s.uhrzeit}` : ""}</b></div>
          <p className="kf-item-g">{tt(WOCHE_PRUEFEN_TEXT.OHNE_FUNKTION)}</p></li>))}</ul>
    </div>) : null;
  if (!e.zeilen.length) return ohneTeil || <p className="jd-leer" data-anker="zwilling.woche.leer">{tt(WOCHE_PRUEFEN_TEXT.KEINE_OFFENEN)}</p>;
  return libellDazu((
    <div data-anker="zwilling.woche.ergebnis">{ohneTeil}
      <p className="kf-item-g" data-anker="zwilling.woche.summe">
        <b>{e.posten}</b> {tt(e.posten === 1 ? "Posten offen" : "Posten offen")} · <b>{e.luecken}</b> {tt(e.luecken === 1 ? "Lücke" : "Lücken")}{e.fehlen != null ? <> · <b>{e.fehlen}</b> {tt(e.fehlen === 1 ? "Posten fehlt" : "Posten fehlen")}</> : null}
      </p>
      <ul className="jd-liste">
        {e.zeilen.map((z) => (
          <li key={`${z.block}-${z.iso}-${z.code}`} className="kf-item" data-anker="zwilling.woche.zeile" data-status={z.status}>
            <div className="kf-item-h">
              <b className="kf-item-t">{z.baustelle || "—"} · {anzeigeTag(z.iso)} · {z.label}</b>
              <span className={"kf-chip " + (z.status === ZEILEN_STAND.LUECKE ? "rot" : z.status === ZEILEN_STAND.GEDECKT ? "gruen" : "orange")}>{tt(STATUS_WORT[z.status] || z.status)}</span>
            </div>
            <div className="kf-item-g">
              {tt("offen")} {z.offen} · {tt("fehlt")} {z.fehlt == null ? "—" : z.fehlt} · {tt("einsetzbar")} {z.mobilisierbar == null ? "—" : z.mobilisierbar}
              {z.zuBestaetigen ? <> · {tt("zu bestätigen")} {z.zuBestaetigen}</> : null}
              {z.vorbehalt.length ? <> · {tt("nicht gelesen")}: {z.vorbehalt.map((q) => tt(q)).join(", ")}</> : null}{z.zugeteilt || z.konflikt ? <WocheKonflikt1215 z={z} /> : null}
            </div>
          </li>
        ))}
      </ul>
      <p className="jd-leer">{tt("Eine Simulation: der Wochenplan ändert sich nicht.")}</p>
    </div>
  ), machbarkeitAusErgebnis(e), { ort: "machbarkeit" });   // V2-TERRAIN 3b-2 : concept:v2_libellen_1218 AN → la ligne Machbarkeit au-dessus du résultat ; AUS : l'élément tel quel
}

/** La simulation, montée au clic : elle lit alors le dossier personnel. */
function WochePruefenLauf({ week, weeks, sd, verf, antraege, qualis }) {
  const vw = useVerwaltung();
  const ergebnis = useMemo(() => wochePruefen({
    week, weeks, sd, verf, antraege,
    dokumente: {
      maDokumente: vw.laedt ? null : vw.maDokumente, dokumentTypen: vw.laedt ? null : vw.dokumentTypen,
      schulungen: vw.laedt ? null : vw.schulungen, qualis: Array.isArray(qualis) ? qualis : null, maFunktionen: vw.laedt ? null : vw.maFunktionen,
    },
    jetzt: new Date().toISOString(),
  }), [week, weeks, sd, verf, antraege, qualis, vw]);
  return <WochePruefenErgebnis ergebnis={ergebnis} />;
}

export default function WochePruefen({ week = null, weeks = null, sd = null, verf = null, antraege = null, qualis = null, an = zwillingWocheAn }) {
  const [offen, setOffen] = useState(false);
  if (!(typeof an === "function" ? an() : an)) return null;
  return (
    <section className="kf-liste" data-anker="zwilling.woche">
      {!offen
        ? <button type="button" className="btn-ghost sm" data-anker="zwilling.woche.pruefen" onClick={() => setOffen(true)}>🧪 {tt(WOCHE_PRUEFEN_TEXT.KNOPF)}</button>
        : <>
          <button aria-label={tt("Schließen")} type="button" className="btn-ghost sm" data-anker="zwilling.woche.schliessen" onClick={() => setOffen(false)}>✕</button>
          <WochePruefenLauf week={week} weeks={weeks} sd={sd} verf={verf} antraege={antraege} qualis={qualis} />
        </>}
    </section>
  );
}
