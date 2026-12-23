// Scène de « Mein digitaler Zwilling » : DONNÉES INVENTÉES, aucun réseau. ?v=buero|ma|leer|nicht|karte  ?dark=1
import { createRoot } from "react-dom/client";
import { css } from "../../../../../styles.js";
import { setDemo } from "../../../../../lib/storage.js";
import MeinZwillingNeu from "../../MeinZwillingNeu.jsx";
import { BUERO, MITARBEITER, GETAN, GETAN_MA } from "../beispiel.js";
const q = new URLSearchParams(location.search), v = q.get("v") || "buero";
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
const ma = v === "ma", leer = { eintraege: [], gruppen: [], danach: BUERO.danach, nichtGelesen: [] };
const liste = ma ? MITARBEITER : v === "leer" ? leer : v === "nicht" ? { ...leer, danach: [], nichtGelesen: ["Wochenplan", "Anträge"] } : BUERO;
window.GERUFEN = [];
const merke = (n) => (x) => window.GERUFEN.push([n, x.view || x.id || x.thema]);
createRoot(document.getElementById("root")).render(
  <>
    <header style={{ display: "flex", alignItems: "center", height: "3.5rem", padding: "0 1rem", background: "var(--flaeche)", borderBottom: "1px solid var(--linie)" }}><b>Mein digitaler Zwilling</b></header>
    <main style={{ padding: "1rem", maxWidth: "80rem", margin: "0 auto" }}>
      <MeinZwillingNeu liste={liste} getan={v === "nicht" ? null : v === "leer" ? [] : ma ? GETAN_MA : GETAN} karte={v === "karte"} onZiel={merke("ziel")} onRueck={merke("rueck")} onGruppe={merke("gruppe")} onAlles={() => window.GERUFEN.push(["alles"])} />
    </main>
  </>);
