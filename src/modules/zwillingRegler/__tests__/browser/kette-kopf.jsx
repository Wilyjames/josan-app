// ============================================================
//  AUTO-RES (15.12.2026) · SCÈNE de hotfix:kette_kopf_1215 (kette-kopf-1215-browser.test.js). DONNÉES INVENTÉES, aucun réseau.
//  Le monde de kette-im-leitstand-1214.welt.js sous la VRAIE feuille de l'app, dans la coque.
//  ?v=premium (défaut : LeitstandPremiumAnsicht) | alt (LeitstandAnsicht d'hier, zlv) | zsk (StundenKette d'hier) |
//  zkp (StundenKette premium, KettePremium) | d1 (le Leitstand premium D1 d'hier, premium/ : la frise ZpKette) · ?an=1 : hotfix:kette_kopf_1215 · ?offen=<n> : un maillon ouvert · ?dark=1
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { setBestaetigungsTor, setDurchfuehrung } from "../../../../lib/woche.js";
import { LeitstandPremiumAnsicht } from "../../leitstandPremium/LeitstandPremium.jsx";
import { LeitstandAnsicht } from "../../leitstand/Leitstand.jsx";
import { StundenKetteAnsicht } from "../../components/StundenKette.jsx";
import * as W from "../hotfix-kette-1213.welt.js";
import { daten } from "../kette-im-leitstand-1214.welt.js";

const q = new URLSearchParams(location.search);
const v = q.get("v") || "premium";
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = { "zwilling:stundenkette_1213": "an", "fix:stundenkette_wahrheit_1213": "an", "zwilling:messung_alles_1213": "an",
  ...(v === "premium" || v === "alt" || v === "d1" ? { "zwilling:leitstand_voll_1213": "an" } : {}), ...(v === "d1" ? { "zwilling:premium_ueberall_1213": "an" } : {}), ...(v === "premium" ? { "zwilling:leitstand_premium_1213": "an" } : {}),
  ...(v === "zkp" ? { "zwilling:kette_premium_1213": "an" } : {}), ...(q.get("an") === "1" ? { "hotfix:kette_kopf_1215": "an" } : {}) };
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
setBestaetigungsTor(W.bestaetigungsTor()); setDurchfuehrung({});
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
const d = daten();
const offen = Number(q.get("offen")) || null;
const props = { faelle: [], heute: W.HEUTE, jetzt: new Date(W.JETZT), darf: true, onGehZu: () => {} };
const sicht = v === "alt" || v === "d1" ? <LeitstandAnsicht daten={d} {...props} offenStart={offen} />
  : v === "zsk" || v === "zkp" ? <StundenKetteAnsicht daten={{ ...d, ...d.wahr }} {...props} setzen={async () => ({})} />
    : <LeitstandPremiumAnsicht daten={d} {...props} offenStart={offen} />;
createRoot(document.getElementById("root")).render(
  <div className="shell"><aside className="side no-print" aria-label="Menü (Attrappe)" /><main className="main"><div className="content" data-szene="bereit">{sicht}</div></main></div>
);
