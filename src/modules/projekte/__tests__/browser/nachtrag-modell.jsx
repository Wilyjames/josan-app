// ============================================================
//  M11 · NACHTRAG-MODELL-1203 / PROJEKT-FORMAT-1204 — SCÈNE DU BANC NAVIGATEUR (nachtrag-modell-format-1204-browser.test.js).
//  Le VRAI NachtragModellPanel (les vues du modèle : Cockpit, Alarm-Zentrale, Nachträge, NT-Antrag, Los, LV, Parameter)
//  sous la VRAIE feuille, dans la coque .shell de la prod. Données INVENTÉES (jeu T51 : 4 Lose × 17 positions, LN,
//  factures, registre) à la forme d'un projet Offenbach — aucun nom, aucun montant réel. Aucun réseau.
//  ?v=cockpit|alarm|nachtraege|antrag|los:los_011|lv|parameter   ?dark=1
//  NM 14.12 : <main> en largeur pleine — dans une grille, ses marges auto (≥ 1900 px) le rétrécissaient à son contenu, ce que la prod
//  (page Projekte pleine largeur) ne fait pas ; la colonne vide de gauche est la place du menu (--side-w), comme en prod.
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
const karte = { "projekte:nachtrag_tracker": "an", "projekte:nachtrag_modell_1203": "an", ...(q.get("p13") === "1" ? { "projekte:nachtrag_premium_1213": "an" } : {}) };   // NM 14.12 : ?p13=1 allume la clé premium
// NM 14.12 : ?rolle= — les droits RÉELS par défaut (rechteDienst) des profils qui voient Projekte ; absent = chefin (hier)
const RECHTE = { chefin: [1, 1, 1, 1], master: [1, 1, 1, 1], projektmanager: [1, 1, 0, 0], statistiker: [1, 0, 0, 0], teamleiter: [0, 0, 0, 0], lnb: [0, 0, 0, 0] };
const rolle = RECHTE[q.get("rolle")] ? q.get("rolle") : "chefin"; const [rD, rN, rE, rL] = RECHTE[rolle].map(Boolean);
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
  <div className="app-bg"><div className="shell"><div aria-hidden="true" /><main className="content" style={{ width: "100%", boxSizing: "border-box" }}>
    <QueryClientProvider client={queryClient}>
      <NachtragModellPanel projekt={p} darf={rD} darfNachtrag={rN} darfEntscheiden={rE} darfLeitung={rL} drole={rolle} ansichtStart={q.get("v") || "cockpit"} toast={() => {}} />
    </QueryClientProvider>
  </main></div></div>);
