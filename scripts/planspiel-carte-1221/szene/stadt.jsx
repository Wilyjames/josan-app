// K-PLANSPIEL-CARTE · 21.12.2026 — MONTAGE DU COMPOSANT : la couche V2 posée sous la ville du Planspiel
// (src/modules/v2/ansicht/stadt/V2StadtSchicht.jsx), seule, clé concept:v2_ecran_stadt_1217 simulée AN, et
// planspiel:ohne_maquette_1218 + concept:v2_echte_daten_1217 simulées AUS (sinon la couche se retire). Baustellen A · B · C
// INVENTÉES (la couche est « erfunden », sur copie). Aucune requête réseau, rien écrit.
import { createRoot } from "react-dom/client";
import { css } from "/src/styles.js";
import { setDemo } from "/src/lib/storage.js";
import { schalterLeserSetzen } from "/src/lib/schalterKarte.js";
import { _readFromFuerBank } from "/src/data/backendFlag.js";
import IST from "./ist-prod-1219-0050.json";
import ALLE from "./alle-planspiel-cles.json";
import { V2StadtSchicht } from "/src/modules/v2/ansicht/stadt/V2StadtSchicht.jsx";

setDemo(true);
const karte = { ...IST.cles };
for (const k of ALLE) karte[k] = "an";
delete karte["planspiel:ohne_maquette_1218"]; delete karte["concept:v2_echte_daten_1217"]; delete karte["planspiel:innen_projekte_1218"];
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
createRoot(document.getElementById("root")).render(<div className="app-bg"><main className="content" style={{ padding: "1rem" }}><V2StadtSchicht /></main></div>);
