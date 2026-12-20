// ============================================================
//  Z1 · ÉTAPE 6 — SCÈNE « Ablauf-Kontrolle » (captures). DONNÉES INVENTÉES, aucun réseau, sous la VRAIE feuille de l'app,
//  dans la colonne de la Lage (.lage.start-seite.sx). ?s=voll|ruhe|fehler · ?warum=1 (le premier « Warum? » ouvert) · ?dark=1
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../../styles.js";
import { setDemo } from "../../../../../lib/storage.js";
import { _readFromFuerBank } from "../../../../../data/backendFlag.js";
import AblaufKontrolle from "../../components/AblaufKontrolle.jsx";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
_readFromFuerBank({ "zwilling:ablauf_kontrolle_1213": "an", ...(q.get("prem") === "1" ? { "zwilling:premium_ueberall_1213": "an" } : {}) });   // Z1 D1 : ?prem=1
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

const B = (art, kette, name, nr, anzahl, titel, extra) => ({ art, kette_id: `funktion_folge:${kette}`, name, nr, anzahl, titel, ...extra });
const VOLL = { gelesen: true, tag: "2026-12-13", alles: true, befunde: [
  B("verspaetet", "abwesenheit_ersatz:k1", "Abwesenheit · Ersatz finden", 2, 3, "Ersatz für die Schicht am Dienstag suchen",
    { frist: "2026-12-10", tage: 3, traeger: { art: "person", profil: "fuhrpark" }, ursachen: [{ art: "frist", am: "2026-12-10" },
      { art: "abwesend", am: "2026-12-09", profil: "fuhrpark" }, { art: "keine_vertretung" }, { art: "vorgaenger_spaet", am: "2026-12-08", frist: "2026-12-06" }, { art: "start", am: "2026-12-04T07:00:00Z" }] }),
  B("ohne_vertretung", "abwesenheit_ersatz:k1", "Abwesenheit · Ersatz finden", 2, 3, "Ersatz für die Schicht am Dienstag suchen",
    { traeger: { art: "person", profil: "fuhrpark" }, ursachen: [{ art: "abwesend", am: "2026-12-09" }, { art: "keine_vertretung" }, { art: "start", am: "2026-12-04T07:00:00Z" }] }),
  B("verspaetet", "monatliche_tankkontrolle:k4", "Monatliche Tankkontrolle: Verbrauch und Fahrtkosten", 3, 5, "Auffällige Tankbelege prüfen und klären",
    { frist: "2026-12-12", tage: 1, traeger: { art: "profil", profil: "kraftstoff" }, ursachen: [{ art: "frist", am: "2026-12-12" }, { art: "start", am: "2026-12-01T07:00:00Z" }] }),
  B("uebersprungen", "neuer_auftrag:k2", "Neuer Auftrag", 1, 6, "Angebot anlegen und Kalkulation prüfen",
    { traeger: null, ursachen: [{ art: "schritt", text: "Schritt 1 wurde nie angelegt." }, { art: "weiter", text: "Schritt 3 läuft bereits." }, { art: "start", am: "2026-12-11T08:00:00Z" }] }),
  B("uebersprungen", "baustellenende:k9", "Baustellenende", 2, 5, "Material zurückmelden",
    { traeger: { art: "profil", profil: "material" }, ursachen: [{ art: "schritt", text: "Schritt 2 wurde verworfen." }, { art: "weiter", text: "Schritt 4 läuft bereits." }, { art: "start", am: "2026-12-02T08:00:00Z" }] }),
] };
const szene = q.get("s") || "voll";
const start = szene === "ruhe" ? { gelesen: true, befunde: [] } : szene === "fehler" ? { fehler: true, code: "" } : VOLL;
createRoot(document.getElementById("root")).render(
  <div className="shell"><aside className="side no-print" aria-label="Menü (Attrappe)" /><main className="main"><div className="content">
    <section className="lage start-seite sx"><AblaufKontrolle start={start} lesen={async () => start} /></section>
  </div></main></div>,
);
if (q.get("warum") === "1") setTimeout(() => { const b = document.querySelector('[data-geste="warum"]'); if (b) b.click(); }, 200);
