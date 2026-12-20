// ============================================================
//  M3 hotfix (08.12) — SCÈNE « Digitaler Zwilling » (Ressort, écran d'équipe TagesberichteTeam) sous la coque de l'app
//  (.shell > aside.side + main.main > .content), la VRAIE bande du Ressort, la démo de la maison (DONNÉES INVENTÉES).
//  ?schirm=team|mein|stand · ?team=<onglet> (cockpit par défaut) · ?an=1 : clé zwilling:mein_fokus_1208 (toute la largeur) · ?dark=1.
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import ZentraleBand from "../../../gemeinsam/ZentraleBand.jsx";
import TagesberichteTeam from "../../components/TagesberichteTeam.jsx";
import MeinTagesbericht from "../../components/MeinTagesbericht.jsx";
import ErfassungsStand from "../../components/ErfassungsStand.jsx";

const q = new URLSearchParams(location.search);
const SCHIRM = q.get("schirm") || "team";   // team | mein | stand
const karte = { "tagesbericht:modul": "an", "ui:entete_alle_1123": "an", "ui:ressort_zwilling_1205": "an", "tagesbericht:dialog": "an", "tagesbericht:heute": "an" };
for (const k of ["design", "uebergabe", "rueckgabe", "vertretung", "ziele", "zielgespraech", "auftrag", "ablauf", "schnell", "vorschlag"]) karte["tagesbericht:" + k] = "an";
if (q.get("an") === "1") karte["zwilling:mein_fokus_1208"] = "an";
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
    <aside className="side no-print" aria-label="Menü (Attrappe)" />
    <main className="main">
      <div className="content">
        <ZentraleBand view={SCHIRM === "mein" ? "tagesbericht" : SCHIRM === "stand" ? "tagesbericht_stand" : "tagesberichte_team"} nav={[]} go={() => {}} />
        {SCHIRM === "mein" ? <MeinTagesbericht ansicht={q.get("ansicht") || "tag"} /> : SCHIRM === "stand" ? <ErfassungsStand />
          : <TagesberichteTeam start={q.get("team") || "cockpit"} />}
      </div>
    </main>
  </div></QueryClientProvider>,
);
