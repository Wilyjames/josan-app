// Z1 · ÉTAPE 4 — SCÈNE « Mein Regelkreis » (captures). DONNÉES INVENTÉES, aucun réseau.
//  ?p=<profil> (défaut einsatzleiter) · ?s=last|ruhe|stumm|fremd · ?dark=1 (fremd : correctif 13.12, faits non adressés au profil)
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
const kompass = sz === "laden" ? { gelesen: false, aufgaben: [], stumm: [] } : sz === "ruhe" || sz === "fremd" ? { gelesen: true, aufgaben: [], stumm: [] } : sz === "stumm" ? { gelesen: true, aufgaben: [], stumm: [{ regel: "ln_fehlt" }] } : { gelesen: true, aufgaben: LAST, stumm: [] };
// correctif 13.12 : la mesure sur la file entière (un compte par règle, jamais un nom) — chefin : LV-Hülle chez le Projektmanager,
//  Aufgaben chez le Teamleiter ; les autres règles lues et vides
const TR = (regel, n) => Array.from({ length: n }, () => ({ regel, anzahl: 1 }));
const FREMD = { lv_alarm: { gibt: false, gemessen: true, faelle: 2, treffer: TR("lv_alarm", 2) }, aufgabe_ueberfaellig: { gibt: false, gemessen: true, faelle: 3, treffer: TR("aufgabe_ueberfaellig", 3) },
  aufgabe_blockiert: { gibt: false, gemessen: true, faelle: 0, treffer: [] }, abwesenheit_offen: { gibt: true, gemessen: true, faelle: 0, treffer: [] },
  tausch_offen: { gibt: false, gemessen: false, faelle: null }, lohn_abrechnung_ungesehen: { gibt: true, gemessen: true, faelle: 0, treffer: [] } };
const lesen = sz === "fremd" ? FREMD : null;
createRoot(document.getElementById("root")).render(
  <div className="shell"><aside className="side no-print" /><main className="main"><div className="content">
    <ProfilRegelkreis drole={q.get("p") || "einsatzleiter"} kompass={kompass} lesen={lesen} onGehZu={() => {}} />
  </div></main></div>,
);
