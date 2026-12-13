// ============================================================
//  HOTFIX 4 (13.12) · « Digitaler Zwilling » ULTRA PREMIUM — scène navigateur du banc hotfix-digzw-1213-browser.
//  Le VRAI « Tagesberichte · Team » (vue tagesberichte_team, Leitung) sur la démo de la maison (données INVENTÉES,
//  aucun réseau), sous la VRAIE feuille, avec les clés du Zwilling allumées comme en prod.
//  ?team=<onglet>  l'onglet ouvert ; ?p=1 la clé zwilling:digzw_premium_1213 ; ?dark=1 le thème sombre ;
//  ?leer=1 : la démo n'est pas posée (état vide).
//  ?ablauf=1 : l'onglet « Abläufe » sur les données du banc jumeau (client simulé : Vorlagen, Netz, Leitstand), la démo
//  ne connaissant pas les Abläufe ; window.__rufe = [[rpc, args], …].
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import TagesberichteTeam from "../../components/TagesberichteTeam.jsx";
import { demoTagesbericht } from "../../demo.js";
import { STANDARD } from "../../../../lib/zwilling/reglerSimulation.js";
import { _bancNetzClientSetzen } from "../../netzVorschlaege.js";
import { _bancClientSetzen } from "../../repository.js";
import { WAS_SPEICHER } from "../../components/NetzCockpit.jsx";
import { JETZT } from "../_netz-cockpit-daten.js";
import { LM, LF, daten, KARTE_AN } from "./_zwilling-jumeau-daten.js";

const q = new URLSearchParams(location.search);
export const ZWILLING_KARTE = Object.freeze({
  "tagesbericht:modul": "an", "tagesbericht:design": "an", "tagesbericht:schnell": "an", "tagesbericht:kompakt": "an",
  "tagesbericht:erinnerung": "an", "tagesbericht:auftrag": "an", "tagesbericht:lernen": "an", "tagesbericht:vertretung": "an",
  "tagesbericht:dialog": "an", "tagesbericht:ziele": "an", "tagesbericht:zielgespraech": "an", "tagesbericht:ablauf": "an",
  "tagesbericht:fristen": "an", "tagesbericht:signale": "an", "tagesbericht:ungedeckt": "an", "tagesbericht:uebergabe": "an",
  "ui:ressort_zwilling_1205": "an",
});
const ablauf = q.get("ablauf") === "1";
const karte = ablauf ? { ...ZWILLING_KARTE, ...KARTE_AN } : { ...ZWILLING_KARTE };
if (q.get("p") === "1") karte["zwilling:digzw_premium_1213"] = "an";
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
if (!ablauf) setDemo(true);
schalterLeserSetzen(() => karte);
try { localStorage.clear(); if (ablauf) localStorage.setItem(WAS_SPEICHER, "zu"); } catch { /* rien */ }
let ablaufProps = null;
if (ablauf) {
  window.__rufe = [];
  const D = daten(STANDARD);
  const client = { rpc: async (n, a) => { window.__rufe.push([n, a === undefined ? null : JSON.parse(JSON.stringify(a))]); return { data: n in D ? D[n] : null, error: null }; } };
  _bancNetzClientSetzen(client); _bancClientSetzen(client);
  const laufend = q.get("leer") === "1" ? [] : [{ kette: { id: "funktion_folge:fahrgemeinschaft_ausfall:k1", kontext: {} },
    lage: [{ nr: 1, funktion_id: "einsatzleitung", frist_werktage: 1, stand: "offen" }, { nr: 2, funktion_id: "fuhrpark_uebergabe", frist_werktage: 1, stand: "spaeter" }] }];
  ablaufProps = { repo: { lesen: async () => LM }, stamm: { stammLesen: async () => ({ funktionen: LF }) },
    gesten: { liste: async () => ({ ketten: laufend }) }, ich: { name: "Leitung", drole: "chefin" }, jetzt: JETZT };
}

const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);

window.__magasin = () => { if (q.get("leer") !== "1" && !ablauf) demoTagesbericht(); return true; };
window.__start = () => {
  createRoot(document.getElementById("root")).render(
    <main className="content"><TagesberichteTeam start={q.get("team") || "cockpit"} ablaufProps={ablaufProps} /></main>,
  );
  return true;
};
