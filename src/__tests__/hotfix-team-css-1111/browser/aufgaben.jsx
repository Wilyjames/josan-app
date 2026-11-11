// ============================================================
//  HOTFIX-TEAM-CSS (11.11.2026) · scène du banc navigateur : le panneau RÉEL « Aufgaben » de Team
//  (AufgabenPanel, KommRubriken.jsx) dans le cadre de KommTeam (#komm-maquette.teamapp › #app › #left),
//  avec la feuille de l'app (styles.js) et les feuilles du module. Données ERFUNDEN, aucun réseau.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../styles.js";
import "../../../modules/dispoteam/komm/kommRahmen.css";
import { AufgabenPanel } from "../../../modules/dispoteam/komm/KommRubriken.jsx";

const jetzt = Date.now();
const T = (n, titel, x) => ({ id: "T-90" + n, titel, status: "zugewiesen", prioritaet: "normal", gesetztVon: "Bank", besitzerId: null, besitzerRolle: "einsatzleiter", ...x });
const todos = { laedt: false, todoSpeichern: async () => {}, alleTodos: [
  T(0, "Einsatzplan der kommenden Woche prüfen und freigeben"),
  T(1, "Begehung der Baustelle vorbereiten und Unterlagen zusammenstellen", { status: "offen" }),
  T(2, "Schon übernommen", { besitzerId: "k-ich", besitzerName: "Du" }) ] };

const s = document.createElement("style");
s.textContent = css;
document.head.prepend(s);
createRoot(document.getElementById("root")).render(
  <div id="komm-maquette" className="teamapp"><div id="app" className="app" data-view="list"><div id="left">
    <AufgabenPanel todos={todos} ich={{ kontoId: "k-ich", drole: "einsatzleiter", name: "Bank" }} jetzt={jetzt} darfModul go={() => {}} />
  </div></div></div>);
