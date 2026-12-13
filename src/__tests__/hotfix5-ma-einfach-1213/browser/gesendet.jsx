// ============================================================
//  J2 · 13.12.2026 (Z1, concept ch. 6) — SCÈNE « Für dich › Gesendet » : après un Einreichen, qui traite et la suite.
//  Le VRAI TeamGesendet + gesendetGruppen, clé ma:zwilling_einfach_1213 allumée (?aus=1 : éteinte), aucun réseau. ?dark=1.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../styles.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { gesendetGruppen } from "../../../modules/maTeamB1/gesendetGruppen.js";
import TeamGesendet from "../../../modules/maTeamB1/TeamGesendet.jsx";

const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
schalterLeserSetzen(() => (q.get("aus") === "1" ? {} : { "ma:zwilling_einfach_1213": "an" }));
const st = document.createElement("style");
st.textContent = css;
document.head.appendChild(st);
const A = [
  { id: "u1", typ: "urlaub", status: "eingereicht", von: "2026-12-21", bis: "2026-12-23", name: "Enno", erstellt: "2026-12-13T08:00:00Z" },
  { id: "t1", typ: "tausch", status: "kollege", name: "Enno", erstellt: "2026-12-12T08:00:00Z" },
  { id: "s1", typ: "sonstige", status: "rueckfrage", name: "Enno", erstellt: "2026-12-11T08:00:00Z", bearbeitungNotiz: "Welche Größe?" },
  { id: "v1", typ: "vorschuss", status: "abgelehnt", name: "Enno", erstellt: "2026-12-10T08:00:00Z", bearbeitungNotiz: "Erst nächsten Monat" },
  { id: "u2", typ: "urlaub", status: "genehmigt", von: "2026-11-02", name: "Enno", erstellt: "2026-11-01T08:00:00Z" },
];
createRoot(document.getElementById("root")).render(
  <div className="app-bg"><div className="maapp"><div className="macontent" data-ma-tab="team">
    <TeamGesendet gruppen={gesendetGruppen(A, () => true)} />
  </div></div></div>);
setTimeout(() => { window.__bereit = true; }, 400);
