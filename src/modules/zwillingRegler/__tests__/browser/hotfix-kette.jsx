// ============================================================
//  Z1 · HOTFIX HF1 (13.12.2026) — SCÈNE « Kette der Stunde » AVANT / APRÈS (captures). DONNÉES INVENTÉES, aucun réseau.
//  Le monde de la capture de la prod (../hotfix-kette-1213.welt.js) sous la VRAIE vue et la VRAIE feuille de l'app.
//  ?wahr=1 (fix:stundenkette_wahrheit_1213) · ?premium=1 (zwilling:kette_premium_1213) · ?v=prod|erfasst|leer · ?mess=1 (ligne 32) · &lv=1 (ligne 20 : enveloppes LV en heures) · ?dark=1
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { setDurchfuehrung, setBestaetigungsTor } from "../../../../lib/woche.js";
import { StundenKetteAnsicht } from "../../components/StundenKette.jsx";
import * as W from "../hotfix-kette-1213.welt.js";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = { "zwilling:stundenkette_1213": "an", ...(q.get("wahr") === "1" ? { "fix:stundenkette_wahrheit_1213": "an" } : {}), ...(q.get("premium") === "1" ? { "zwilling:kette_premium_1213": "an" } : {}), ...(q.get("mess") === "1" ? { "zwilling:messung_alles_1213": "an" } : {}) };
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

// comme en prod : la porte de Bestätigung branchée, et un état de Durchführung VIDE posé au démarrage
setBestaetigungsTor(W.bestaetigungsTor());
setDurchfuehrung({});
const v = q.get("v") || "prod";
const magasine = v === "erfasst" ? W.erfasst() : v === "leer" ? { durch: null, ist: null, anwesen: null } : { durch: {}, ist: {}, anwesen: {} };
const daten = { weeks: W.wochen(), lnState: v === "leer" ? null : W.lnState(), soll: { soll: [], darf_regeln: true }, stand: W.JETZT, ...magasine, zukunft: W.zukunft(),
  // MESURE · ligne 32 (?mess=1) : les projets et leurs Abrufe du LV (heures, quantités seules) — maillon 7 « Bilanz »
  ...(q.get("mess") === "1" ? { projekte: [
    { id: "p1", titel: "Projekt Nord", baustellen: [W.BAUSTELLEN.A], lose: [{ positionen: [{ nr: "1", einheit: "h", ...(q.get("lv") === "1" ? { mengeLV: 300 } : {}) }], abrufe: [{ datum: "2026-12-03", mengen: { "1": 60 } }, { datum: "2026-12-09", mengen: { "1": 40 } }] }] },
    { id: "p2", titel: "Projekt Süd", baustellen: [W.BAUSTELLEN.B], lose: [{ positionen: [{ nr: "1", einheit: "h", ...(q.get("lv") === "1" ? { mengeLV: 150 } : {}) }], abrufe: [{ datum: "2026-12-04", mengen: { "1": 120 } }] }] },
  ],
  // MESURE · ligne 30 (?mess=1) : l'étape du LN par Schicht (sid), comme la rend public.zwilling_messung_ln_stufen
  lnStufen: { dokumente: 6, stand: W.JETZT, sids: Object.fromEntries([
    ...[0, 1, 2, 3, 4].map((d) => [`${W.W49}-A-${d}`, "akzeptiert"]), ...[0, 1, 2].map((d) => [`${W.W49}-B-${d}`, "versendet"]),
    [`${W.W49}-B-3`, "freigegeben"], ...[0, 1, 2].map((d) => [`${W.W50}-A-${d}`, "unterschrieben"]), [`${W.W49}-C-4`, "korrektur"],
  ]) } } : {}) };

createRoot(document.getElementById("root")).render(
  <div className="shell"><aside className="side no-print" aria-label="Menü (Attrappe)" /><main className="main"><div className="content">
    <StundenKetteAnsicht daten={daten} faelle={W.faelle()} heute={W.HEUTE} jetzt={new Date(W.JETZT)} darf setzen={async () => ({})} />
  </div></main></div>,
);
