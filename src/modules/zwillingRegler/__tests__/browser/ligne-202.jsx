// ============================================================
//  Z1 · ligne 202 (13.12.2026) — SCÈNE : l'écran gfcockpit (Zahlen-Cockpit) avec la phrase du ch. 6 et le panneau
//  CockpitKette de F5b (monté par App.jsx l.6101, couche Z1L202). DONNÉES INVENTÉES, aucun réseau.
//  ?an=0 (clé zwilling:modul_verhalten_1213 éteinte : « geplant », aucun panneau)   ?dark=1
//  ?v=abwesenheiten : l'écran Abwesenheiten avec urlaub_wirkung (PersonalZwilling view="urlaubverw", App.jsx l.5839) —
//  personnes et Antrag tirés du plan inventé de la scène (aucun nom réel, aucun montant).
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import ZwillingModulBand from "../../etape5/ZwillingModulBand.jsx";
import * as ZwVh from "../../f5bAppHosts.js";
import { planWochen } from "../hotfix-regler-1213.welt.js";
import { planEinsaetze } from "../../verhalten/PersonalZwilling.jsx";

const q = new URLSearchParams(location.search);
const an = q.get("an") !== "0";
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
_readFromFuerBank({ "zwilling:modul_band_1213": "an", ...(an ? { "zwilling:modul_verhalten_1213": "an" } : {}) });
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
const HEUTE = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
const V = q.get("v") === "abwesenheiten" ? "abwesenheiten" : "gfcockpit";
const WOCHEN = planWochen(HEUTE);
const EINS = planEinsaetze(WOCHEN).filter((e) => e.datum >= HEUTE);
const NAMEN = [...new Set(EINS.map((e) => e.name).filter(Boolean))];
const MA = NAMEN.map((name, i) => ({ id: `m${i}`, name, funktionen: [...new Set(EINS.filter((e) => e.name === name).map((e) => e.funktion).filter(Boolean))] }));
const erster = EINS.find((e) => e.name === NAMEN[0]);
const tage = EINS.filter((e) => e.name === NAMEN[0]).map((e) => e.datum).sort();
const ANTRAEGE = erster ? [
  { id: "a1", typ: "urlaub", maId: "m0", name: NAMEN[0], von: tage[0], bis: tage[Math.min(2, tage.length - 1)], status: "beantragt" },
  ...(NAMEN[1] ? [{ id: "a2", typ: "urlaub", maId: "m1", name: NAMEN[1], von: tage[tage.length - 1], bis: tage[tage.length - 1], status: "beantragt" }] : []),
] : [];

createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={new QueryClient()}>
    <div className="app" style={{ padding: "var(--tbd-s4, 16px)", maxWidth: 1400, margin: "0 auto" }}>
      {V === "gfcockpit" ? <section data-szene="gfcockpit">
        <ZwillingModulBand view="gfcockpit" drole="chefin" welt={{}} ansichten={["gfcockpit"]} go={() => {}} faelle={[]} jetzt={`${HEUTE}T08:00:00Z`} />
        <ZwVh.CockpitKette akteur="chefin" weeks={WOCHEN} lnState={{}} welt={{}} oeffne={() => {}} istErreichbar={() => true} antraege={[]} />
      </section> : <section data-szene="abwesenheiten">
        <ZwillingModulBand view="abwesenheiten" drole="chefin" welt={{}} ansichten={["abwesenheiten"]} go={() => {}} faelle={[]} jetzt={`${HEUTE}T08:00:00Z`} />
        <ZwVh.PersonalZwilling view="urlaubverw" vw={{ maFunktionen: {} }} mitarbeiter={MA} weeks={WOCHEN} antraege={ANTRAEGE} />
      </section>}
    </div>
  </QueryClientProvider>,
);
