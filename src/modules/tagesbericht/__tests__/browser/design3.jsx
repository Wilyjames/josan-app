// ============================================================
//  TAGESBERICHT · SCÈNE DU BANC NAVIGATEUR DESIGN3 (design3-browser.test.js) — « le design TB.2 en prod » (M3).
//  Le VRAI « Mein Tagesbericht » (ou « Tagesberichte · Team ») sur la démo de la maison (données INVENTÉES, aucun
//  réseau), sous la VRAIE feuille de l'app, avec la VRAIE bande du Ressort (ZentraleBand, clé ui:entete_alle_1123) dans
//  la coque .shell > .content, comme en prod.
//  ?k=design,uebergabe,…  les clés tagesbericht:<k> allumées (avec tagesbericht:modul) ; ?aus=dialog,… éteintes.
//  ?team=<onglet>         l'écran d'équipe ouvert sur cet onglet ; ?ansicht=tag|kw|monat|jahr pour « Mein ».
//  ?dark=1                html[data-theme=dark].   ?band=aus  la bande du Ressort éteinte (repli de l'écran).
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import ZentraleBand from "../../../gemeinsam/ZentraleBand.jsx";
import MeinTagesbericht from "../../components/MeinTagesbericht.jsx";
import TagesberichteTeam from "../../components/TagesberichteTeam.jsx";

const q = new URLSearchParams(location.search);
const karte = { "tagesbericht:modul": "an", "ui:entete_alle_1123": "an" };
for (const k of (q.get("k") || "").split(",").filter(Boolean)) karte["tagesbericht:" + k] = "an";
for (const k of (q.get("aus") || "").split(",").filter(Boolean)) karte["tagesbericht:" + k] = "aus";
if (q.get("band") === "aus") karte["ui:entete_alle_1123"] = "aus";   // ?band=aus : le repli (ligne de titre + onglets de l'écran)
setDemo(true);
schalterLeserSetzen(() => karte);
_readFromFuerBank(karte);   // la bande du Ressort lit ui:entete_alle_1123 par backendFlag (schalterAn)
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
try { localStorage.clear(); } catch { /* */ }

const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);

const team = q.get("team");
const view = team ? "tagesberichte_team" : "tagesbericht";
createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={new QueryClient()}><div className="shell">
    {/* la coque sans menu latéral : la colonne du menu (≥ 1021 px) est laissée vide, le contenu prend toute la ligne */}
    <main className="content" style={{ gridColumn: "1 / -1" }}>
      <ZentraleBand view={view} nav={[]} go={() => {}} />
      {team ? <TagesberichteTeam start={team} /> : <MeinTagesbericht ansicht={q.get("ansicht") || "tag"} />}
    </main>
  </div></QueryClientProvider>,
);
