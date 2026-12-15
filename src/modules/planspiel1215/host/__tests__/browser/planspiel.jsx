// ============================================================
//  PLANSPIEL 1215 · SCÈNE DU BANC NAVIGATEUR (planspiel-1215-browser.test.js). « Mein Zwilling » d'hier remplacé par un
//  bloc témoin (l'écran réel lit le serveur) ; la porte, la ville et la feuille de l'app sont les vraies.
//  ?an=1 : clé AN ; ?p=<profil> : le profil de la connexion ; ?dark=1 : sombre. DONNÉES INVENTÉES (l'Übungswelt de la ville).
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../../styles.js";
import { setDemo } from "../../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../../data/backendFlag.js";
import { mitPlanspiel } from "../../PlanspielTor.jsx";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = q.get("an") === "1" ? { "concept:planspiel_1215": "an" } : {};
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
const Gestern = () => <section className="tb-modul tb-mz" data-anker="mein-zwilling"><h2>Mein digitaler Zwilling</h2><p className="tb-hinweis">Was heute über deine Funktionen bei dir liegt.</p></section>;
// les pas « lus » : inventés (?schritte=0 : aucun ; ?schritte=fehler : lecture en échec)
const SCHRITTE = [{ name: "Wochenplan-Bestätigung", nr: 2, anzahl: 5, titel: "Wochenplan senden", frist: "2026-12-16" }, { name: "Krankmeldung oder Absage", nr: 1, anzahl: 4, titel: "Ersatz vorschlagen", frist: "2026-12-15" }];
const schritteLesen = async () => (q.get("schritte") === "fehler" ? null : q.get("schritte") === "0" ? [] : SCHRITTE);
// les valeurs de la Steuerung : inventées (un Gesamt-Soll de 88 %)
const werteLesen = async () => ({ "soll.gesamt": 88 });
const Tor = mitPlanspiel(Gestern, { akteur: () => ({ name: "Person A", drole: q.get("p") || "einsatzleiter" }), schritteLesen, werteLesen });
createRoot(document.getElementById("root")).render(<div className="app-bg"><main className="content" data-szene="bereit" style={{ padding: 24 }}><Tor /></main></div>);
