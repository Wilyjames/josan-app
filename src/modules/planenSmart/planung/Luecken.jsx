// S6-PLANEN (V5 §7.4.3) — sous le chiffre du bandeau : ce qui manque, qui le saisit, le geste.
import { useState } from "react";
import { tt } from "../../../i18n.js";
import BitteKarte from "../gemeinsam/BitteKarte.jsx";
import { unklarGruppen, istLuecken } from "./luecken.js";
import "./planungSmart.css";

export function UnklarGruppen({ faelle = [], onAdressen = null }) {
  const g = unklarGruppen(faelle);
  if (!g.length) return null;
  return (
    <div className="ps-luecken" data-anker="planung.unklar-gruppen">
      {g.map((x) => (
        <div key={x.key} className="ps-luecke" data-anker={`planung.unklar-${x.key}`}>
          <b>{tt(x.was)}</b>
          <span className="ps-wer">{tt("Zuständig")}: {tt(x.wer)}</span>
          <p className="ps-satz">{x.key === "baustelle" ? x.orte.join(", ") : x.namen.join(", ")}</p>
        </div>
      ))}
      {onAdressen ? <button type="button" className="pa2-btn" data-anker="planung.unklar-adressen" onClick={onAdressen}>{tt("Adressen eintragen")}</button> : null}
    </div>
  );
}

export function IstLuecken({ einsaetze = [], ist = null, maIdVon, nurLesen = false, jetztMs: jetztFest = null, montag = null, befund = null, stellen = undefined }) {
  const [montiert] = useState(() => Date.now()), jetztMs = jetztFest ?? montiert;
  const l = istLuecken({ einsaetze, ist, maIdVon, jetztMs, montag, befund });
  if (!l.gelesen) return <p className="ps-satz ps-offen" data-anker="planung.ist-luecken">{tt("Die Ist-Zeiten sind noch nicht gelesen.")}</p>;
  return (
    <div className="ps-luecken" data-anker="planung.ist-luecken">
      <p className="ps-satz ps-klar">
        {l.fehlt ? `${l.fehlt} ${l.fehlt === 1 ? tt("beendete Schicht hat") : tt("beendete Schichten haben")} ${tt("keine Ist-Zeiten.")}` : l.ohneUhr ? "" : tt("Zu jeder beendeten Schicht sind die Ist-Zeiten da.")}
        {l.kommt ? ` ${l.kommt} ${l.kommt === 1 ? tt("Schicht ist") : tt("Schichten sind")} ${tt("noch nicht zu Ende.")}` : ""}
        {l.ohneUhr ? ` ${l.ohneUhr} ${tt("ohne lesbare Uhrzeit im Plan.")}` : ""}
      </p>
      {l.fehlt ? (<>
        <span className="ps-wer">{tt("Zuständig")}: {tt("die eingesetzten Personen, danach Lohn")}</span>
        <p className="ps-satz">{l.personen.map((p) => `${p.name} (${p.schichten.length})`).join(", ")}</p>
        <BitteKarte art="ist" personen={l.personen} nurLesen={nurLesen} jetzt={() => jetztMs} {...(stellen ? { stellen } : {})} />
      </>) : null}
    </div>
  );
}
