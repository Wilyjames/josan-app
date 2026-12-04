// ============================================================
//  M11 · PROJEKT-FORMAT-1204 — SCÈNE DU BANC NAVIGATEUR (projekt-format-1204-browser.test.js).
//  Le VRAI écran Projekte (ProjekteBereich) sous la VRAIE feuille de l'app, données INVENTÉES (jeu T51), aucun réseau.
//  ?p=p-t51   le projet aux 4 Lose, avec Soll/Preis/Ist et un registre de Nachträge ;  ?p=p-leer  le projet sans rien.
//  ?dark=1    html[data-theme=dark].  Le registre du Tracker est allumé (projekte:nachtrag_tracker), le modèle éteint.
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { queryClient } from "../../../../data/queryClient.js";
import { PROJEKTE_QK } from "../../repository.js";
import ProjekteBereich from "../../components/ProjekteBereich.jsx";
import { vierLose, register } from "../fixtures/t51-vier-lose.js";

const q = new URLSearchParams(location.search);
const karte = { "projekte:nachtrag_tracker": "an" };
setDemo(true);
schalterLeserSetzen(() => karte);
_readFromFuerBank(karte);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
try { localStorage.clear(); } catch { /* */ }
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

const CODES = ["100", "150", "175", "200", "225", "250"];   // les codes de fonction (fnCode) de la grille
const voll = { ...vierLose(), mwstSatz: 0.19, budget: { gesamt: 250000 }, sollPersonal: "6 (erfunden)", anforderungen: "Nachtschicht (erfunden)",
  sollStunden: Object.fromEntries(CODES.map((c, i) => [c, 120 + i * 40])), preise: { "100": 48.5, "175": 52 },
  istKorrektur: { "150": 210 } };
const leer = { id: "p-leer", titel: "Projekt ohne Nachträge (erfunden)", kunde: "Kunde Y (erfunden)", budget: {}, baustellen: [], anrs: [] };
queryClient.setQueryData(PROJEKTE_QK, { projekte: [voll, leer], nachtraege: register(), kataloge: { "Kunde X (erfunden)": { "150": 45, "200": 61.25 } } });
createRoot(document.getElementById("root")).render(
  // la coque de la prod : .shell = colonne de navigation (var(--side-w)) + main.content ; la colonne reste vide ici
  <div className="app-bg"><div className="shell"><div aria-hidden="true" /><main className="content" data-bank-projekt={q.get("p") || "p-t51"}>
    <QueryClientProvider client={queryClient}><ProjekteBereich data={{ weeks: [] }} drole="master" akteur="Test (erfunden)" toast={() => {}} /></QueryClientProvider>
  </main></div></div>);
