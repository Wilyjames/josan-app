// ============================================================
//  Z1 · Q3 (13.12.2026) — SCÈNE de la clé zwilling:q3_konzept_1213 (captures). DONNÉES INVENTÉES, aucun réseau.
//  ?v=mitgezogen (G5 : la carte sous « Plan senden », après l'envoi)   ?dark=1   ?an=0 (clé éteinte : rien)
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { zwillingMelden } from "../../etape5/zwillingStand.js";
import { sendungMelden } from "../../q3/mitgezogenStand.js";
import Mitgezogen from "../../q3/Mitgezogen.jsx";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const AN = q.get("an") !== "0";
_readFromFuerBank({ ...(AN ? { "zwilling:q3_konzept_1213": "an" } : {}) });
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

const WELT = {
  unterkunftFehlt: [{ baustelle: "Baustelle Nord", sid: "s1" }, { baustelle: "Baustelle Nord", sid: "s2" }],
  fahrtNachPlanaenderung: [{ baustelle: "Baustelle Ost" }],
  nichtErhaltenGemeldet: [],
  lvAlarm: [{ id: "p1", name: "Baustelle Nord Los 2" }],
};
zwillingMelden({ profil: "einsatzleiter", view: "plan", welt: WELT, band: null });
const WOCHE = { tag: "KW51-Szene" };
sendungMelden(WOCHE, [{ name: "Testperson A", baustelle: "Baustelle Nord" }, { name: "Testperson B", baustelle: "Baustelle Ost" }], new Date("2026-12-13T08:00:00Z"));

createRoot(document.getElementById("root")).render(
  <div className="shell">
    <aside className="side no-print" aria-label="Menü (Attrappe)" />
    <main className="main"><div className="content"><section className="sec"><div className="sec-b">
      <div className="geld-banner no-print reihe"><b>📨 Plan senden</b><span className="fns">Alle Eingeplanten haben den Plan erhalten</span><span className="fns">Zuletzt gesendet: heute 09:00</span></div>
      <Mitgezogen weekTag={WOCHE.tag} />
    </div></section></div></main>
  </div>,
);
