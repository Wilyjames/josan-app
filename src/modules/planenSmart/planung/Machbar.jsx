// S6-PLANEN — ce que la règle du Planspiel dit, à l'écran : une phrase de tête, « Noch zu bestätigen », et qui ne peut pas venir.
import { useContext } from "react";
import { tt } from "../../../i18n.js";
import { BettZiel } from "./bettZiel.js";
import { zuBestaetigen, vorschlagGruende, uebergangenText, UEBERGANGEN } from "../../../lib/planung/wochenVorschlag.js";
import "./planungSmart.css";

/** Une fois par brouillon : ce qui a été jugé, ou ce qui manque pour le juger. */
export function MachbarKopf({ r = null }) {
  if (!r || r.machbarGelesen == null) return null;
  const fehlt = r.machbarGelesen ? r.nichtGelesen || [] : ["Fahrzeuge", "Entfernungen", "Unterkünfte"];
  return (
    <p className={"ps-satz" + (fehlt.length ? " ps-offen" : "")} data-anker="planung.machbar">
      {fehlt.length ? `${tt("Noch nicht gelesen")}: ${fehlt.map((x) => tt(x)).join(", ")}. ${tt("Bitte vor dem Übernehmen prüfen.")}`
        : tt("Fahrzeug, Fahrt und Bett sind für jeden Vorschlag geprüft.")}
    </p>
  );
}
export function ZuBestaetigen({ fakten = null, onBett = null }) {
  const vomHost = useContext(BettZiel), zumBett = onBett || vomHost, l = zuBestaetigen(fakten, tt);
  if (!l.length) return null;
  const m = fakten.machbar || { gruende: [] }, bett = !!zumBett && m.gruende.some((g) => g.code === "BETT_BUCHEN");
  return (<>
    <p className="ps-satz ps-offen" data-anker="planung.zu-bestaetigen">{tt(m.nachrang ? "Noch zu tun" : "Noch zu bestätigen")}: {l.join(" · ")}</p>
    {bett ? <button type="button" className="pa2-btn" data-anker="planung.bett-buchen" onClick={() => zumBett()}>{tt("Zur Unterkunft")}</button> : null}
  </>);
}
/** Un candidat du jour : ses km, son lit, son véhicule, puis ce qui reste à confirmer. */
export function KandidatMachbar({ urteil = null, onBett = null }) {
  if (!urteil) return null;
  const gut = vorschlagGruende({ machbar: urteil }, tt).map((g) => g.text).join(" · ");
  return <>{gut ? <p className="ps-satz">{gut}</p> : null}<ZuBestaetigen fakten={{ machbar: urteil }} onBett={onBett} /></>;
}
export function KommtNicht({ namen = [], urteil }) {
  if (!namen.length) return null;
  return (
    <details className="ps-nicht" data-anker="planung.kommt-nicht">
      <summary>{tt("Kann nicht kommen")} ({namen.length})</summary>
      <ul>{namen.map((n) => { const u = urteil(n); return <li key={n}><b>{n}</b>: {uebergangenText({ grund: UEBERGANGEN.MACHBAR, hindernis: u.hindernis, text: u.gruende[0].text, km: u.km }, tt)}</li>; })}</ul>
    </details>
  );
}
