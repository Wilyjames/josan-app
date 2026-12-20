// ============================================================
//  REPRISE (15.12.2026) · SCÈNE de hotfix:hebel_beleg_1215 (captures docs/captures/hebel-beleg-1215). DONNÉES INVENTÉES, aucun réseau.
//  La boucle du Leitstand (RegelSchleife) sous la VRAIE feuille de l'app : levier « LN vorbereiten » ouvert le 14.12.,
//  24 Std. plus tard l'écart est passé de 40 à 25 Std.
//  ?s=vorgeschlagen (défaut : rien au Verlauf — le cas R21) | geprueft (une action LN au Verlauf, puis une mesure)
//  · ?an=1 : hotfix:hebel_beleg_1215 · ?dark=1
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { ausnahmen } from "../../leitstand/ausnahmen.js";
import { schleifeSchritt, schleifeStarten, SCHLEIFE_SPEICHER } from "../../q1Konzept/regelschleife.js";
import { RegelSchleife } from "../../q1Konzept/RegelSchleife.jsx";
import { _hebelBelegLeserFuerBank } from "../../q1Konzept/hebelBelegLesen1215.js";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = { "zwilling:q1_konzept_1213": "an", ...(q.get("an") === "1" ? { "hotfix:hebel_beleg_1215": "an" } : {}) };
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
const T0 = new Date("2026-12-14T08:00:00.000Z");
const plus = (std) => new Date(T0.getTime() + std * 3600000);
const LN = (l) => ({ engpass: 5, engpassLuecke: l, sollLuecke: { 5: l } });
const fall = (regel) => ({ id: `f-${regel}`, regel, text: regel, aktion: { view: "ailleurs" } });
const aus = ausnahmen([fall("ln_fehlt"), fall("schicht_problem")], { kette: LN(40) });
const geprueft = q.get("s") === "geprueft";
_hebelBelegLeserFuerBank(async (d) => (geprueft && d === "ln" ? [{ domaene: "ln", aktion: "ln_erwartung_bestaetigt", ts: plus(2).toISOString() }] : []));
localStorage.clear();
localStorage.setItem(SCHLEIFE_SPEICHER, JSON.stringify(schleifeStarten(schleifeSchritt(null, { kette: LN(40), aus, jetzt: T0 }), T0)));
createRoot(document.getElementById("root")).render(
  <div className="shell"><aside className="side no-print" aria-label="Menü (Attrappe)" /><main className="main"><div className="content" data-szene="bereit">
    <RegelSchleife kette={LN(25)} aus={aus} onGehZu={() => {}} jetzt={plus(26)} />
  </div></main></div>
);
