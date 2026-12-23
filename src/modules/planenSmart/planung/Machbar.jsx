// S6-PLANEN — ce que la règle du Planspiel dit, à l'écran : une phrase de tête, « Noch zu bestätigen », et qui ne peut pas venir.
import { tt } from "../../../i18n.js";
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
export function ZuBestaetigen({ fakten = null }) {
  const l = zuBestaetigen(fakten, tt);
  return l.length ? <p className="ps-satz ps-offen" data-anker="planung.zu-bestaetigen">{tt("Noch zu bestätigen")}: {l.join(" · ")}</p> : null;
}
/** Un candidat du jour : ses km, son lit, son véhicule, puis ce qui reste à confirmer. */
export function KandidatMachbar({ urteil = null }) {
  if (!urteil) return null;
  const gut = vorschlagGruende({ machbar: urteil }, tt).map((g) => g.text).join(" · ");
  return <>{gut ? <p className="ps-satz">{gut}</p> : null}<ZuBestaetigen fakten={{ machbar: urteil }} /></>;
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
