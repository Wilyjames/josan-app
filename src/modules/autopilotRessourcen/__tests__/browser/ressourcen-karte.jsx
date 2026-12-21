// ============================================================
//  AUTO-RES (14.12) · SCÈNE DU BANC NAVIGATEUR de la carte des Ressourcen (ressourcen-karte-1214-browser.test.js).
//  ?an=1 : clés AN, la lecture rend ce que netz_automatik_heute rend sous la clé maîtresse (je_bereich, 20261214120600).
//  Sans ?an : clés AUS — rien monté, rien lu. ?leer=1 : AN, mais aucun compte du bereich « ressourcen » (lu 0).
//  ?dark=1 : sombre. DONNÉES INVENTÉES (des nombres seulement).
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import RessourcenKarte from "../../RessourcenKarte.jsx";

const q = new URLSearchParams(location.search);
const an = q.get("an") === "1";
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
window.__gelesen = 0;
const ANTWORT = q.get("leer") === "1"
  ? { automatisch_heute: 40, einspruch: 1, je_bereich: { planung: { automatisch_heute: 40, einspruch: 1 } } }
  : { automatisch_heute: 52, einspruch: 3, je_bereich: { ressourcen: { automatisch_heute: 12, einspruch: 2 }, planung: { automatisch_heute: 40, einspruch: 1 } } };
const lesen = async () => { window.__gelesen += 1; return ANTWORT; };
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
createRoot(document.getElementById("root")).render(
  <main className="content" data-szene="bereit">
    <section data-szene="gf"><RessourcenKarte an={an} lesen={lesen} /></section>
  </main>
);
