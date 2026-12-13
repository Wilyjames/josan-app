// ============================================================
//  Z1 · F5b (13.12.2026) — SCÈNE « les comportements du chapitre 6, suite » (captures 390/1440, clair/sombre).
//  DONNÉES INVENTÉES, aucun réseau, aucune personne réelle. ?m=<module>  ?dark=1  ?an=0 (clé éteinte : rien)
//  Les VRAIES règles (verhalten/*.js) et le VRAI panneau (ZwillingBefund) sous la VRAIE feuille de l'app.
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import ZwillingBefund from "../../verhalten/ZwillingBefund.jsx";
import { SZENEN } from "./f5b-szenen.js";
import "../../../kraftstoff/kf-design-1211.css";   // la feuille du module Kraftstoff (scène kraftstoff : la ligne dans la propre demande)

const q = new URLSearchParams(location.search);
const an = q.get("an") !== "0";
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
_readFromFuerBank({ "zwilling:modul_band_1213": "an", ...(an ? { "zwilling:modul_verhalten_1213": "an" } : {}) });
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

const szene = SZENEN[q.get("m") || "wa"] || [];
createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={new QueryClient()}>
    <div className="shell">
      <aside className="side no-print" aria-label="Menü (Attrappe)" />
      <main className="main"><div className="content">
        {szene.map((x, i) => (x.el ? <div key={i}>{x.el}</div> : <ZwillingBefund key={i} rechne={x.rechne} daten={x.daten} ueber={x.ueber} anker={x.anker || "zwilling.szene"} />))}
      </div></main>
    </div>
  </QueryClientProvider>,
);
