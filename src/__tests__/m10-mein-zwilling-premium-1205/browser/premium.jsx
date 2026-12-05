// ============================================================
//  « MEIN ZWILLING PREMIUM » — SCÈNE DU BANC NAVIGATEUR (premium-browser.test.js).
//  Le VRAI écran MeinZwilling sous la VRAIE feuille de l'app, dans la coque .shell > .content, avec les réponses de
//  tagesbericht_mein_zwilling_lesen de mein-zwilling-premium-daten.js (DONNÉES INVENTÉES, aucun réseau).
//  ?p=fuhrpark|material|leer|ruhe|vertretung|eins · ?an=1 : clé ui:mein_zwilling_premium_1205 = "an" (sinon AUS, la prod) ·
//  ?dark=1 : html[data-theme=dark]. Les gestes vont dans window.__aufrufe (les portes d'aujourd'hui, simulées).
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../styles.js";
import { setDemo } from "../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import MeinZwilling from "../../../modules/tagesbericht/components/MeinZwilling.jsx";
import { ZUSTAENDE, H } from "../../../modules/tagesbericht/__tests__/mein-zwilling-premium-daten.js";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
schalterLeserSetzen(() => ({ "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an", ...(q.get("an") === "1" ? { "ui:mein_zwilling_premium_1205": "an" } : {}) }));
const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);

window.__aufrufe = [];
const p = q.get("p") || "fuhrpark";
const lesen = async () => { window.__aufrufe.push({ lesen: p }); return ZUSTAENDE[p]; };
const gesten = { weitergeben: async (a) => { window.__aufrufe.push({ weitergeben: a.aufgabeId, mit: a.mitWeitergabe }); return { erledigt: a.aufgabeId, weitergegeben: a.mitWeitergabe ? "x" : null }; } };
const uebernehmen = async (a) => { window.__aufrufe.push({ uebernehmen: a.id }); return { id: a.id }; };

createRoot(document.getElementById("root")).render(
  <div className="shell">
    <main className="content" style={{ gridColumn: "1 / -1" }}>
      <MeinZwilling lesen={lesen} gesten={gesten} uebernehmen={uebernehmen} ich={{ kontoId: "k", name: "", drole: p }} heute={H} />
    </main>
  </div>,
);
