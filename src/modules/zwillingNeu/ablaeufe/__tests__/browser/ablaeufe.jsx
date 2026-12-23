// Scène de l'écran « Abläufe » : DONNÉES INVENTÉES (_probe.js), aucun réseau. ?v=liste|viele|nicht|leer|laedt  ?profil=  ?dark=1
import { createRoot } from "react-dom/client";
import { css } from "../../../../../styles.js";
import { setDemo } from "../../../../../lib/storage.js";
import Ablaeufe from "../../Ablaeufe.jsx";
import { PROBE_HEUTE, probeDossiers, probeKetten, probeVerlauf } from "../../../../planspiel1215/host/plan1222/ablaeufe/_probe.js";
const q = new URLSearchParams(location.search), v = q.get("v") || "liste";
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
window.GERUFEN = [];
const welt = { dossiers: probeDossiers(), kettenDossiers: probeKetten() };
if (v === "viele") { const v5 = welt.dossiers.ketten.find((x) => x.kette.id === "v5"); for (const id of ["w1", "w2", "w3"]) welt.dossiers.ketten.push({ ...v5, kette: { ...v5.kette, id } }); }
const lesen = async () => (v === "nicht" ? { dossiers: null, kettenDossiers: null } : v === "leer" ? { dossiers: { ketten: [] }, kettenDossiers: [] } : v === "laedt" ? new Promise(() => {}) : welt);
const gesten = { leitungWeitergeben: async (x) => { window.GERUFEN.push(["weitergeben", x.ketteId, x.nr]); return {}; }, abbrechen: async (x) => { window.GERUFEN.push(["abbrechen", x.ketteId, x.grund]); return {}; } };
createRoot(document.getElementById("root")).render(
  <>
    <header style={{ display: "flex", alignItems: "center", height: "3.5rem", padding: "0 1rem", background: "var(--flaeche)", borderBottom: "1px solid var(--linie)" }}><b>Abläufe</b></header>
    <main style={{ padding: "1rem", maxWidth: "80rem", margin: "0 auto" }}>
      <Ablaeufe heute={PROBE_HEUTE} profil={q.get("profil") || "einsatzleiter"} darf lesen={lesen} nachlesen={async () => (v === "nicht" ? {} : { netzVerlauf: probeVerlauf() })} hoeren={() => () => {}} gesten={gesten} onVertretung={() => window.GERUFEN.push(["vertretung"])} oeffneSchirm={(v) => window.GERUFEN.push(["schirm", v])} weiteres={() => <p>Vorschläge und Vorlagen</p>} />
    </main>
  </>);
