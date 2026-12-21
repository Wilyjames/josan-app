// ============================================================
//  CONCEPT CACHÉ — GROUPE 1 · SCÈNE DU BANC NAVIGATEUR (band-premium-reste-1214-browser.test.js) : la bande Zwilling du
//  module, premium (zwilling:premium_ueberall_1213) et reste du concept (zwilling:concept_reste_1213) allumés, comme en prod.
//  ?an=1 : clé concept:band_premium_reste_1214 « an » ; sans : AUS. ?dark=1 : sombre. ?view= : l'écran. DONNÉES INVENTÉES.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../../styles.js";
import { _readFromFuerBank } from "../../../../../data/backendFlag.js";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import ZwillingModulBand from "../../../etape5/ZwillingModulBand.jsx";
import { BAND_PREMIUM_RESTE_SCHALTER } from "../../bandPremiumReste.jsx";

const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = { "zwilling:modul_band_1213": "an", "zwilling:premium_ueberall_1213": "an", "zwilling:concept_reste_1213": "an", ...(q.get("an") === "1" ? { [BAND_PREMIUM_RESTE_SCHALTER]: "an" } : {}) };
_readFromFuerBank(karte);
schalterLeserSetzen(() => karte);
const fall = (id, x = {}) => ({ id, regel: "einweisung_fehlt", schwere: "orange", impakt: "sicherheit", text: "Einweisung fehlt",
  ursache: "Für die Schicht ist keine Einweisung eingetragen.", ziel: "plan", anker: "plan.x", anzahl: 1, beleg: {}, nichtGemessen: false,
  sid: "sid-1", baustelle: "Baustelle Nord", tag: "2026-12-15", ...x });
const HANDELN = { text: "Einweisung angefordert", rueckgaengig: async () => ({ zurueck: true }), grenze: "" };
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
createRoot(document.getElementById("root")).render(
  <main className="content" data-szene="bereit">
    <ZwillingModulBand view={q.get("view") || "plan"} drole="einsatzleiter" faelle={[fall("a", { anzahl: 2 }), fall("b", { schwere: "rot", text: "Schicht ohne Besetzung" })]}
      listeOffen go={() => {}} handelnSzene={HANDELN} />
  </main>
);
