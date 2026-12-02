// ============================================================
//  NETZ · SCÈNE DU BANC NAVIGATEUR « Cockpit » (netz-cockpit-1202-browser.test.js ; M9, 02.12, lot netz-cockpit-1202).
//  Le VRAI onglet « Abläufe » (AblaufVerwaltung) sous la VRAIE feuille de l'app, dans le cadre de l'équipe (.tb-modul),
//  clé netz:cockpit_1202 « an » et les clés des blocs du réseau. Client Supabase simulé (aucun réseau).
//  ?dark=1 html[data-theme=dark] · ?was=zu  « Was ist das hier? » déjà replié · ?leer=1  rien en attente · ?nach=1  r3c « Nachtragen ».
//  DONNÉES INVENTÉES.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _bancNetzClientSetzen, NACHTRAGEN_SPEICHER } from "../../netzVorschlaege.js";
import AblaufVerwaltung from "../../components/AblaufVerwaltung.jsx";
import { M, F, LAUFEND, VORSCHLAEGE, LEITUNG, VERSIONEN, ECHT, KARTE_NETZ, JETZT } from "../_netz-cockpit-daten.js";
import { WAS_SPEICHER } from "../../components/NetzCockpit.jsx";

const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
try { localStorage.clear(); if (q.get("was") === "zu") localStorage.setItem(WAS_SPEICHER, "zu");
  // r3c : ?nach=1 — la 1re proposition a démarré sans que la décision soit écrite (gardé par le navigateur, comme après un rechargement)
  if (q.get("nach") === "1") localStorage.setItem(NACHTRAGEN_SPEICHER, JSON.stringify({ [VORSCHLAEGE[0].id]: { kette: "k1", am: Date.now() } })); } catch { /* */ }
const leer = q.get("leer") === "1";
schalterLeserSetzen(() => ({ ...KARTE_NETZ, "netz:cockpit_1202": "an" }));
window.__rufe = [];
const DATEN = { tagesbericht_netz_vorschlaege_lesen: leer ? [] : VORSCHLAEGE, netz_leitung_lesen: leer ? { testmodus: false, offen: [], schritte: [], entschieden: [] } : LEITUNG,
  netz_echt_status: ECHT, netz_steuerung_versionen: VERSIONEN,
  netz_schutz_einstufung: { an: true, anzahl_offen: leer ? 0 : 2, anzahl_frei: 0, offen: [], klassen: {} } };   // r3 : « 2 neue Abläufe – bitte einstufen »
_bancNetzClientSetzen({ rpc: async (n) => { window.__rufe.push(n); return { data: n in DATEN ? DATEN[n] : null, error: null }; } });
const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);
const repo = { lesen: async () => M };
const stamm = { stammLesen: async () => ({ funktionen: F }) };
const gesten = { liste: async () => ({ ketten: leer ? [] : LAUFEND }) };
createRoot(document.getElementById("root")).render(
  <main className="content">
    <div className="tb-modul" data-anker="tagesbericht.team">
      <AblaufVerwaltung repo={repo} stamm={stamm} gesten={gesten} ich={{ name: "Leitung", drole: "chefin" }} jetzt={JETZT} />
    </div>
  </main>
);
