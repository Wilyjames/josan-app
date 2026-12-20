// ============================================================
//  NETZ · SCÈNE DU BANC NAVIGATEUR mission20-stufe3-aktiv-1206-browser.test.js (M3-RV, 06.12, Mission 20) : la VRAIE carte
//  Stufe3VorschlagKarte sous la vraie feuille, décision EN VIGUEUR et rien de neu (l'état « aktiv » que mesurait l'ancien
//  netz-paie-schritt-1204-browser.test.js). Dépôts simulés (aucun réseau). DONNÉES INVENTÉES (ids du catalogue du jumeau,
//  aucun nom de personne, aucune paie). ?dark=1 : html[data-theme=dark].
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import Stufe3VorschlagKarte from "../../components/Stufe3VorschlagKarte.jsx";
import E1 from "../fixtures/e1-ablaufvorlagen-staging.json";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";

const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
// la carte des clés de PROD (porte visuelle 04.12, comme browser/stufe3-vorschlag.jsx) + la clé du lot
schalterLeserSetzen(() => ({ "tagesbericht:modul": "an", "tagesbericht:netz": "an", "ui:entete_alle_1123": "an", "ui:entete_modell_1123": "an", "ln:struktur_1203": "an",
  "ui:zentrale_kopf": "an", "netz:stufe3_vorschlag_1204": "an" }));
const P = { an: true, version: 13, stand: "c".repeat(32), stufen: [], aenderungen: [],
  bleibt: [{ art: "schritt", element: "abwesenheit_ersatz#1", aktion: "alle", stufe: 1, grund: "lohn" }, { art: "schritt", element: "mietmaterial#2", aktion: "weitergeben", stufe: 1, grund: "geld" },
    { art: "ablauf", element: "vorschuss", aktion: "erinnern", stufe: 0, grund: "aus" }, { art: "signal", element: null, aktion: "alle", stufe: 1, grund: "kennung" }],
  zaehlung: { schritte: 251, lohn: 31, geld: 76, kunde: 0, neu: 2, frei: 142, jetzt_3: 142, frei_unter_3: 0 },
  grundeinstellung: { stufe_max: 3, stufen_standard: { starten: 3, schliessen: 3, weitergeben: 3, erinnern: 3 }, testmodus: false },
  schalter: { paie_schritt: true, geld_stufe1: true, kunde_stufe3: false }, letzte: { version: 13, vorher: 12, gilt: true } };
window.__rufe = [];
const ruf = (n, r) => { window.__rufe.push(n); return r; };
let gelesen = 0;
const repo = {
  lesen: async () => ruf("netz_stufe3_vorschlag", gelesen++ === 0 ? P : { ...P, version: 14, letzte: { version: 14, vorher: 13, gilt: false } }),
  uebernehmen: async () => ruf("netz_stufe3_vorschlag_uebernehmen", { version: 14 }),
  klassen: async () => ({}),
  zuruecksetzen: async () => ruf("netz_stufe3_vorschlag_zuruecksetzen", { version: 14 }),
};
const steuerungRepo = { verlauf: async () => ruf("netz_zwilling_verlauf", null), simulationMelden: async () => ruf("netz_steuerung_simulation_melden", null),
  zurueck: async () => ruf("netz_steuerung_zurueck", null) };
const simulieren = async () => ({ ergebnis: null });
const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);
createRoot(document.getElementById("root")).render(
  <main className="content app-bg"><div className="tb-modul" data-anker="tagesbericht.team">
    <Stufe3VorschlagKarte modelle={E1.modelle} repo={repo} steuerungRepo={steuerungRepo} simulieren={simulieren} />
  </div></main>
);
