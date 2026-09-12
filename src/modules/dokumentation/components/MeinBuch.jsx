// ============================================================
//  « MEIN BUCH » — l'écran du Mitarbeiter (12.09.2026, décision ⑬).
//
//  Un homme tire son propre livre : ses Schichten, ses heures et sa paie, ses
//  Anträge et absences, ses carburants, son matériel, son véhicule, son
//  logement, ses Fahrgemeinschaften, ses documents. Même feuille que la
//  Dokumentation des Abteilungen (Wortlaut 191 : il lit avant de télécharger),
//  même moteur PDF. La porte est son nom (repository.js#meinBuch) : il ne voit
//  jamais un autre homme.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { heuteIso } from "../../../lib/dates.js";
import DatumFeld from "../../../components/DatumFeld.jsx";
import { PERIODEN, PERIODE_LABEL, periodeSpanne, tagLabel } from "../logic.js";
import { dokumentationRepository } from "../repository.js";
import { DokumentAnsicht } from "./DokumentationBereich.jsx";

export default function MeinBuch({ name = "", toast = null }) {
  const [art, setArt] = useState("monat");
  const [datum, setDatum] = useState(() => heuteIso());
  const [busy, setBusy] = useState("");
  const [buch, setBuch] = useState(null);
  const spanne = useMemo(() => periodeSpanne({ art, datum }), [art, datum]);
  const sagen = (txt, stil) => { if (toast) toast(stil ? tt(txt) : "✓ " + tt(txt), stil); };
  const gelesen = !!(buch && buch.schluessel === `${art}|${datum}`);

  const anzeigen = async () => {
    if (!name) return;
    setBusy("vorschau");
    try {
      const r = await dokumentationRepository.meinBuch({ name, art, datum });
      setBuch({ schluessel: `${art}|${datum}`, dok: r.dok, zeitraum: r.spanne.label || r.spanne.schluessel });
    } catch (e) { sagen(e.message, "err"); }
    setBusy("");
  };
  const herunterladen = async () => {
    if (!gelesen) return;
    setBusy("pdf");
    try {
      const { erzeugePremiumPdf } = await import("../../../lib/export/pdf.js");
      await erzeugePremiumPdf(buch.dok);
      sagen("Mein Buch heruntergeladen");
    } catch (e) { sagen(e.message, "err"); }
    setBusy("");
  };

  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">📗</span><span className="sec-t">{tt("MEIN BUCH")}</span></div>
      <div className="sec-sub">{tt("Alles, was mich in diesem Zeitraum betrifft: Schichten, Stunden und Lohn, Anträge, Kraftstoff, Material, Fahrzeug, Unterkunft, Fahrgemeinschaften, Dokumente.")}</div>
      <div className="sec-b">
        <div className="dok-wahl">
          <label className="lbl">{tt("Zeitraum")}
            <select className="inp" value={art} onChange={(e) => { setArt(e.target.value); setBuch(null); }}>
              {PERIODEN.map((p) => <option key={p} value={p}>{tt(PERIODE_LABEL[p])}</option>)}
            </select></label>
          <label className="lbl">{tt("Datum")}
            <DatumFeld className="inp" value={datum} onChange={(e) => { setDatum(e.target.value); setBuch(null); }} /></label>
        </div>
        <div className="dok-meta">
          <span>{tt("Erfasster Zeitraum")}: <b>{tagLabel(spanne.von)} – {tagLabel(spanne.bis)}</b></span>
          <span>{tt("Mitarbeiter")}: <b>{name || "—"}</b></span>
        </div>
        <div className="dok-aktion no-print">
          <button className="btn-dark" disabled={!!busy || !name} title={!name ? tt("Kein Mitarbeiter hinterlegt") : ""} onClick={anzeigen}>👁 {busy === "vorschau" ? tt("…") : tt("Inhalt anzeigen")}</button>
          <button className="btn-prim" disabled={!!busy || !gelesen} title={!gelesen ? tt("Zuerst „Inhalt anzeigen“: die Dokumentation wird vor dem Herunterladen oder Senden auf dem Bildschirm gelesen.") : ""} onClick={herunterladen}>
            📄 {busy === "pdf" ? tt("…") : tt("Als PDF herunterladen")}</button>
        </div>
        {buch && <DokumentAnsicht dok={buch.dok} />}
      </div>
    </section>
  );
}
