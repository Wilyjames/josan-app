// ============================================================
//  M3 · NACHTRAG TERRAIN (08.12.2026) — LES DEUX PAS DU TERRAIN SUR UN NACHTRAG EXISTANT.
//  3a « LN + Nachweise beifügen » (LN-Management, Einsatzleitung) · 3b « Mehrleistung bestätigen »
//  (Einsatzleitung). Droit `nachtrag_nachweis` ou `nachtrag`. Rien d'autre : ni montant, ni statut,
//  ni einreichen, ni décision. AUS read_from["projekte:nachtrag_terrain_1208"] : rien.
//  Monté sur la carte du Nachtrag (ProjekteBereich.jsx:1125, une insertion sur la ligne) et dans
//  le panneau Mehrleistung du Kasten (MehrleistungMelden.jsx).
//  `mitNachweis` : le bloc 3a. Sur la carte du Projektmanager, quand PN-08 (NachtragNachweis,
//  projekte:nachtrag_zahlung) est déjà là pour lui, la carte ne le double pas ; `ohneZaehler` : PN-08
//  dit déjà le compte des pièces sur cette carte.
// ============================================================
import { useRef, useState } from "react";
import { ehrlichesWort } from "../ehrlichToast1224.js";
import { prepFile, saveFile } from "../../../lib/files.js";
import { uid } from "../../../lib/format.js";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { nachtragNachweis } from "../nachtrag.js";
import { nachtragTerrainAn, darfNachweisTerrain } from "../nachtragTerrain.js";

const liste = (txt) => String(txt || "").split(",").map((x) => x.trim()).filter(Boolean);
import { nachtragTerrainRepository } from "../nachtragTerrainRepository.js";
const repo = async () => nachtragTerrainRepository; // statique : un chunk lazy de plus dépasserait MAX_ASSETS 140
const datum = (ts) => { try { return new Date(ts).toLocaleDateString("de-DE", { timeZone: "Europe/Berlin" }); } catch { return ""; } };

export default function NachtragTerrainKarte(props) {
  if (!nachtragTerrainAn() || !props.n) return null;
  return <Karte {...props} />;
}

function Karte({ n, drole, toast = null, tt = (x) => x, mitNachweis = false, ohneZaehler = false }) {
  const darf = darfNachweisTerrain(drole);
  const [offen, setOffen] = useState(false);
  const [form, setForm] = useState({ einsaetze: "", lnIds: "", dateien: [] });
  const [hinweis, setHinweis] = useState(null);
  const dateiRef = useRef(null);
  const melde = (roh, a0) => { const { text: t, art } = ehrlichesWort(roh, a0); setHinweis({ t, art: art || "ok" }); if (toast) toast(t, art); };
  const nw = nachtragNachweis(n);
  const best = n.mehrleistungBestaetigt;
  const ausMehrleistung = !!best || /^ml:/.test(String(n.clientRequestId || ""));   // 3b ne concerne que le Nachtrag repris d'une Mehrleistung (MehrleistungenListe : clientRequestId « ml:<id> »)
  if (!ausMehrleistung && !mitNachweis) return null;
  const bestaetigen = async () => {
    try { const a = verlaufAkteur() || {}; await (await repo()).mehrleistungBestaetigen(n.id, a, { rolle: a.drole || drole || "" }); melde(tt("Mehrleistung bestätigt ✓")); }
    catch (e) { melde(e.message, "err"); }
  };
  const dateiWaehlen = async (ev) => {
    const d = ev.target.files && ev.target.files[0]; ev.target.value = "";
    if (!d) return;
    try { const pf = await prepFile(d, 1600); const fid = uid(); await saveFile(fid, pf);
      setForm((x) => ({ ...x, dateien: [...x.dateien, { dateiId: fid, name: pf.name, typ: pf.type || null }] })); }
    catch (e) { melde(tt(e.message), "err"); }
  };
  const speichern = async () => {
    try {
      const r = await (await repo()).nachtragNachweisErgaenzen({ id: n.id, dateien: form.dateien, einsaetze: liste(form.einsaetze), lnIds: liste(form.lnIds) }, verlaufAkteur());
      setOffen(false); setForm({ einsaetze: "", lnIds: "", dateien: [] }); melde(r && r.unveraendert ? tt("Keine Änderung — dieser Nachweis ist schon beigefügt.") : tt("Nachweis gespeichert ✓"));   // rot-q 11.12 : rien de neuf = rien d'écrit, et l'écran le dit
    } catch (e) { melde(e.message, "err"); }
  };
  return (
    <div className="pj-abstand" data-anker="projekte.nachtrag-terrain" data-id={n.id}>
      <div className="kf-lt-akt">{/* une rangée qui passe à la ligne (comme NachtragNachweis / PN-08) : rien ne se chevauche à 440 px */}
        {ausMehrleistung && (best
          ? <span className="fns" data-anker="projekte.mehrleistung-bestaetigt">✓ {tt("Mehrleistung bestätigt")}{best.von ? ` · ${best.von}` : ""}{best.ts ? ` · ${datum(best.ts)}` : ""}</span>
          : <span className="fns">{tt("Mehrleistung noch nicht bestätigt")}</span>)}
        {ausMehrleistung && darf && !best && <button type="button" className="btn-ghost sm" data-anker="projekte.mehrleistung-bestaetigen" onClick={bestaetigen}>✓ {tt("Mehrleistung bestätigen")}</button>}
        {mitNachweis && !ohneZaehler && <span className="fns" data-anker="projekte.nachtrag-terrain-nachweis">📎 {tt("Nachweis")}: {nw.dateien.length} {tt("Anlage(n)")} · {nw.einsaetze.length} {tt("Einsatz/Einsätze")} · {nw.lnIds.length} {tt("Leistungsnachweis(e)")}</span>}
        {mitNachweis && darf && !offen && <button type="button" className="btn-ghost sm" data-anker="projekte.nachtrag-terrain-nachweis-oeffnen" onClick={() => setOffen(true)}>📎 {tt("LN / Nachweis beifügen")}</button>}
      </div>
      {mitNachweis && darf && offen && (
        <div className="kf-lt-akt pj-abstand">
          <label className="lbl">{tt("Leistungsnachweise (IDs, mit Komma getrennt)")}
            <input className="inp" value={form.lnIds} data-anker="projekte.nachtrag-terrain-ln" onChange={(e) => setForm({ ...form, lnIds: e.target.value })} /></label>
          <label className="lbl">{tt("Einsätze (SID, mit Komma getrennt)")}
            <input className="inp" value={form.einsaetze} data-anker="projekte.nachtrag-terrain-einsaetze" onChange={(e) => setForm({ ...form, einsaetze: e.target.value })} /></label>
          <span className="fns">📎 {form.dateien.length} {tt("Anlage(n)")}</span>
          <input ref={dateiRef} type="file" accept="image/*,application/pdf" hidden onChange={dateiWaehlen} />
          <button type="button" className="btn-ghost sm" onClick={() => dateiRef.current && dateiRef.current.click()}>＋ {tt("Datei anhängen")}</button>
          <button type="button" className="btn-ghost sm" onClick={() => setOffen(false)}>{tt("Abbrechen")}</button>
          <button type="button" className="btn-dark sm" data-anker="projekte.nachtrag-terrain-speichern" onClick={speichern}>{tt("Nachweis speichern")}</button>
        </div>
      )}
      {hinweis && <span className="fns" role="status" data-art={hinweis.art}>{hinweis.t}</span>}
    </div>
  );
}
