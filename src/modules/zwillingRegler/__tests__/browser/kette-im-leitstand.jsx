// ============================================================
//  AUTO-RES (14.12.2026) · SCÈNE DU BANC NAVIGATEUR de concept:kette_im_leitstand_1214 (kette-im-leitstand-1214-browser.test.js).
//  Le Leitstand premium (vue pure) sur la lecture inventée de kette-im-leitstand-1214.welt.js. ?an=1 : la clé AN (sinon
//  absente) ; ?offen=<n> : le maillon ouvert ; ?dark=1 : sombre. Les clés d'hier (vérité, mesure, Q3) sont allumées dans
//  les deux cas. DONNÉES INVENTÉES.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { setBestaetigungsTor, setDurchfuehrung } from "../../../../lib/woche.js";
import { schichtLvLeserSetzen } from "../../q3/SchichtLv.jsx";
import { LeitstandPremiumAnsicht } from "../../leitstandPremium/LeitstandPremium.jsx";
import * as W from "../hotfix-kette-1213.welt.js";
import { PROJEKTE, daten } from "../kette-im-leitstand-1214.welt.js";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = { "zwilling:leitstand_voll_1213": "an", "zwilling:leitstand_premium_1213": "an", "zwilling:stundenkette_1213": "an",
  "fix:stundenkette_wahrheit_1213": "an", "zwilling:messung_alles_1213": "an", "zwilling:q3_konzept_1213": "an", "zwilling:concept_reste_1213": "an",
  ...(q.get("an") === "1" ? { "concept:kette_im_leitstand_1214": "an" } : {}) };
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
setBestaetigungsTor(W.bestaetigungsTor()); setDurchfuehrung({});
schichtLvLeserSetzen(async () => ({ projekte: PROJEKTE(), sd: null }));
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
const offen = Number(q.get("offen")) || null;
createRoot(document.getElementById("root")).render(
  <main className="content" data-szene="bereit">
    <LeitstandPremiumAnsicht daten={daten()} faelle={[]} heute={W.HEUTE} jetzt={new Date(W.JETZT)} darf onGehZu={() => {}} offenStart={offen} />
  </main>
);
