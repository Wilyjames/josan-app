// ============================================================
//  NETZ · SCÈNE DU BANC NAVIGATEUR « Alles auf Stufe 3 außer Lohn und Geld » (netz-stufe3-vorschlag-1204-browser.test.js ;
//  M10-A3, 04.12, lot T14). La VRAIE carte sous la vraie feuille, dépôts simulés (aucun réseau). DONNÉES INVENTÉES (ids
//  du catalogue du jumeau, aucun nom de personne, aucune paie). ?dark=1 : html[data-theme=dark].
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import Stufe3VorschlagKarte from "../../components/Stufe3VorschlagKarte.jsx";
import E1 from "../fixtures/e1-ablaufvorlagen-staging.json";   // M40-T14F (fusion, porte visuelle) : les modèles tels que le Cockpit les passe (noms, titres d'étape ; lecture seule staging du 28.11, aucune personne)
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";

const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
// la carte des clés de PROD (porte visuelle 04.12) + la clé du lot
schalterLeserSetzen(() => ({ "tagesbericht:modul": "an", "tagesbericht:netz": "an", "ui:entete_alle_1123": "an", "ui:entete_modell_1123": "an", "ln:struktur_1203": "an",
  "ui:zentrale_kopf": "an", "netz:stufe3_vorschlag_1204": "an" }));
const z = (art, element, aktion, von) => ({ art, element, aktion, von, auf: 3 });
const AEND = [z("ablauf", "problem_baustelle", "alle", 2), z("schritt", "abwesenheit_ersatz#2", "alle", 1), z("schritt", "fahrzeug_schaden#2", "weitergeben", 1),
  z("signal", "glocke:fahrgemeinschaft_fahrzeug_problem", "erinnern", 2)];   // M40-T14F : une vraie Glocke (GLOCKE_TEXT), plus un id de test à l'écran
const P = { an: true, version: 12, stand: "a".repeat(32), stufen: AEND.map(({ art, element, aktion }) => ({ art, element, aktion, stufe: 3 })), aenderungen: AEND,
  bleibt: [{ art: "schritt", element: "abwesenheit_ersatz#1", aktion: "alle", stufe: 1, grund: "lohn" }, { art: "schritt", element: "mietmaterial#2", aktion: "weitergeben", stufe: 1, grund: "geld" },
    { art: "ablauf", element: "vorschuss", aktion: "erinnern", stufe: 0, grund: "aus" }, { art: "signal", element: null, aktion: "alle", stufe: 1, grund: "kennung" }],
  zaehlung: { schritte: 251, lohn: 31, geld: 76, kunde: 0, neu: 2, frei: 142, jetzt_3: 138, frei_unter_3: 4 },
  grundeinstellung: { stufe_max: 3, stufen_standard: { starten: 3, schliessen: 3, weitergeben: 3, erinnern: 3 }, testmodus: false },
  schalter: { paie_schritt: true, geld_stufe1: true, kunde_stufe3: false }, letzte: null };
const teil = (n) => ({ ausgefuehrt: n, vorgeschlagen: 3, mit_einspruch: 0, sofort: n, simuliert: 0, wuerde_vorgeschlagen: 0, gelaeutet: 2, wuerde_laeuten: 0,
  glocken: { gesamt: 2, pro_palier: { 1: 2, 2: 0, 3: 0, 4: 0 }, pro_funktion: {} }, schritte: { auto_geschlossen: n, offen_am_ende: 1, ueberfaellig_am_ende: 0 },
  blockiert: { aus: 0, schutz: 3, einspruch: 0, kein_empfaenger: 0, gekappt: 0, pro_empfaenger: 0 }, dauer: { mittel_stunden: 9.5, pro_funktion: {} } });
const SIM = { von: "2026-11-06", stichtag: "2026-12-04", alt: teil(10), neu: teil(17), stufen: { hoch: [1, 2, 3, 4], runter: [], geschuetzt: [] }, geaendert: [1, 2, 3, 4] };
const VERLAUF = { einstellungen: { version: 12, werte: {} }, stufen: AEND.map(({ art, element, aktion, von }) => ({ art, element, aktion, stufe: von })),
  stand: "b".repeat(32), tage: 28, stichtag: "2026-12-04" };
window.__rufe = [];
const ruf = (n, r) => { window.__rufe.push(n); return r; };
const repo = { lesen: async () => ruf("netz_stufe3_vorschlag", P), uebernehmen: async () => ruf("netz_stufe3_vorschlag_uebernehmen", { version: 13 }), klassen: async () => ({}) };
const steuerungRepo = { verlauf: async () => ruf("netz_zwilling_verlauf", VERLAUF), simulationMelden: async () => ruf("netz_steuerung_simulation_melden", { simulation_id: "s-1" }),
  zurueck: async () => ruf("netz_steuerung_zurueck", { version: 14 }) };
const simulieren = async () => ({ ergebnis: SIM });
const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);
createRoot(document.getElementById("root")).render(
  <main className="content app-bg"><div className="tb-modul" data-anker="tagesbericht.team">
    <Stufe3VorschlagKarte modelle={E1.modelle} repo={repo} steuerungRepo={steuerungRepo} simulieren={simulieren} />
  </div></main>
);
