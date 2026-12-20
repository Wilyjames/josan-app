// ============================================================
//  NETZ · SCÈNE DU BANC NAVIGATEUR « Q-E anlegen » (netz-qe-saisie-320-browser.test.js ; M9, 02.12).
//  Le VRAI onglet « Abläufe » (AblaufVerwaltung) avec le bouton (clé netz:qe_saisie_1202 « an »), sous la VRAIE feuille de l'app,
//  dans le cadre de l'équipe (.tb-modul). Dépôts simulés, aucun réseau. La réponse simulée saute une Aufgabe (« Bitte prüfen »).
//  DONNÉES INVENTÉES.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import AblaufVerwaltung from "../../components/AblaufVerwaltung.jsx";

schalterLeserSetzen(() => ({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "netz:qe_saisie_1202": "an" }));
const F = [{ id: "projekt_altlasten_steuer", name: "Projektmanagement, Altlasten & Steuern" }, { id: "ausschreibung_qm", name: "Ausschreibungen & Qualitätsmanagement" }];
const M = [{ id: "jahresabschluss", name: "Jahresabschluss mit Steuerberater und Bilanz", version: 2,
  schritte: [{ nr: 1, funktion_id: "projekt_altlasten_steuer", titel: "Unterlagen", frist_werktage: 3 }, { nr: 2, funktion_id: "ausschreibung_qm", titel: "Prüfen", frist_werktage: 2 }] }];
window.__aufrufe = 0;
const repo = {
  lesen: async () => M,
  qeAnlegen: async () => { window.__aufrufe += 1; return { aufgaben: { neu: 11, schon_da: 1 }, fristen: { neu: 0, schon_da: 0, fristen_aus: 5 },
    ablaeufe: { neu: 5, schon_da: 0 }, ergaenzt: { neu: 3, schon_da: 0 }, offen: [] }; },
};
const stamm = { stammLesen: async () => ({ funktionen: F }) };
const gesten = { liste: async () => ({ ketten: [] }) };

const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);

createRoot(document.getElementById("root")).render(
  <main className="content">
    <div className="tb-modul" data-anker="tagesbericht.team">
      <AblaufVerwaltung repo={repo} stamm={stamm} gesten={gesten} ich={{ name: "Leitung", drole: "chefin" }} netz={false} leitstand={false} />
    </div>
  </main>
);
