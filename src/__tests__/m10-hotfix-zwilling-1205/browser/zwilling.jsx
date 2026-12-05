// ============================================================
//  HOTFIX 05.12 « Digitaler Zwilling » — SCÈNE DU BANC NAVIGATEUR (zwilling-name-browser.test.js).
//  Le VRAI « Tagesberichte · Team » sur la démo de la maison (données INVENTÉES, aucun réseau), sous la VRAIE feuille,
//  avec la VRAIE bande du Ressort (ZentraleBand, clé ui:entete_alle_1123) dans la coque .shell > .content, comme en prod
//  (même montage que tagesbericht/__tests__/browser/design3.jsx).
//  ?z=an        la clé ui:ressort_zwilling_1205 allumée ; absente sinon.
//  ?team=<key>  l'onglet ouvert.   ?dark=1  html[data-theme=dark].   ?band=aus  la bande éteinte (repli de l'écran).
//  Toutes les clés d'onglet du module sont allumées (porte visuelle « toutes clés AN »).
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { css } from "../../../styles.js";
import { setDemo } from "../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import ZentraleBand from "../../../modules/gemeinsam/ZentraleBand.jsx";
import TagesberichteTeam from "../../../modules/tagesbericht/components/TagesberichteTeam.jsx";

const q = new URLSearchParams(location.search);
const karte = { "tagesbericht:modul": "an", "ui:entete_alle_1123": "an" };
for (const k of ["design", "erinnerung", "lernen", "vertretung", "ziele", "zielgespraech", "auftrag", "ablauf", "uebergabe", "dialog"]) karte["tagesbericht:" + k] = "an";
if (q.get("z") === "an") karte["ui:ressort_zwilling_1205"] = "an";
if (q.get("band") === "aus") karte["ui:entete_alle_1123"] = "aus";
setDemo(true);
schalterLeserSetzen(() => karte);
_readFromFuerBank(karte);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
try { localStorage.clear(); } catch { /* */ }

const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);

createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={new QueryClient()}><div className="shell">
    <main className="content" style={{ gridColumn: "1 / -1" }}>
      <ZentraleBand view="tagesberichte_team" nav={[]} go={() => {}} />
      <TagesberichteTeam start={q.get("team") || "cockpit"} />
    </main>
  </div></QueryClientProvider>,
);
