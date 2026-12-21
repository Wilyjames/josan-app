// ============================================================
//  REPRISE K7/13 (15.12.2026) · SCÈNE des corrections 7 et 13 (k713-1215-browser.test.js). DONNÉES INVENTÉES (k713.welt.js),
//  aucun réseau. La VRAIE feuille de l'app, dans la coque, sous la carte de prod (+ machbarkeit_paar pour le Vorausblick).
//  ?s=lage (défaut : la Lage du monde R51) | voraus (le Vorausblick du monde R39, trois Kästen 1 × SI)
//  ?an=1 : hotfix:pruefen_statt_verlust_1215 (lage) / hotfix:abdeckung_nenner_1215 (voraus) · ?offen=<n> · ?dark=1
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../styles.js";
import { setDemo } from "../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { setBestaetigungsTor, setDurchfuehrung } from "../../../lib/woche.js";
import { schichtLvLeserSetzen } from "../../../modules/zwillingRegler/q3/SchichtLv.jsx";
import { LeitstandPremiumAnsicht } from "../../../modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx";
import Vorausblick, { vorausblickRechnen } from "../../../modules/zwillingRegler/etape6/components/Vorausblick.jsx";
import { bedarfsprognose } from "../../../lib/bedarfsprognose.js";
import { ablaufVorschau } from "../../../lib/vorschauAblauf.js";
import { wochePruefen } from "../../../modules/einsatzsteuerung/wochePruefen.js";
import { wochenPrognose } from "../../../modules/kraftstoff/wochenPrognose.js";
import * as W from "../k713.welt.js";

const q = new URLSearchParams(location.search);
const s = q.get("s") || "lage";
const an = q.get("an") === "1";
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = { ...W.PROD, "hotfix:machbarkeit_paar_1215": "an",
  ...(an ? { [s === "voraus" ? "hotfix:abdeckung_nenner_1215" : "hotfix:pruefen_statt_verlust_1215"]: "an" } : {}) };
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
setBestaetigungsTor(W.r51Tor()); setDurchfuehrung({});
schichtLvLeserSetzen(async () => ({ projekte: [], sd: null }));
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
const offen = Number(q.get("offen")) || null;
const sicht = s === "voraus"
  ? <Vorausblick start={vorausblickRechnen(W.r39Quellen(W.R39_DARSTELLUNG.dreiKaesten()), { prognose: bedarfsprognose, vorschau: ablaufVorschau, jetzt: new Date(W.JETZT), o2: { pruefen: wochePruefen, prognose: wochenPrognose, basis: null } })} />
  : <LeitstandPremiumAnsicht daten={W.r51Daten()} faelle={[]} heute={W.HEUTE} jetzt={new Date(W.JETZT)} darf onGehZu={() => {}} offenStart={offen} />;
createRoot(document.getElementById("root")).render(
  <div className="shell"><aside className="side no-print" aria-label="Menü (Attrappe)" /><main className="main"><div className="content" data-szene="bereit">{sicht}</div></main></div>
);
