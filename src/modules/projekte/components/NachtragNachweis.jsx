// ============================================================
//  PN-08 (train 41, couloir C3b, 14.11.2026) — QCM K21.13 : le Nachweis s'attache sur la carte du
//  Nachtrag — pièces (porte de fichiers de la maison : prepFile/saveFile, jamais un renvoi vers un
//  fichier qui n'existe pas), Einsätze (SID) et Leistungsnachweise (IDs). Source feat/qcm-g1
//  @8297f28d0c (nachweisForm de ProjekteBereich), réécrit en composant à part : ProjekteBereich.jsx
//  est cité par numéro de ligne, il ne gagne qu'un appel sur une ligne existante.
//  Monté seulement si read_from["projekte:nachtrag_zahlung"] = "an". Un Nachtrag SANS Nachweis le dit.
// ============================================================
import { useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { uid } from "../../../lib/format.js";
import { prepFile, saveFile } from "../../../lib/files.js";
import { projekteRepository } from "../repository.js";
import { nachtragNachweis } from "../nachtrag.js";

const liste = (txt) => String(txt || "").split(",").map((x) => x.trim()).filter(Boolean);

export default function NachtragNachweis({ n, akteur, toast, darfSchreiben = false }) {
  const [offen, setOffen] = useState(false);
  const [form, setForm] = useState({ einsaetze: "", lnIds: "", dateien: [] });
  const dateiRef = useRef(null);
  if (!n) return null;
  const nw = nachtragNachweis(n);
  const oeffnen = () => {
    setForm({ einsaetze: nw.einsaetze.join(", "), lnIds: nw.lnIds.join(", "), dateien: nw.dateien, basis: { dateien: nw.dateien, einsaetze: nw.einsaetze, lnIds: nw.lnIds } });   // M10-B3 : la photo d'ouverture part avec la sauvegarde
    setOffen(true);
  };
  const dateiWaehlen = async (ev) => {
    const d = ev.target.files && ev.target.files[0];
    ev.target.value = "";
    if (!d) return;
    try {
      const pf = await prepFile(d, 1600);
      const fid = uid();
      await saveFile(fid, pf);
      setForm((x) => ({ ...x, dateien: [...(x.dateien || []), { dateiId: fid, name: pf.name, typ: pf.type || null }] }));
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };
  const speichern = async () => {
    try {
      await projekteRepository.nachtragNachweisSetzen({ id: n.id, dateien: form.dateien || [],
        einsaetze: liste(form.einsaetze), lnIds: liste(form.lnIds), basis: form.basis || null }, akteur);
      setOffen(false);
      toast && toast(tt("Nachweis gespeichert ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };
  return (
    <div className="pj-abstand" data-anker="projekte.nachtrag-nachweis-block">
      <span className="fns" data-anker="projekte.nachtrag-nachweis">
        📎 {nw.anzahl
          ? <>{tt("Nachweis")}: {nw.dateien.length} {tt("Anlage(n)")} · {nw.einsaetze.length} {tt("Einsatz/Einsätze")} · {nw.lnIds.length} {tt("Leistungsnachweis(e)")}</>
          : tt("Nachweis: noch keiner angehängt")}
      </span>
      {darfSchreiben && !offen && (
        <button className="btn-ghost sm" data-anker="projekte.nachtrag-nachweis-oeffnen" onClick={oeffnen}>
          📎 {tt("Nachweis anhängen")}</button>
      )}
      {darfSchreiben && offen && (
        <div className="kf-lt-akt">
          <label className="lbl">{tt("Einsätze (SID, mit Komma getrennt)")}
            <input className="inp" value={form.einsaetze} data-anker="projekte.nachtrag-nachweis-einsaetze"
              onChange={(e) => setForm({ ...form, einsaetze: e.target.value })} /></label>
          <label className="lbl">{tt("Leistungsnachweise (IDs, mit Komma getrennt)")}
            <input className="inp" value={form.lnIds} data-anker="projekte.nachtrag-nachweis-ln"
              onChange={(e) => setForm({ ...form, lnIds: e.target.value })} /></label>
          <span className="fns">📎 {(form.dateien || []).length} {tt("Anlage(n)")}</span>
          <input ref={dateiRef} type="file" accept="image/*,application/pdf" hidden
            data-anker="projekte.nachtrag-nachweis-datei" onChange={dateiWaehlen} />
          <button className="btn-ghost sm" onClick={() => dateiRef.current && dateiRef.current.click()}>＋ {tt("Datei anhängen")}</button>
          <button className="btn-ghost sm" onClick={() => setOffen(false)}>{tt("Abbrechen")}</button>
          <button className="btn-dark" data-anker="projekte.nachtrag-nachweis-speichern" onClick={speichern}>{tt("Nachweis speichern")}</button>
        </div>
      )}
    </div>
  );
}
