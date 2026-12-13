// Z1 · ÉTAPE 4 — SCÈNE « Mein Regelkreis » (captures). DONNÉES INVENTÉES, aucun réseau.
//  ?p=<profil> (défaut einsatzleiter) · ?s=last|ruhe|stumm · ?dark=1
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import ProfilRegelkreis from "../../etape4/ProfilRegelkreis.jsx";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";   // Z1 D1 : ?prem=1 (clé zwilling:premium_ueberall_1213)

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
if (q.get("prem") === "1") _readFromFuerBank({ "zwilling:premium_ueberall_1213": "an" });
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
const A = (regel, text, extra = {}) => ({ id: regel + (extra.n || ""), regel, text, rang: 1, aktion: { view: "plan" }, ...extra });
const LAST = [A("schicht_problem", "Schicht ohne Besetzung", { anzahl: 2 }), A("einweisung_fehlt", "Einweisung fehlt"), A("schicht_unbestaetigt", "Schicht unbestätigt", { anzahl: 3 }),
  A("abwesenheit_offen", "Abwesenheit offen"), A("kraftstoff_offen", "Tankbeleg prüfen", { anzahl: 4 }), A("lv_alarm", "LV-Hülle läuft aus")];
const sz = q.get("s") || "last";
const kompass = sz === "laden" ? { gelesen: false, aufgaben: [], stumm: [] } : sz === "ruhe" ? { gelesen: true, aufgaben: [], stumm: [] } : sz === "stumm" ? { gelesen: true, aufgaben: [], stumm: [{ regel: "ln_fehlt" }] } : { gelesen: true, aufgaben: LAST, stumm: [] };
createRoot(document.getElementById("root")).render(
  <div className="shell"><aside className="side no-print" /><main className="main"><div className="content">
    <ProfilRegelkreis drole={q.get("p") || "einsatzleiter"} kompass={kompass} onGehZu={() => {}} />
  </div></main></div>,
);
