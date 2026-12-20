// ============================================================
//  18.12.2026 · stammdaten:ma_anlage_1218 (AUS) — « + Mitarbeiter » öffnet
//  diesen Entwurf : erst der Name, dann « Anlegen ». Keine Fiche vor einem
//  Namen ; « Abbrechen » lässt nichts zurück (siehe maAnlage.js).
// ============================================================
import { useState } from "react";
import { nameNormal, nameUrteil } from "./maAnlage.js";
import { tt } from "../../i18n.js";

export default function MaEntwurf({ anlegen, abbrechen }) {
  const [name, setName] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  const grund = nameUrteil(name);
  const los = async () => {
    if (grund || laeuft) return;
    setLaeuft(true);
    try { await anlegen(nameNormal(name)); } finally { setLaeuft(false); }
  };
  return (
    <div className="ma-entwurf" data-anker="stamm.ma-entwurf" role="group" aria-label={tt("Neuen Mitarbeiter anlegen")}
      style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center", marginTop: "0.5rem" }}>
      <input className="inp" autoFocus value={name} placeholder={tt("Vor- und Nachname")} aria-label={tt("Name")}
        style={{ flex: "1 1 14rem" }}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") los(); if (e.key === "Escape") abbrechen(); }} />
      <button type="button" className="btn-addp" style={{ width: "auto", marginTop: 0 }} data-anker="stamm.ma-entwurf-anlegen"
        disabled={!!grund || laeuft} title={grund ? tt(grund) : ""} onClick={los}>{laeuft ? "…" : tt("Anlegen")}</button>
      <button type="button" className="btn-ghost sm" data-anker="stamm.ma-entwurf-abbrechen" onClick={abbrechen}>{tt("Abbrechen")}</button>
      <span className="fns" style={{ flexBasis: "100%" }}>{tt("Die Fiche entsteht erst mit dem Namen. Adresse, E-Mail und Geburtstag danach in der Zeile.")}</span>
    </div>
  );
}
