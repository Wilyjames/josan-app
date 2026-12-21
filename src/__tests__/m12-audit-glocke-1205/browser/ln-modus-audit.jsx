/* eslint-disable react-refresh/only-export-components -- scène de banc, jamais servie en HMR */
// ============================================================
//  M12 (05.12) · AUDIT — D6 de M11 (relance M3 08:46Z) : le choix « LN-Modus » VERROUILLÉ (profil sans sonder.vollzugriff)
//  se lisait comme un champ à remplir (fond blanc, encre pleine). Scène : le VRAI ProjekteBereich, cadre de App
//  (.shell > aside.side > main.main > .content), feuille RÉELLE (styles.js), mode démo (aucun réseau), jeu T51 INVENTÉ.
//  ?drole=lnb|master  ?theme=dark|light.  Clés : la carte EXACTE de prod si le banc la pose dans sessionStorage « karte »,
//  sinon les clés de prod qui portent cet écran (en-têtes, ln:projekt_buero_1203, projekte:nachtrag_tracker), à « an ».
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { css } from "../../../styles.js";
import { setDemo } from "../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { schriftAnwenden } from "../../../lib/ui-schrift.js";
import { PROJEKTE_QK } from "../../../modules/projekte/repository.js";
import ProjekteBereich from "../../../modules/projekte/components/ProjekteBereich.jsx";
import { vierLose, register } from "../../../modules/projekte/__tests__/fixtures/t51-vier-lose.js";

setDemo(true);
const karteExakt = () => { try { const k = JSON.parse(sessionStorage.getItem("karte") || "null"); return k && typeof k === "object" ? k : null; } catch { return null; } };
const KARTE = { "ui:entete_modell_1123": "an", "ui:entete_alle_1123": "an", "ln:struktur_1203": "an", "ln:mail_ms_1203": "an", "ui:zentrale_kopf": "an",
  "ln:projekt_buero_1203": "an", "projekte:nachtrag_tracker": "an" };
const karte = karteExakt() || KARTE;
schalterLeserSetzen(() => karte);
_readFromFuerBank(karte);
const q = new URLSearchParams(location.search);
document.documentElement.dataset.theme = q.get("theme") === "dark" ? "dark" : "light";
document.documentElement.dataset.fs = "norm"; schriftAnwenden(document.documentElement, {});
try { localStorage.clear(); } catch { /* */ }
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
queryClient.setQueryData(PROJEKTE_QK, { projekte: [{ ...vierLose(), ln_modus: q.get("modus") === "buero" ? "infrago_buero" : null }], nachtraege: register(), kataloge: {} });
createRoot(document.getElementById("root")).render(
  <div className="shell"><aside className="side no-print" aria-hidden="true" /><main className="main"><div className="content">
    <QueryClientProvider client={queryClient}><ProjekteBereich data={{ weeks: [] }} drole={q.get("drole") || "master"} akteur="Test (erfunden)" toast={() => {}} /></QueryClientProvider>
  </div></main></div>);
