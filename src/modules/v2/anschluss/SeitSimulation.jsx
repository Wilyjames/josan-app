// ============================================================
//  V2-MZ · LOT C · D (concept 16.8, E1-398) — le bandeau « Seit der Simulation » des vues réelles Vergleich et Krise.
//  Clé concept:v2_warum_1218 (AUS : null — l'écran d'hier à l'octet). AN : le premier état vu est le point de la
//  simulation ; dès que l'état de l'app change, le bandeau dit ce qui a changé (lignes du tableau 16.8, en nombres), combien
//  d'engagements sont à recalculer et combien RESTENT valables, si les gestes sont suspendus ; « Neuen Stand übernehmen »
//  fait du nouvel état le point de départ. Profil sans droit Plan : rien (même filtre que l'écran, sicht.js).
//  Rien n'est écrit ni envoyé ; aucun nom, aucun lieu, aucun id.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { warumAn } from "../ansicht/warum/schalter.js";
import { aktuellerLeser } from "./sicht.js";
import { seitSimulation } from "./seitSimulation.js";

const anz = (n, ein, viele) => `${n} ${tt(n === 1 ? ein : viele)}`;

/** `stand` : l'état de l'app (useAppStand) ; `L` : le lecteur (useLeser) ; `heute` : le jour du calcul ; `start` : bancs (l'état de la simulation). */
export default function SeitSimulation({ stand, L, heute = "", start = null }) {
  const an = warumAn();
  const [basis, setBasis] = useState(() => (an ? start || stand : null));
  const Lx = L || aktuellerLeser();
  const darf = !!(Lx && Lx.darf && Lx.darf.plan);
  const d = useMemo(() => (an && darf && basis && stand && basis !== stand ? seitSimulation(basis, stand, { heute }) : null), [an, darf, basis, stand, heute]);
  if (!an || !darf) return null;
  if (!basis && stand) { setBasis(stand); return null; }
  if (!d || d.gleich) return null;
  return (
    <div className="v2e-karte" role="status" data-anker="v2.seit-simulation" data-gesten={d.gesten}>
      <p className="v2e-ueber">{tt("Seit der Simulation geändert")}</p>
      {d.quellen.length ? <p className="v2e-leise">{tt("Neu gelesen")}: {d.quellen.map((q) => tt(q)).join(", ")}</p> : null}
      {d.zeilen.length ? (
        <ul className="v2e-stapel" data-seit="zeilen">
          {d.zeilen.map((z) => <li key={z.zeile} data-zeile={z.zeile}><b>{tt(z.aenderung)}</b> · {anz(z.anzahl, "Änderung", "Änderungen")}<br /><small className="v2e-leise">{tt(z.entscheidung)}</small></li>)}
        </ul>
      ) : <p className="v2e-leise">{tt("Neue Version der Quellen, keine geänderte Schicht.")}</p>}
      <p data-seit="bilanz">{tt("Neu zu rechnen")}: <b>{anz(d.neuRechnen, "Einsatz", "Einsätze")}</b> · {tt("gültig geblieben")}: <b>{anz(d.stabil, "Einsatz", "Einsätze")}</b>{d.entfallen ? <> · {tt("entfallen")}: <b>{anz(d.entfallen, "Einsatz", "Einsätze")}</b></> : null}</p>
      {d.nurAnzeige ? <p className="v2e-leise">{tt("Nur Bezeichnungen geändert: Belege und Freigaben bleiben.")}</p> : null}
      {d.gesten === "aussetzen" ? <p className="v2e-leise" data-seit="aussetzen">{tt("Rechte geändert: noch nicht gestartete Gesten sind ausgesetzt, bis die Rechte neu geprüft sind.")}</p> : null}
      <div className="v2e-reihe"><button type="button" className="v2e-knopf" data-klein="" data-geste="v2-seit-uebernehmen" onClick={() => setBasis(stand)}>{tt("Neuen Stand übernehmen")}</button></div>
    </div>
  );
}
