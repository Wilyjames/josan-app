// ============================================================
//  TAGESBERICHT · SCÈNE DU BANC NAVIGATEUR « M8 heute » (heute-browser.test.js) — HOTFIX 27.11.2026.
//  Le VRAI « Mein Tagesbericht » et le VRAI « Tagesberichte · Team » sur la démo de la maison (données INVENTÉES,
//  aucun réseau), sous la VRAIE feuille.
//  ?k=design,schnell,kompakt  les clés tagesbericht:<k> allumées (avec tagesbericht:modul) ; aucune : le module seul.
//  ?team=<onglet>             « Tagesberichte · Team » ouvert sur cet onglet, au lieu de « Mein Tagesbericht ».
//  ?gemerkt=monat             la vue gardée dans le navigateur (tagesbericht:ansicht) avant l'ouverture.
//  LE JOUR : la démo écrit les 60 jours AVANT sa création (aujourd'hui exclu). Le banc crée le magasin à l'heure de la
//  page (window.__magasin()), puis recule l'horloge (page.clock) : « aujourd'hui » est alors un jour que la démo a
//  rempli pour certains (Carla, David) et laissé vide pour d'autres (Anna, la personne connectée ; Ben) — la carte
//  « Heute » a de quoi montrer, et Anna a son jour à écrire. window.__start() monte l'écran.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import MeinTagesbericht from "../../components/MeinTagesbericht.jsx";
import TagesberichteTeam from "../../components/TagesberichteTeam.jsx";
import { demoTagesbericht } from "../../demo.js";

const q = new URLSearchParams(location.search);
const karte = { "tagesbericht:modul": "an" };
for (const k of (q.get("k") || "").split(",").filter(Boolean)) karte["tagesbericht:" + k] = "an";
setDemo(true);
schalterLeserSetzen(() => karte);
try { localStorage.clear(); if (q.get("gemerkt")) localStorage.setItem("tagesbericht:ansicht", q.get("gemerkt")); } catch { /* rien */ }

const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);

window.__magasin = () => { demoTagesbericht(); return true; };
window.__start = () => {
  createRoot(document.getElementById("root")).render(
    <main className="content">
      {q.get("team") ? <TagesberichteTeam start={q.get("team")} /> : <MeinTagesbericht />}
    </main>,
  );
  return true;
};
