// ============================================================
//  NETZ · SCÈNE DU BANC NAVIGATEUR « Cockpit » (netz-cockpit-1202-browser.test.js ; M9, 02.12, lot netz-cockpit-1202).
//  Le VRAI onglet « Abläufe » (AblaufVerwaltung) sous la VRAIE feuille de l'app, dans le cadre de l'équipe (.tb-modul),
//  clé netz:cockpit_1202 « an » et les clés des blocs du réseau. Client Supabase simulé (aucun réseau).
//  ?dark=1 html[data-theme=dark] · ?was=zu  « Was ist das hier? » déjà replié · ?leer=1  rien en attente · ?nach=1  r3c « Nachtragen ».
//  ?ww=1  M9 (03.12) : les clés zwilling:was_waere_1203 et zwilling:messung_1203 « an » (cartes « Was wäre, wenn? » et « So läuft
//         es »), des affectations dans le Stamm, une réponse de netz_messung.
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
// r3d : ?steuern=pause|weiter — le 1er ⏸ / ▶ est refusé (le rouge redit dans la Steuerung, l'Expertenansicht défile), le 2e réussit
const steuern = q.get("steuern") || "";
const ww = q.get("ww") === "1";
schalterLeserSetzen(() => ({ ...KARTE_NETZ, "netz:cockpit_1202": "an", ...(steuern === "weiter" ? { "netz:echt_fortsetzen_1202": "an" } : {}),
  ...(ww ? { "zwilling:was_waere_1203": "an", "zwilling:messung_1203": "an" } : {}) }));
window.__rufe = [];
const DATEN = { tagesbericht_netz_vorschlaege_lesen: leer ? [] : VORSCHLAEGE, netz_leitung_lesen: leer ? { testmodus: false, offen: [], schritte: [], entschieden: [] } : LEITUNG,
  netz_echt_status: steuern === "weiter" ? { echt: false, automatisch: false } : ECHT, netz_steuerung_versionen: steuern === "weiter" ? { ...VERSIONEN, version: 8 } : VERSIONEN,
  netz_schutz_einstufung: { an: true, anzahl_offen: leer ? 0 : 2, anzahl_frei: 0, offen: [], klassen: {} } };   // r3 : « 2 neue Abläufe – bitte einstufen »
if (ww) DATEN.netz_messung = { tage: 30, von: "2026-11-03", bis: "2026-12-02", gesamt: { n: 42, median_wt: 2, mit_frist: 40, im_soll: 30 }, schritte: [], funktionen: [],
  engpaesse: [{ funktion_id: F[0].id, ueberfaellig: 3, median_wt: 4 }, { funktion_id: F[1].id, ueberfaellig: 0, median_wt: 1 }], auto_geschlossen: 12, auto_gruende: { fakt_da: 12 } };
if (steuern === "weiter" && !leer) DATEN.netz_leitung_lesen = { ...LEITUNG, testmodus: true };
let steuerN = 0;
_bancNetzClientSetzen({ rpc: async (n) => { window.__rufe.push(n);
  if (steuern && (n === "netz_steuerung_zurueck" || n === "netz_echt_fortsetzen")) {
    steuerN += 1;
    if (steuerN === 1) return { data: null, error: n === "netz_steuerung_zurueck"
      ? { code: "55000", message: "Zurücksetzen hebt Stufen oder Einstellungen an: nur mit Simulation (zuerst „Zurücksetzen simulieren“)" }
      : { code: "55000", message: "Echtbetrieb nicht freigegeben" } };
    return { data: n === "netz_steuerung_zurueck" ? { version: 9, zurueck_auf: 1 } : { schon_aktiv: false, version: 9, entscheidung: 7, nicht_exakt: [] }, error: null };
  }
  return { data: n in DATEN ? DATEN[n] : null, error: null }; } });
const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);
const repo = { lesen: async () => M };
const stamm = { stammLesen: async () => ({ funktionen: F, ...(ww ? { zuordnungen: [{ funktion_id: F[0].id, art: "vertretung", gueltig_ab: "2026-01-01", archiviert: false }] } : {}) }) };
const gesten = { liste: async () => ({ ketten: leer ? [] : LAUFEND }) };
createRoot(document.getElementById("root")).render(
  <main className="content">
    <div className="tb-modul" data-anker="tagesbericht.team">
      <AblaufVerwaltung repo={repo} stamm={stamm} gesten={gesten} ich={{ name: "Leitung", drole: "chefin" }} jetzt={JETZT} />
    </div>
  </main>
);
