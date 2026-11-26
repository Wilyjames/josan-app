// ============================================================
//  TAGESBERICHT · SCÈNE DU BANC NAVIGATEUR M9 (m9-kontext-browser.test.js) — Design TB.2 n° 15 et n° 16.
//  Le VRAI « Mein Tagesbericht » sur la démo de la maison (données INVENTÉES, aucun réseau), sous la VRAIE feuille.
//  ?k=design,josan,vorschlag  les clés tagesbericht:<k> allumées (avec tagesbericht:modul) ; aucune : le module seul.
//  ?dark=1                   html[data-theme=dark].
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import MeinTagesbericht from "../../components/MeinTagesbericht.jsx";

const q = new URLSearchParams(location.search);
const karte = { "tagesbericht:modul": "an" };
for (const k of (q.get("k") || "").split(",").filter(Boolean)) karte["tagesbericht:" + k] = "an";
setDemo(true);
schalterLeserSetzen(() => karte);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";

const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);

createRoot(document.getElementById("root")).render(
  <main className="content">
    <MeinTagesbericht ansicht="tag" />
  </main>,
);
