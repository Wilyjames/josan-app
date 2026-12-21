// ============================================================
//  ZWILLING · SCÈNE DU BANC NAVIGATEUR QV-2 + ENTLASTUNG (zwilling-qv2-entlastung-1203-browser.test.js ; M10, 03.12).
//  Clé zwilling:qv2_entlastung_1203 « an ». Client Supabase simulé (aucun réseau). DONNÉES INVENTÉES (ids du catalogue du jumeau).
//  ?sicht=el          « Meine Ablauf-Schritte » de l'Einsatzleitung (le vrai composant) + « Mein Teil des Netzes » en lecture
//  ?sicht=abteilung   idem pour une Abteilung (Fuhrpark), sans étape ouverte
//  ?sicht=entlastung  le VRAI onglet « Abläufe » (Leitung) avec la carte « Entlastung Einsatzleitung » (modèles = catalogue du 28.11)
//  ?dark=1            html[data-theme=dark]
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _bancNetzClientSetzen } from "../../netzVorschlaege.js";
import { _bancClientSetzen } from "../../repository.js";
import AblaufVerwaltung from "../../components/AblaufVerwaltung.jsx";
import MeineAblaufSchritte from "../../components/MeineAblaufSchritte.jsx";
import { WAS_SPEICHER } from "../../components/NetzCockpit.jsx";
import G from "../../../../lib/zwilling/katalogModelle.gen.json";
import { VORSCHLAEGE, LEITUNG, VERSIONEN, ECHT, KARTE_NETZ, JETZT } from "../_netz-cockpit-daten.js";

const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
try { localStorage.clear(); localStorage.setItem(WAS_SPEICHER, "zu"); } catch { /* */ }
const sicht = q.get("sicht") || "el";
schalterLeserSetzen(() => ({ ...KARTE_NETZ, "netz:cockpit_1202": "an", "zwilling:was_waere_1203": "an", "zwilling:messung_1203": "an",
  "zwilling:qv2_entlastung_1203": "an" }));

const NAMEN = { einsatzleitung: "Einsatzleitung", sicherung: "Sicherung", fuhrpark_uebergabe: "Fuhrpark-Übergabe", verwaltung: "Verwaltung",
  personal_lohn: "Personal & Lohn", tank_ln: "Tank", qm: "QM" };
const F = G.funktionen.map((f) => ({ id: f.id, name: NAMEN[f.id] || f.id.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase()) }));
const LS = { stichtag: "2026-12-03", profil: sicht === "abteilung" ? "abteilung" : "einsatzleitung", gelesen: { dossiers: true, aufgaben: true },
  netz: { gruen: 2, orange: 1, rot: 1, laeufe: [
    { dossier: "d1", ablauf_id: "arbeitsunfall", nr: 2, funktion_id: "sicherung", motiv: "kein_traeger", farbe: "rot", frist: "2026-12-04" },
    { dossier: "d2", ablauf_id: "fahrgemeinschaft_ausfall", nr: 1, funktion_id: "einsatzleitung", motiv: "verspaetet", farbe: "orange", frist: "2026-12-01" },
    { dossier: "d3", ablauf_id: "fahrgemeinschaft_ausfall", nr: 2, funktion_id: "fuhrpark_uebergabe", motiv: null, farbe: "gruen", frist: "2026-12-09" },
    { dossier: "d4", ablauf_id: "tank_kontrolle", nr: 2, funktion_id: "fuhrpark_uebergabe", motiv: null, farbe: "gruen", frist: "2026-12-10" }],
    funktionen: [] }, blockaden: {}, masse: { fenster_tage: 90, im_soll_anteil: 0.75, signale: { offen: 2, angenommen: 1, verworfen: 0, automatisch_geschlossen: 0 } } };
const MESS = { tage: 30, von: "2026-11-03", bis: "2026-12-02", gesamt: { n: 42, median_wt: 2, mit_frist: 40, im_soll: 30 },
  schritte: [{ ablauf_id: "fahrgemeinschaft_ausfall", nr: 1, funktion_id: "einsatzleitung", n: 7, median_wt: 2 }],
  funktionen: [{ funktion_id: "fuhrpark_uebergabe", n: 20, median_wt: 1 }, { funktion_id: "sicherung", n: 9, median_wt: 1 }],
  engpaesse: [], auto_geschlossen: 0, auto_gruende: {} };
const DATEN = { netz_leitstand: LS, tagesbericht_stamm_lesen: { funktionen: F }, tagesbericht_netz_vorschlaege_lesen: VORSCHLAEGE, netz_leitung_lesen: LEITUNG,
  netz_echt_status: ECHT, netz_steuerung_versionen: VERSIONEN, netz_messung: MESS,
  netz_schutz_einstufung: { an: true, anzahl_offen: 0, anzahl_frei: 0, offen: [], klassen: {} } };
window.__rufe = [];
const client = { rpc: async (n) => { window.__rufe.push(n); return { data: n in DATEN ? DATEN[n] : null, error: null }; } };
_bancNetzClientSetzen(client); _bancClientSetzen(client);
const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);

const SCHRITT = { aufgabe: { id: "t-1", deadline: "2026-12-04" }, name: "Urlaubsantrag", nr: 2, anzahl: 3, schritt: { titel: "Einsatz planen" }, naechster: null };
const meineGesten = { meine: async () => ({ schritte: sicht === "el" ? [SCHRITT] : [] }), weitergeben: async () => ({}) };
const LAUFEND = [{ kette: { id: "funktion_folge:fahrgemeinschaft_ausfall:k1", kontext: {} },
  lage: [{ nr: 1, funktion_id: "einsatzleitung", frist_werktage: 1, stand: "offen" }, { nr: 2, funktion_id: "fuhrpark_uebergabe", frist_werktage: 1, stand: "spaeter" }] }];
const inhalt = sicht === "entlastung"
  ? <AblaufVerwaltung repo={{ lesen: async () => G.modelle }} stamm={{ stammLesen: async () => ({ funktionen: F }) }} gesten={{ liste: async () => ({ ketten: LAUFEND }) }}
      ich={{ name: "Leitung", drole: "chefin" }} jetzt={JETZT} />
  : <MeineAblaufSchritte heute="2026-12-03" gesten={meineGesten} ich={{ kontoId: "k-1", name: "Büro", drole: sicht === "el" ? "einsatzleiter" : "fuhrpark" }} />;
createRoot(document.getElementById("root")).render(
  <main className="content"><div className="tb-modul" data-anker="tagesbericht.team">{inhalt}</div></main>
);
