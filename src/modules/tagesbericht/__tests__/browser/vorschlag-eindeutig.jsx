// ============================================================
//  M3 (08.12) netz:vorschlag_eindeutig_1208 · SCÈNE DE LA PORTE VISUELLE : le VRAI Cockpit (NetzCockpit) sous la vraie feuille,
//  clé AN, les propositions APRÈS la correction serveur (une par protocole) et trois Tankbelege. ?dark=1 → thème sombre.
//  DONNÉES INVENTÉES (« Muster A/B/C », Kennzeichen fictifs).
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import NetzCockpit from "../../components/NetzCockpit.jsx";
import { FUHRPARK, M, F, VORSCHLAEGE, LEITUNG, ECHT, VERSIONEN, JETZT } from "../_vorschlag-eindeutig-daten.js";

const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
try { localStorage.clear(); } catch { /* */ }
schalterLeserSetzen(() => ({ "netz:vorschlag_eindeutig_1208": "an" }));
const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);
window.__rufe = [];
const netzRepo = { lesen: async () => VORSCHLAEGE, echtStatus: async () => ECHT, entscheiden: async (a) => { window.__rufe.push(a); return { ok: true }; } };
const leitungRepo = { lesen: async () => LEITUNG, entscheiden: async () => ({ ok: true }) };
const steuerungRepo = { versionen: async () => VERSIONEN };
createRoot(document.getElementById("root")).render(
  <div className="app-bg">
    <main className="content">
      <div className="tb-modul">
        <NetzCockpit an={{ netz: true, leitung: true, steuerung: true, echt: true }} modelle={M} funktionen={F} ich={{ name: "Leitung", drole: "chefin" }}
          jetzt={JETZT} start={{ vorschlaege: VORSCHLAEGE, leitung: LEITUNG, echt: ECHT, versionen: VERSIONEN, fuhrpark: FUHRPARK }}
          netzRepo={netzRepo} leitungRepo={leitungRepo} steuerungRepo={steuerungRepo} />
      </div>
    </main>
  </div>
);
