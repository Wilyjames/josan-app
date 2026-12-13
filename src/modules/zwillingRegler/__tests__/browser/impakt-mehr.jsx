/* eslint-disable react-refresh/only-export-components -- scène de banc, jamais servie en HMR */
// ============================================================
//  J2 · 13.12.2026 (tableau C l. 201) — SCÈNE : le VRAI ImpaktVorschau des trois formulaires ajoutés (Bett zuweisen,
//  Fahrt bearbeiten, Einweisung), clé zwilling:impakt_mehr_1213 AN, aucun réseau. ?dark=1 · ?auf=1 (volets ouverts).
//  DONNÉES INVENTÉES.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import ImpaktVorschau from "../../etape5/ImpaktVorschau.jsx";

const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
_readFromFuerBank({ "zwilling:impakt_mehr_1213": "an" });
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
const FAHRT = { id: "fg1", datum: "2026-12-15", baustelle: "Nordring", abfahrtZeit: "05:30", abfahrtOrt: "Depot", fahrzeugId: "v1",
  fahrer: { name: "Fahrer F" }, mitfahrer: [{ name: "Muster Anna" }, { name: "Beispiel Ben" }] };
const Feld = ({ titel, children }) => <section style={{ margin: "0 0 20px" }}><h3 style={{ margin: "0 0 6px" }}>{titel}</h3>{children}</section>;
createRoot(document.getElementById("root")).render(
  <div className="app-bg" style={{ padding: 16 }}>
    <Feld titel="Unterkunft · 3 zuweisen"><ImpaktVorschau geste="bett_zuweisen" lektionen={[]} welt={null} profil=""
      daten={{ haus: { name: "Haus Muster", freiMin: 2 }, personen: [{ name: "Muster Anna" }, { name: "Beispiel Ben" }, { name: "Probe Carla" }], baustelle: "Nordring" }} /></Feld>
    <Feld titel="Fahrgemeinschaft · Speichern"><ImpaktVorschau geste="fahrt_aendern" lektionen={[]} welt={null} profil=""
      daten={{ fahrt: FAHRT, neu: { ...FAHRT, abfahrtZeit: "05:00", plaetze: "2", fahrzeugId: "privat" } }} /></Feld>
    <Feld titel="Schicht-Detail · Einweisung"><ImpaktVorschau geste="einweisung" lektionen={[]} welt={null} profil=""
      daten={{ einweisung: { pflicht: false, status: "zu_tun" }, schicht: { baustelle: "Nordring", datum: "2026-12-15", von: "22:00", bis: "06:00" } }} /></Feld>
  </div>);
setTimeout(() => {
  if (q.get("auf") === "1") document.querySelectorAll("details.ziv,details").forEach((d) => { d.open = true; });
  setTimeout(() => { window.__seite = document.documentElement.scrollWidth; window.__bereit = true; }, 300);
}, 800);
