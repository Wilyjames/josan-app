// ============================================================
//  PN-07 (train 41, couloir C3b, 14.11.2026) — QCM K21.17(b) : le bloc « Zahlungseingang » d'un
//  Nachtrag abgerechnet. Source feat/qcm-g1 @48a53638f6 (zahlForm de ProjekteBereich), réécrit en
//  composant à part : ProjekteBereich.jsx est cité par numéro de ligne, il ne gagne qu'un appel sur
//  une ligne existante. Monté seulement si read_from["projekte:nachtrag_zahlung"] = "an".
//  Facultatif : facturer n'est pas être payé ; rien ne bloque sans encaissement.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { berlinTag } from "../../../lib/dates.js";
import DatumFeld from "../../../components/DatumFeld.jsx"; import ZahlFeld from "../../../components/ZahlFeld.jsx";   // C12 · AUD-D10-301 (15.11.2026) : le champ decimal de la maison (la virgule du clavier allemand ne tombe plus) ; pose sur une ligne existante
import { projekteRepository } from "../repository.js";
import { nachtragZahlungSummeCt } from "../nachtrag.js";
import { doppelklick } from "../../../lib/doppelklick.js";   // M10-B3 (04.12) : un double clic enregistrait deux encaissements

export default function NachtragZahlung({ n, akteur, toast, darfSchreiben = false }) {
  const [offen, setOffen] = useState(false);
  const [form, setForm] = useState({ betrag: "", datum: "", hinweis: "" });
  if (!n || n.status !== "abgerechnet") return null;
  const bezahltCt = nachtragZahlungSummeCt(n);
  const offenCt = Math.round((+n.betrag || 0) * 100) - bezahltCt;
  const speichern = async () => {
    const sperre = "nachtrag-zahlung:" + n.id; if (!doppelklick.frei(sperre)) return;   /* M10-B3 : un geste = un encaissement (deux acomptes voulus restent possibles) */
    try {
      await doppelklick.halten(sperre, projekteRepository.nachtragZahlung({ id: n.id, betrag: form.betrag, datum: form.datum, hinweis: form.hinweis }, akteur));
      setOffen(false); setForm({ betrag: "", datum: "", hinweis: "" });
      toast && toast(tt("Zahlungseingang erfasst ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };
  return (
    <div className="pj-abstand" data-anker="projekte.nachtrag-zahlung-block">
      <span className="fns" data-anker="projekte.nachtrag-zahlung">
        💶 {tt("Zahlungseingang")}: {euro(bezahltCt / 100)}
        {offenCt > 0 ? ` · ${tt("noch offen")}: ${euro(offenCt / 100)}` : ""}
        {(n.zahlungen || []).length ? ` (${(n.zahlungen || []).length})` : ""}
      </span>
      {darfSchreiben && !offen && (
        <button className="btn-ghost sm" data-anker="projekte.nachtrag-zahlung-oeffnen"
          onClick={() => { setForm({ betrag: "", datum: berlinTag(new Date()), hinweis: "" }); setOffen(true); }}>
          💶 {tt("Zahlungseingang erfassen (freiwillig)")}</button>
      )}
      {darfSchreiben && offen && (
        <div className="kf-lt-akt">
          <label className="lbl">{tt("Betrag (€)")}
            <ZahlFeld className="inp w-betrag" min="0" geld value={form.betrag}
              data-anker="projekte.nachtrag-zahlung-betrag"
              onChange={(e) => setForm({ ...form, betrag: e.target.value })} /></label>
          <label className="lbl">{tt("Datum")}
            <DatumFeld className="inp w-datum" value={form.datum}
              onChange={(e) => setForm({ ...form, datum: e.target.value })} /></label>
          <label className="lbl">{tt("Hinweis")}
            <input className="inp" value={form.hinweis}
              onChange={(e) => setForm({ ...form, hinweis: e.target.value })} /></label>
          <button className="btn-ghost sm" onClick={() => setOffen(false)}>{tt("Abbrechen")}</button>
          <button className="btn-dark" data-anker="projekte.nachtrag-zahlung-speichern" onClick={speichern}>{tt("Zahlungseingang speichern")}</button>
        </div>
      )}
    </div>
  );
}
