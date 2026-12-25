// 25.12.2026 — ordre du Chef : « aucune fonction sans écran ». Les durées de conservation (lib/aufbewahrung.js, 01.10.2026) n'avaient pas d'écran.
// Lecture seule : aucun bouton, aucun champ, rien n'est écrit et rien ne s'efface. Clé stammdaten:aufbewahrung_1225.
import { tt } from "../../i18n.js";
import { aufbewahrungZeilen } from "./aufbewahrung1225.js";
import "./aufbewahrungLesen.css";

const BEGINN = { jahresende: "Eine Frist beginnt am Ende des Jahres, aus dem die Unterlage ist.", dokumentdatum: "Eine Frist beginnt am Datum der Unterlage." };

export default function AufbewahrungLesen({ sd }) {
  const { zeilen, offen, beginn, satz } = aufbewahrungZeilen(sd);
  return (<div className="aufb" data-anker="stammdaten.aufbewahrung">
    <p className="aufb-satz"><b>{tt(satz)}</b> {tt("Was jemand in den Papierkorb legt, kommt nach 30 Tagen ins Archiv und bleibt erhalten.")}</p>
    <ul className="aufb-liste">{zeilen.map((z) => <li key={z.id} data-wert={z.jahre ?? ""}><span><i aria-hidden="true">{z.ic}</i> {tt(z.name)}</span>
      {z.jahre == null ? <em>{tt("Keine Frist festgelegt")}</em> : <b>{z.jahre} {tt(z.jahre === 1 ? "Jahr" : "Jahre")}</b>}</li>)}</ul>
    <div className="hint">{offen ? `${offen} ${tt("von")} ${zeilen.length} ${tt("Arten von Unterlagen haben noch keine Frist. Ohne Frist bleibt alles unverändert erhalten.")} ` : ""}{offen < zeilen.length ? tt(BEGINN[beginn] || BEGINN.jahresende) : ""}</div>
  </div>);
}
