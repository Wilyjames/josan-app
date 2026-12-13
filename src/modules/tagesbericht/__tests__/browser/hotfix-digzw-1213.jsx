// ============================================================
//  HOTFIX 4 (13.12) · « Digitaler Zwilling » ULTRA PREMIUM — scène navigateur du banc hotfix-digzw-1213-browser.
//  Le VRAI « Tagesberichte · Team » (vue tagesberichte_team, Leitung) sur la démo de la maison (données INVENTÉES,
//  aucun réseau), sous la VRAIE feuille, avec les clés du Zwilling allumées comme en prod.
//  ?team=<onglet>  l'onglet ouvert ; ?p=1 la clé zwilling:digzw_premium_1213 ; ?dark=1 le thème sombre ;
//  ?leer=1 : la démo n'est pas posée (état vide).
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import TagesberichteTeam from "../../components/TagesberichteTeam.jsx";
import { demoTagesbericht } from "../../demo.js";

const q = new URLSearchParams(location.search);
export const ZWILLING_KARTE = Object.freeze({
  "tagesbericht:modul": "an", "tagesbericht:design": "an", "tagesbericht:schnell": "an", "tagesbericht:kompakt": "an",
  "tagesbericht:erinnerung": "an", "tagesbericht:auftrag": "an", "tagesbericht:lernen": "an", "tagesbericht:vertretung": "an",
  "tagesbericht:dialog": "an", "tagesbericht:ziele": "an", "tagesbericht:zielgespraech": "an", "tagesbericht:ablauf": "an",
  "tagesbericht:fristen": "an", "tagesbericht:signale": "an", "tagesbericht:ungedeckt": "an", "tagesbericht:uebergabe": "an",
  "ui:ressort_zwilling_1205": "an",
});
const karte = { ...ZWILLING_KARTE };
if (q.get("p") === "1") karte["zwilling:digzw_premium_1213"] = "an";
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
setDemo(true);
schalterLeserSetzen(() => karte);
try { localStorage.clear(); } catch { /* rien */ }

const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);

window.__magasin = () => { if (q.get("leer") !== "1") demoTagesbericht(); return true; };
window.__start = () => {
  createRoot(document.getElementById("root")).render(
    <main className="content"><TagesberichteTeam start={q.get("team") || "cockpit"} /></main>,
  );
  return true;
};
