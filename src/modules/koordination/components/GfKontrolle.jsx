// ============================================================
//  GfKontrolle — gf38 L4 (13.11.2026, M3.gf38).
//  Ordre du propriétaire : « un résumé, un contrôle pour chaque Abteilung …
//  un point de résumé qui lui permet de prendre des décisions ».
//  Lagebild (Ampel globale + chiffres clés déjà calculés) puis une Kachel
//  par Abteilung : Ampel, chiffres, décisions ouvertes, « Details ansehen »
//  (l'écran existant de l'Abteilung, rien de neuf).
//  Monté par GfCockpit (view « gfkontrolle ») SEULEMENT si
//  read_from["gf:profil_v2"] = "an" ; AUS : jamais rendu.
// ============================================================
import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { gfAbteilungsKontrolle, NICHT_GEMESSEN } from "../gfKontrolle.js";
import { gfLeitlinienRepository } from "../gfLeitlinien.js";
import GfLeitlinien from "./GfLeitlinien.jsx";

const AMPEL_IC = { rot: "🔴", gelb: "🟡", gruen: "🟢", "": "⚪" };
const AMPEL_KLASSE = { rot: "rot", gelb: "orange", gruen: "gruen", "": "" };

export default function GfKontrolle({ zahlen, file, zusatz = {}, oeffne = () => {}, istErreichbar = () => true, toast = () => {}, nurSteuerung = false }) {
  // gf38 L5 : la Steuerung de la GF (Leitlinien, Schwerpunkte, Schwellen) — lue ici seulement (écran sous interrupteur).
  const qc = useQueryClient();
  const llQ = useQuery({ queryKey: ["gfleitlinien"], queryFn: () => gfLeitlinienRepository.lesen() });
  const steuerung = llQ.data || null;
  const speichern = async (eingabe, opt) => { const r = await gfLeitlinienRepository.speichern(eingabe, opt); qc.invalidateQueries({ queryKey: ["gfleitlinien"] }); return r; };
  const { kacheln, gesamt, gesamtText } = gfAbteilungsKontrolle({ ...((zahlen && zahlen.kachelDaten) || {}), ...zusatz }, file, steuerung);
  const k = (zahlen && zahlen.kennzahlen) || {};
  // gf38 L6 : la vue « Steuerung & Leitlinien » du menu GF — le même écran, seul.
  if (nurSteuerung) return <div className="kf-lt ko-schirm" data-anker="gf38.steuerung"><GfLeitlinien stand={steuerung} abteilungen={kacheln} speichern={speichern} toast={toast} /></div>;
  const geld = (w) => (zahlen && (zahlen.geldFehler || zahlen.lohnFehlt)) || w == null ? tt(NICHT_GEMESSEN) : euro(w);
  return (
    <div className="kf-lt ko-schirm" data-anker="gf38.kontrolle">
      <section className="sec" data-anker="gf38.lagebild">
        <div className="sec-h"><span className="sec-n">{secIkone("🧭")}</span>
          <span className="sec-t">{tt("LAGEBILD")} — {AMPEL_IC[gesamt]} {tt(gesamtText)}</span></div>
        <div className="sec-b"><div className="gf-kacheln">
          <div className="kf-item"><b className="kf-item-t">{tt("Gewinn")}</b><div className="gf-kachel-haupt">{geld(k.gewinn)}</div></div>
          <div className="kf-item"><b className="kf-item-t">{tt("Abteilungen: handeln")}</b><div className="gf-kachel-haupt">{kacheln.filter((x) => x.ampel === "rot").length}</div></div>
          <div className="kf-item"><b className="kf-item-t">{tt("Offene Entscheidungen")}</b><div className="gf-kachel-haupt">{Array.isArray(file) ? file.length : tt(NICHT_GEMESSEN)}</div></div>
        </div></div>
      </section>
      <section className="sec" data-anker="gf38.abteilungen">
        <div className="sec-h"><span className="sec-n">{secIkone("🏢")}</span>
          <span className="sec-t">{tt("ABTEILUNGEN IM BLICK")}</span></div>
        <div className="sec-b"><div className="gf-kacheln">
          {kacheln.map((c) => {
            const offen = c.view && istErreichbar(c.view);
            return (
              <div key={c.rolle} className={"kf-item " + AMPEL_KLASSE[c.ampel]} data-rolle={c.rolle} data-ampel={c.ampel || "ungemessen"}>
                <div className="kf-item-h"><b className="kf-item-t">{AMPEL_IC[c.ampel]} {c.ic} {tt(c.titel)}</b></div>
                <div className="gf-kachel-haupt">{c.haupt}</div>
                <div className="kf-item-z gf-kachel-metriken">
                  {c.metriken.map((m, i) => (
                    <span key={i} className={"gf-metrik" + (m.alarm ? " alarm" : "")}>{m.alarm ? "⚠ " : "• "}{tt(m.label)}: <b>{m.wert}</b></span>))}
                  <span className="gf-metrik">• {tt("Offene Entscheidungen")}: <b>{c.entscheidungenGelesen ? c.entscheidungenOffen : tt(NICHT_GEMESSEN)}</b></span>
                </div>
                {c.schwerpunkt && <span className="kf-chip">{tt("Schwerpunkt")}</span>}
                {offen && <button type="button" className="btn ghost" onClick={() => oeffne(c.view)}>{tt("Details ansehen")}</button>}
              </div>
            );
          })}
        </div></div>
      </section>
      <GfLeitlinien stand={steuerung} abteilungen={kacheln} speichern={speichern} toast={toast} />
    </div>
  );
}
