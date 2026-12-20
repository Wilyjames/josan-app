// ============================================================
//  AUTO-1214 · SCÈNE DU BANC NAVIGATEUR des deux cartes de l'autopilote (autopilot-karten-1214-browser.test.js).
//  ?an=1 : ce que le serveur rend clé zwilling:autopilot_1214 « an » — AutopilotKarte reçoit `autopilot` (cockpitSicht) et
//  AutopilotNurTitel reçoit `schritte_nur_titel` (20261214120300). Sans ?an : clé AUS — les deux props absentes, comme en prod.
//  ?leer=1 (avec ?an=1) : clé AN, mais aucune étape paie/geld servie à mes profils. ?dark=1 : sombre. DONNÉES INVENTÉES.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import AutopilotKarte from "../../components/AutopilotKarte.jsx";
import AutopilotNurTitel from "../../components/AutopilotNurTitel.jsx";

const q = new URLSearchParams(location.search);
const an = q.get("an") === "1";
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const AUTOPILOT = an ? { automatisch: 114, warten: 9, einspruch: 2, stunden: 24 } : null;
const SCHRITTE = an && q.get("leer") !== "1" ? [
  { schluessel: "a1", name: "Urlaubsantrag", nr: 3, anzahl: 3, titel: "Lohn vormerken", klasse: "paie" },
  { schluessel: "a2", name: "Krankmeldung", nr: 4, anzahl: 4, titel: "Entgeltfortzahlung prüfen", klasse: "paie" },
  { schluessel: "a3", name: "Kraftstoff", nr: 2, anzahl: 3, titel: "Rückzahlung freigeben", klasse: "geld" },
] : null;
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
createRoot(document.getElementById("root")).render(
  <main className="content" data-szene="bereit">
    <section data-szene="cockpit"><AutopilotKarte autopilot={AUTOPILOT} /></section>
    <section data-szene="mein-zwilling"><AutopilotNurTitel schritte={SCHRITTE} /></section>
  </main>
);
