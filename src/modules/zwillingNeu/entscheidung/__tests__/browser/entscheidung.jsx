// Scène des « Entscheidungen » : DONNÉES INVENTÉES, aucun réseau. ?v=voll|leer|nicht|laedt  ?dark=1
import { createRoot } from "react-dom/client";
import { css } from "../../../../../styles.js";
import { setDemo } from "../../../../../lib/storage.js";
import { berlinMinuten } from "../../../../v2/kern/zeit.js";
import Entscheidungen from "../../Entscheidungen.jsx";
import { entscheidungen, entschieden } from "../../modell.js";
import { FAELLE, ENTSCHIEDEN, JETZT } from "../beispiel.js";
const q = new URLSearchParams(location.search), v = q.get("v") || "voll";
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
const zeit = (t) => new Date(t).toLocaleString("de-DE", { timeZone: "Europe/Berlin", dateStyle: "medium", timeStyle: "short" });
const stand = v === "laedt" ? undefined : v === "nicht" ? null : v === "leer" ? { offen: [], nichtGelesen: [] } : entscheidungen({ FAELLE, jetzt: JETZT, profil: "einsatzleiter", minuteVon: berlinMinuten });
const gemacht = v === "laedt" ? undefined : v === "nicht" ? null : v === "leer" ? [] : entschieden(ENTSCHIEDEN, { zeit });
window.GERUFEN = [];
createRoot(document.getElementById("root")).render(
  <>
    <header style={{ display: "flex", alignItems: "center", height: "3.5rem", padding: "0 1rem", background: "var(--flaeche)", borderBottom: "1px solid var(--linie)" }}><b>Mein digitaler Zwilling</b></header>
    <main style={{ padding: "1rem", maxWidth: "80rem", margin: "0 auto" }}>
      <Entscheidungen stand={stand} gemacht={gemacht} nehmen={(e, w) => () => window.GERUFEN.push([e.id, w.nr])} onZiel={(z) => window.GERUFEN.push(["ziel", z.ziel])} />
    </main>
  </>);
