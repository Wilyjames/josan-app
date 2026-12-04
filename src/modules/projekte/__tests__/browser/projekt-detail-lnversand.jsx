/* eslint-disable react-refresh/only-export-components -- scène de banc, jamais servie en HMR */
// ============================================================
//  M12 (04.12) HOTFIX PROJEKT-FORMAT · scène du banc navigateur : le détail d'un projet (en-tête chiffré, « Machbarkeit
//  prüfen », « LN-Modus »), dans la coque du bureau, feuilles RÉELLES (styles.js), mode démo (aucun réseau).
//  DONNÉES INVENTÉES (« Projekt Muster », aucun client réel). ?theme=dark · ?budget=0 (Kein Budget gesetzt).
//  LN-Versand : clés forcées AN ici ; les tables ln_mail_* viennent de lnVersandFixtur.json (lnMailLadenErsetzen), aucun réseau.
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { queryClient } from "../../../../data/queryClient.js";
import { PROJEKTE_QK } from "../../repository.js";
import { lnProjektBueroSetzen } from "../../../ln/projektBuero.js";
import { lnMailSetzen, lnMailLadenErsetzen } from "../../lnVersand/lnVersandDaten.js";
import FIX from "./lnVersandFixtur.json";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import ProjekteBereich from "../../components/ProjekteBereich.jsx";

setDemo(true);
lnProjektBueroSetzen(true); lnMailSetzen(true);
lnMailLadenErsetzen(async () => ({ absender: FIX.ln_mail_absender, einstellungen: FIX.ln_mail_einstellungen, versand: FIX.ln_mail_versand,
  versandLn: FIX.ln_mail_versand_ln, eingang: FIX.ln_mail_eingang, verlauf: FIX.ln_mail_einstellungen_verlauf, verpasst: FIX.ln_mail_termin_lauf }));
_readFromFuerBank({ "ln:mail_ms_1203": "an", "ln:projekt_buero_1203": "an", "auth:einladung_ms_1203": "an" });
const q = new URLSearchParams(location.search);
document.documentElement.dataset.theme = q.get("theme") === "dark" ? "dark" : "light";
const ohneBudget = q.get("budget") === "0";
const P = { id: "p-muster", titel: "Projekt Muster", kunde: "Musterkunde", pnr: "P-0001", anrs: ["A-1001", "A-1002"], ln_modus: "infrago_buero", ort: "Kaiserlei",
  budget: ohneBudget ? {} : { gesamt: 25000 }, baustellen: [], zeitraum: { von: "2026-12-01", bis: "2027-03-31" } };
queryClient.setQueryDefaults(PROJEKTE_QK, { staleTime: Infinity });
queryClient.setQueryData(PROJEKTE_QK, { projekte: [P], nachtraege: [], kataloge: {} });

function Buehne() {
  return (
    <div className="app-bg" style={{ minHeight: "100vh" }}><div className="content" style={{ maxWidth: 1180, margin: "0 auto", padding: "16px" }}>
      <QueryClientProvider client={queryClient}><ProjekteBereich data={{ weeks: [] }} drole="master" akteur="" toast={() => {}} /></QueryClientProvider>
    </div></div>
  );
}
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
createRoot(document.getElementById("root")).render(<Buehne />);
