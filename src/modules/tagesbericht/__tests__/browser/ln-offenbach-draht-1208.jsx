// ============================================================
//  M3-LN (08.12) · SCÈNE DE LA PORTE VISUELLE des liens R39 / S109 (clé ln:offenbach_signal_1208), modèle t15bis-accroches.
//  Les VRAIS écrans « Vorschläge des Netzes » et « Verbindungen (Stufe) » (groupes S et R dépliés), sous la VRAIE feuille.
//  ?an=1 → clé « an » ; sinon absente (AUS). ?dark=1 → html[data-theme=dark]. DONNÉES INVENTÉES (LN « lnf1 »), aucun nom, aucune paie.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import NetzVorschlaege from "../../components/NetzVorschlaege.jsx";
import NetzVerbindungen from "../../components/NetzVerbindungen.jsx";

const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
try { localStorage.clear(); } catch { /* */ }
schalterLeserSetzen(() => (q.get("an") === "1" ? { "ln:offenbach_signal_1208": "an" } : {}));
const F = [{ id: "ln_ausgang", name: "LN-Ausgang" }, { id: "rechnungswesen", name: "Rechnungswesen" }];
const M = [
  { id: "ln_anforderung", name: "LN anfordern", version: 1, schritte: [1, 2, 3].map((nr) => ({ nr, funktion_id: "ln_ausgang", titel: `LN Schritt ${nr}`, frist_werktage: 2 })) },
  { id: "einsatz_zur_rechnung", name: "Einsatz zur Rechnung", version: 1, schritte: [{ nr: 1, funktion_id: "rechnungswesen", titel: "Rechnung vorbereiten", frist_werktage: 2 }] },
];
const OBJ = "ln-ruecklauf-ok:lnf1";
const V = [
  { id: "11111111-1111-4111-8111-111111111111", tun: "melden", ablauf_id: "ln_anforderung", nr: 3, draht_id: "R39" },
  { id: "22222222-2222-4222-8222-222222222222", tun: "starten", ablauf_id: "einsatz_zur_rechnung", nr: null, draht_id: "S109" },
].map((v) => ({ ...v, anlass: `ln_ruecklauf_bestaetigt:${OBJ}`, quelle: "glocke:ln_ruecklauf_bestaetigt", stufe: 1, objekt: OBJ, erstellt_am: "2026-12-08T08:15:00Z" }));
const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);
const repo = { lesen: async () => V, entscheiden: async () => ({ ok: true }) };
const vrepo = { lesen: async () => [], setzen: async () => ({ ok: true }) };
createRoot(document.getElementById("root")).render(
  <div className="app-bg">
    <main className="content">
      <div className="tb-modul" data-anker="lnoff.vorschlaege">
        <NetzVorschlaege darfEntscheiden modelle={M} funktionen={F} ich={{ name: "Leitung", drole: "chefin" }} start={V} repo={repo}
          verbindungenRepo={vrepo} jetzt={Date.parse("2026-12-08T10:00:00Z")} />
      </div>
      <div className="tb-modul" data-anker="lnoff.verbindungen">
        <NetzVerbindungen modelle={M} repo={vrepo} start={[]} startOffen startGruppen={["S", "R"]} />
      </div>
    </main>
  </div>
);
