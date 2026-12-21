// ============================================================
//  N1 (13.12.2026) · SCÈNE DES CAPTURES DE LA LIGNE 215 (scripts/n1-captures-215.mjs) — copie de netz-cockpit.jsx (M9, 02.12) avec,
//  en plus, les clés des trois cartes qui doublent le catalogue (Eskalation-Verantwortung, Profil-Verteilung v3, Stufe 3) ;
//  ?rueckbau=1 : + zwilling:alt_rueckbau_1213 et zwilling:katalog_verteilung_1213 « an » (la règle katalogErsetzt).
//  Reprise de la scène d'origine :
//  Le VRAI onglet « Abläufe » (AblaufVerwaltung) sous la VRAIE feuille de l'app, dans le cadre de l'équipe (.tb-modul),
//  clé netz:cockpit_1202 « an » et les clés des blocs du réseau. Client Supabase simulé (aucun réseau).
//  ?dark=1 html[data-theme=dark] · ?was=zu  « Was ist das hier? » déjà replié · ?leer=1  rien en attente · ?nach=1  r3c « Nachtragen ».
//  ?ww=1  M9 (03.12) : les clés zwilling:was_waere_1203 et zwilling:messung_1203 « an » (cartes « Was wäre, wenn? » et « So läuft
//         es »), des affectations dans le Stamm, une réponse de netz_messung.
//  ?t9=1  M10 (04.12) lot T9 (avec ?ww=1) : + la clé zwilling:was_waere_komplett_1204 « an », des modèles aux ids du câblage réel
//         (un fait, un sous-Ablauf, une suite), une fonction sans personne, un verlauf (étapes suivies par le moteur), une mesure.
//  DONNÉES INVENTÉES.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";   // les modules du Zwilling lisent backendFlag (rueckbauAn, verteilungAn)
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
const t9 = ww && q.get("t9") === "1";
const F9 = [{ id: "sicherung", name: "Sicherung" }];
const M9 = [
  { id: "neue_baustelle", name: "Neue Baustelle", version: 1, schritte: [{ nr: 1, funktion_id: F[0].id, titel: "Angebot schreiben", frist_werktage: 2 },
    { nr: 2, funktion_id: F[1].id, titel: "Sicherungspläne erstellen", frist_werktage: 3 }, { nr: 3, funktion_id: F[0].id, titel: "Rechnung vorbereiten", frist_werktage: 2 }] },
  { id: "sicherungsplan", name: "Sicherungsplan", version: 1, schritte: [{ nr: 1, funktion_id: "sicherung", titel: "Plan zeichnen", frist_werktage: 4 },
    { nr: 2, funktion_id: F[1].id, titel: "Plan prüfen", frist_werktage: 1 }] },
  { id: "arbeitsunfall", name: "Arbeitsunfall", version: 1, schritte: [{ nr: 1, funktion_id: F[1].id, titel: "Unfall aufnehmen", frist_werktage: 1 },
    { nr: 2, funktion_id: F[0].id, titel: "Unfall melden", frist_werktage: 2 }] },
  { id: "abwesenheit_ersatz", name: "Ersatz finden", version: 1, schritte: [{ nr: 1, funktion_id: F[0].id, titel: "Ersatz suchen", frist_werktage: 1 }] },
];
const rueckbau = q.get("rueckbau") === "1";
const KARTEN_215 = { "zwilling:eskalation_1204": "an", "zwilling:eskalation_verantwortung_1204": "an", "zwilling:rejeu_reglage_1203": "an",
  "netz:profil_verteilung_1207": "an", "netz:stufe3_vorschlag_1204": "an", ...(rueckbau ? { "zwilling:alt_rueckbau_1213": "an", "zwilling:katalog_verteilung_1213": "an" } : {}) };
const KARTE_215 = { ...KARTE_NETZ, ...KARTEN_215, "netz:cockpit_1202": "an", ...(steuern === "weiter" ? { "netz:echt_fortsetzen_1202": "an" } : {}),
  ...(ww ? { "zwilling:was_waere_1203": "an", "zwilling:messung_1203": "an" } : {}), ...(t9 ? { "zwilling:was_waere_komplett_1204": "an" } : {}) };
schalterLeserSetzen(() => KARTE_215);
_readFromFuerBank(KARTE_215);
window.__rufe = [];
const DATEN = { tagesbericht_netz_vorschlaege_lesen: leer ? [] : VORSCHLAEGE, netz_leitung_lesen: leer ? { testmodus: false, offen: [], schritte: [], entschieden: [] } : LEITUNG,
  netz_echt_status: steuern === "weiter" ? { echt: false, automatisch: false } : ECHT, netz_steuerung_versionen: steuern === "weiter" ? { ...VERSIONEN, version: 8 } : VERSIONEN,
  netz_schutz_einstufung: { an: true, anzahl_offen: leer ? 0 : 2, anzahl_frei: 0, offen: [], klassen: {} } };   // r3 : « 2 neue Abläufe – bitte einstufen »
if (ww) DATEN.netz_messung = { tage: 30, von: "2026-11-03", bis: "2026-12-02", gesamt: { n: 42, median_wt: 2, mit_frist: 40, im_soll: 30 }, schritte: [], funktionen: [],
  engpaesse: [{ funktion_id: F[0].id, ueberfaellig: 3, median_wt: 4 }, { funktion_id: F[1].id, ueberfaellig: 0, median_wt: 1 }], auto_geschlossen: 12, auto_gruende: { fakt_da: 12 } };
if (t9) {
  DATEN.netz_messung.schritte = [{ ablauf_id: "neue_baustelle", nr: 1, n: 7, median_wt: 4, mit_frist: 7, im_soll: 5 }];
  DATEN.netz_zwilling_verlauf = { stand: "x", vorgaenge: [
    { id: "v1", ablauf_id: "sicherungsplan", nr: 1, anlass: "a1", herkunft: "motor", funktion_id: "sicherung", frist: "2026-12-04", stand: "offen" },
    { id: "v2", ablauf_id: "neue_baustelle", nr: 3, anlass: "a2", herkunft: "motor", funktion_id: F[0].id, frist: "2026-12-04", stand: "offen" }] };
}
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
const repo = { lesen: async () => (t9 ? [...M, ...M9] : M) };
const stamm = { stammLesen: async () => ({ funktionen: t9 ? [...F, ...F9] : F, ...(ww ? { zuordnungen: [{ funktion_id: F[0].id, art: "vertretung", gueltig_ab: "2026-01-01", archiviert: false },
  ...(t9 ? [{ funktion_id: F[0].id, art: "haupt", gueltig_ab: "2026-01-01" }, { funktion_id: F[1].id, art: "haupt", gueltig_ab: "2026-01-01" }] : [])] } : {}) }) };
const gesten = { liste: async () => ({ ketten: leer ? [] : LAUFEND }) };
createRoot(document.getElementById("root")).render(
  <main className="content">
    <div className="tb-modul" data-anker="tagesbericht.team">
      <AblaufVerwaltung repo={repo} stamm={stamm} gesten={gesten} ich={{ name: "Leitung", drole: "chefin" }} jetzt={JETZT} />
    </div>
  </main>
);
