// ============================================================
//  AUTO-1214 · « Wie selbstständig arbeitet dein Zwilling? » — SCÈNE DU BANC NAVIGATEUR (selbst-wahl-browser.test.js).
//  Le VRAI composant sous la VRAIE feuille de l'app, avec la réponse de zwilling_selbststaendigkeit_lesen telle que le serveur
//  la rend (DONNÉES INVENTÉES, aucun réseau). ?gf=0 : pas la Geschäftsführung. ?dark=1 : sombre. Les gestes vont dans
//  window.__aufrufe.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../../styles.js";
import { setDemo } from "../../../../../lib/storage.js";
import { autopilotLeserSetzen } from "../../../../../lib/autopilot/autopilot.js";
import SelbstWahl from "../../SelbstWahl.jsx";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
autopilotLeserSetzen((k) => k === "zwilling:autopilot_1214");

const V = (n, allein, nachJa, bleiben) => ({ stufe: n, aktionen: 765, allein, bleiben, nach_ja: nachJa, vorschlag: 765 - allein - nachJa,
  warum: { lohn: 14, projekte: 52, eigene: 38, zeilen: 0, bereich: 0, stufe: bleiben - 104 } });
let stand = { global: 4, version: 1, lohn: 1, darf: q.get("gf") !== "0",
  vorschau: [V(1, 0, 0, 765), V(2, 0, 0, 765), V(3, 0, 661, 765), V(4, 661, 0, 104), V(5, 661, 0, 104)],
  bereiche: [["planung", 42], ["terrain", 58], ["leistung", 41], ["projekte", 52], ["geld", 27], ["ressourcen", 72], ["konformitaet", 90],
    ["kommunikation", 161], ["ablaeufe", 121], ["zentral", 49]].map(([b, n]) => ({ bereich: b, stufe: b === "projekte" ? 2 : null, wirksam: b === "projekte" ? 2 : 4, aktionen: n })) };
window.__aufrufe = [];
const porten = {
  lesen: async () => JSON.parse(JSON.stringify({ ...stand, bereiche: stand.bereiche.map((b) => ({ ...b, wirksam: b.stufe ?? stand.global })) })),
  setzen: async (a) => {
    window.__aufrufe.push(a);
    if (a.bereich) stand = { ...stand, bereiche: stand.bereiche.map((b) => (b.bereich === a.bereich ? { ...b, stufe: a.stufe, wirksam: a.stufe ?? stand.global } : b)) };
    else stand = { ...stand, global: a.stufe };
    return { bereich: a.bereich || "global", stufe: a.stufe, version: 2 };
  },
};
createRoot(document.getElementById("root")).render(
  <div className="shell"><main className="content" style={{ gridColumn: "1 / -1" }}><SelbstWahl porten={porten} /></main></div>);
