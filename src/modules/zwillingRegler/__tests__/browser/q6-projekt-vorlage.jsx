// ============================================================
//  Z1 · Q6 l.166, reste (13.12.2026) — SCÈNE « Neue Baustelle » übernommen → le VRAI écran Projekte (ProjekteBereich) sous
//  la VRAIE feuille de l'app : le formulaire « Neues Projekt » s'ouvre, von/bis préremplis, la note au-dessus. DONNÉES
//  INVENTÉES, aucun réseau. ?dark=1 · ?an=0 (clé zwilling:q6_konzept_1213 éteinte : l'écran d'hier, rien d'ouvert).
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { queryClient } from "../../../../data/queryClient.js";
import { PROJEKTE_QK } from "../../../projekte/repository.js";
import ProjekteBereich from "../../../projekte/components/ProjekteBereich.jsx";
import { projektVorlageSetzen } from "../../q6/weitere.js";

const q = new URLSearchParams(location.search);
const karte = q.get("an") === "0" ? {} : { "zwilling:q6_konzept_1213": "an" };
setDemo(true);
schalterLeserSetzen(() => karte);
_readFromFuerBank(karte);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
// l'intention, telle que le Regler la note au « Ja, Formular öffnen » (sans nom)
_readFromFuerBank({ "zwilling:q6_konzept_1213": "an" });
projektVorlageSetzen({ woche: "14.12-20.12.26", personen: 3, tage: 2, stunden_je_tag: 8, funktion: "100 SI", schichten: 6 });
_readFromFuerBank(karte);
queryClient.setQueryData(PROJEKTE_QK, { projekte: [{ id: "p1", titel: "Projekt Nord (erfunden)", kunde: "Kunde X (erfunden)", budget: {}, baustellen: [], anrs: [] }], nachtraege: [], kataloge: {} });
createRoot(document.getElementById("root")).render(
  <div className="app-bg"><div className="shell"><div aria-hidden="true" /><main className="content">
    <QueryClientProvider client={queryClient}><ProjekteBereich data={{ weeks: [] }} drole="chefin" akteur="Test (erfunden)" toast={() => {}} /></QueryClientProvider>
  </main></div></div>);
