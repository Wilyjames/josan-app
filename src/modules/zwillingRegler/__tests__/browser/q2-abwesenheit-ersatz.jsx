// ============================================================
//  Z1 · Q2 ligne 93 (13.12.2026) — SCÈNE « Deckung: Ersatz nach Wirkung » (captures). DONNÉES INVENTÉES, aucun réseau utile.
//  ?v=urlaub : l'aperçu Urlaub réel (raccord 7) + le panneau, appel réel (sans serveur : le refus en allemand)
//  ?v=srv : le panneau seul, la réponse du serveur injectée (forme de HF3)
//  ?v=band : la bande Zwilling du plan, liste ouverte, un fait « ausfall » de la file   ?prem=1   ?dark=1
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import ImpaktVorschau from "../../etape5/ImpaktVorschau.jsx";
import ZwillingModulBand from "../../etape5/ZwillingModulBand.jsx";
import AbwesenheitErsatz from "../../q2/AbwesenheitErsatz.jsx";
import { zellenImZeitraum } from "../../q2/abwesenheitErsatz.js";
import { planWochen } from "../hotfix-regler-1213.welt.js";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
_readFromFuerBank({ "zwilling:modul_band_1213": "an", "zwilling:q2_konzept_1213": "an", ...(q.get("prem") === "1" ? { "zwilling:premium_ueberall_1213": "an" } : {}) });
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

const WEEKS = planWochen("2026-12-16");
const ANTRAG = { id: "u1", typ: "urlaub", name: "Person n10 (erfunden)", von: "2026-12-14", bis: "2026-12-17" };
const Z = zellenImZeitraum(WEEKS, ANTRAG);
const OPT = (a, b) => ({ optionen: [{ rang: 1, name: a, text: "Woche: 16 h · an dem Tag frei" }, { rang: 2, name: b, text: "Woche: 24 h · an dem Tag frei" }, { rang: 3, name: "Ersatz C (erfunden)", text: "Woche: 30 h" }],
  grund: null, weitere: 2, ausgeschlossen: { eingeplant: 3, abwesend: 1 } });
const START = { [`${Z[0].tag}|${Z[0].block}|${Z[0].tagnr}|${Z[0].pi}`]: OPT("Ersatz A (erfunden)", "Ersatz B (erfunden)"),
  [`${Z[1].tag}|${Z[1].block}|${Z[1].tagnr}|${Z[1].pi}`]: OPT("Ersatz B (erfunden)", "Ersatz D (erfunden)"),
  [`${Z[2].tag}|${Z[2].block}|${Z[2].tagnr}|${Z[2].pi}`]: { optionen: [], grund: "niemand_frei" } };
const AUSFALL = { id: "ereignis:ausfall:schicht:0a1b2c3d4e5f6a7b", regel: "ausfall", schwere: "orange", text: "Schicht am 15.12. ist offen", ziel: "plan",
  anker: null, anzahl: null, beleg: {}, nichtGemessen: false, zwillingVia: "zustand", zustandQuelle: "ereignis", tag: "2026-12-15" };

function Szene() {
  if (q.get("v") === "band") return <ZwillingModulBand view="plan" drole="einsatzleiter" welt={{}} ansichten={["plan"]} go={() => {}} faelle={[AUSFALL]} listeOffen />;
  return (
    <div className="sx-karte" style={{ padding: 16 }}>
      <p style={{ margin: "0 0 8px", fontSize: "var(--fs-sm)", color: "var(--tx-muted)" }}>Urlaubsantrag · 14.12.–17.12. · [Genehmigen] [Ablehnen]</p>
      {q.get("v") === "srv" ? <AbwesenheitErsatz zellen={Z} start={START} /> : <ImpaktVorschau geste="urlaub" antrag={ANTRAG} weeks={WEEKS} an welt={{}} profil="verwaltung" lektionen={[]} />}
    </div>
  );
}
if (q.get("offen") === "1") setTimeout(() => { document.querySelectorAll("details.ziv").forEach((d) => { d.open = true; }); }, 300);   // Q2 ligne 89 : la carte ouverte (les trois options)
createRoot(document.getElementById("root")).render(
  <div className="shell"><aside className="side no-print" aria-label="Menü (Attrappe)" /><main className="main"><div className="content"><Szene /></div></main></div>,
);
