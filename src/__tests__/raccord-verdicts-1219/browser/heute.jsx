// ============================================================
//  V2-RACCORD · VERDICTS DES CLÉS (19.12) — SCÈNE fix:zeit_berlin_ma_1218 : le VRAI Heute du Mitarbeiter
//  (ma-design/MaHeute.jsx, seed de DEV vorschau/heuteSeed.js, données INVENTÉES) sous la VRAIE feuille, aucun réseau.
//  ?an=1 : clé AN · ?dark=1 : sombre · ?m=vor|laeuft|frei.
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { css } from "../../../styles.js";
import { setDemo } from "../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import MaHeute from "../../../modules/ma-design/MaHeute.jsx";
import { heuteSeed } from "../../../modules/ma-design/vorschau/heuteSeed.js";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
const karte = { "tagesbericht:modul": "an", ...(q.get("an") === "1" ? { "fix:zeit_berlin_ma_1218": "an" } : {}) };
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const seed = heuteSeed(q.get("m") || "vor");
const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
qc.setQueryData(["sonstige_antraege", "uebersicht"], { checkins: seed.checkins || [] }); qc.setQueryData(["sonstige_antraege", "papierkorb"], []); qc.setQueryData(["fahrgemeinschaft", "bestaetigt"], []);
createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={qc}>
    <div className="app-bg"><div className="maapp"><div className="macontent" data-ma-tab="heute"><div><MaHeute {...seed.props} /></div></div></div></div>
  </QueryClientProvider>);
setTimeout(() => { window.__bereit = true; }, 600);
