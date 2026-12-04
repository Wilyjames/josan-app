// ============================================================
//  M11 · NACHTRAG-MODELL-1203 / PROJEKT-FORMAT-1204 — SCÈNE DU BANC NAVIGATEUR (nachtrag-modell-format-1204-browser.test.js).
//  Le VRAI NachtragModellPanel (les vues du modèle : Cockpit, Alarm-Zentrale, Nachträge, NT-Antrag, Los, LV, Parameter)
//  sous la VRAIE feuille, dans la coque .shell de la prod. Données INVENTÉES (jeu T51 : 4 Lose × 17 positions, LN,
//  factures, registre) à la forme d'un projet Offenbach — aucun nom, aucun montant réel. Aucun réseau.
//  ?v=cockpit|alarm|nachtraege|antrag|los:los_011|lv|parameter   ?dark=1
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { queryClient } from "../../../../data/queryClient.js";
import NachtragModellPanel from "../../components/NachtragModellPanel.jsx";
import { vierLose, register } from "../fixtures/t51-vier-lose.js";

const q = new URLSearchParams(location.search);
const karte = { "projekte:nachtrag_tracker": "an", "projekte:nachtrag_modell_1203": "an" };
setDemo(true);
schalterLeserSetzen(() => karte);
_readFromFuerBank(karte);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
try { localStorage.clear(); } catch { /* */ }
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

queryClient.setQueryData(["projekte", "lv-rechnungen"], { reg: [], zuordnung: {}, nachtraege: register() });
const p = { ...vierLose(), nachtragModell: true, mwstSatz: 0.19 };
p.vertrag = { auftraggeber: "Kunde X (erfunden)", vergabeNr: "V-0000 (erfunden)", massnahme: "Maßnahme Offenbach (erfunden) — Alle Lose" };
p.lose[0].budgetNetto = 140000; p.lose[0].bestellNr = "B-0000 (erfunden)";
createRoot(document.getElementById("root")).render(
  <div className="app-bg"><div className="shell"><div aria-hidden="true" /><main className="content">
    <QueryClientProvider client={queryClient}>
      <NachtragModellPanel projekt={p} darf darfNachtrag darfEntscheiden darfLeitung drole="chefin" ansichtStart={q.get("v") || "cockpit"} toast={() => {}} />
    </QueryClientProvider>
  </main></div></div>);
