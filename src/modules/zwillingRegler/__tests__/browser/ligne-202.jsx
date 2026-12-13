// ============================================================
//  Z1 · ligne 202 (13.12.2026) — SCÈNE : l'écran gfcockpit (Zahlen-Cockpit) avec la phrase du ch. 6 et le panneau
//  CockpitKette de F5b (monté par App.jsx l.6101, couche Z1L202). DONNÉES INVENTÉES, aucun réseau.
//  ?an=0 (clé zwilling:modul_verhalten_1213 éteinte : « geplant », aucun panneau)   ?dark=1
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import ZwillingModulBand from "../../etape5/ZwillingModulBand.jsx";
import * as ZwVh from "../../f5bAppHosts.js";
import { planWochen } from "../hotfix-regler-1213.welt.js";

const q = new URLSearchParams(location.search);
const an = q.get("an") !== "0";
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
_readFromFuerBank({ "zwilling:modul_band_1213": "an", ...(an ? { "zwilling:modul_verhalten_1213": "an" } : {}) });
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
const HEUTE = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });

createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={new QueryClient()}>
    <div className="app" style={{ padding: "var(--tbd-s4, 16px)", maxWidth: 1400, margin: "0 auto" }}>
      <section data-szene="gfcockpit">
        <ZwillingModulBand view="gfcockpit" drole="chefin" welt={{}} ansichten={["gfcockpit"]} go={() => {}} faelle={[]} jetzt={`${HEUTE}T08:00:00Z`} />
        <ZwVh.CockpitKette akteur="chefin" weeks={planWochen(HEUTE)} lnState={{}} welt={{}} oeffne={() => {}} istErreichbar={() => true} antraege={[]} />
      </section>
    </div>
  </QueryClientProvider>,
);
