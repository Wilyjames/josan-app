// ============================================================
//  M40-T1G (04.12) — SCÈNE DU BANC NAVIGATEUR du lot T1-greffe (schritt-ende-greffe-1204-browser.test.js). Le VRAI composant
//  « Meine Ablauf-Schritte » sous la vraie feuille, dans `.app-bg`, avec les clés de prod ; client Supabase simulé (aucun réseau).
//  ?an=1        clé zwilling:schritt_ende_1204 « an » (sinon absente : l'écran d'hier)
//  ?fall=liste  deux étapes nées du moteur (une avec le nom du Stamm, une SANS nom : l'identifiant tel quel, D9)
//  ?fall=nicht  la lecture échoue (55000 clé serveur éteinte) → « Nicht gelesen. »
//  ?fall=refus  la lecture réussit, « Erledigt » est refusé (42501) → le refus en mots
//  ?dark=1      html[data-theme=dark]
//  DONNÉES INVENTÉES.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _bancSchrittEndeClientSetzen } from "../../zwillingSchrittEnde.js";
import MeineAblaufSchritte from "../../components/MeineAblaufSchritte.jsx";

const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const fall = q.get("fall") || "liste";
const PROD = { "ui:entete_alle_1123": "an", "ui:entete_modell_1123": "an", "ln:struktur_1203": "an", "ui:zentrale_kopf": "an",
  "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an" };
schalterLeserSetzen(() => (q.get("an") === "1" ? { ...PROD, "zwilling:schritt_ende_1204": "an" } : { ...PROD }));

let offen = [
  { vorgang: "00000000-0000-4000-8000-00000000a001", ablauf: "arbeitsunfall", name: "Arbeitsunfall", nr: 2, anzahl: 3, titel: "Unfallmeldung an die BG", frist: "2026-12-07" },
  { vorgang: "00000000-0000-4000-8000-00000000a002", ablauf: "fahrgemeinschaft_ausfall", name: "fahrgemeinschaft_ausfall", nr: 3, anzahl: 3, titel: "Ersatzfahrt bestätigen", frist: null },
];
window.__rufe = [];
const fehler = (code, message) => ({ data: null, error: { code, message } });
_bancSchrittEndeClientSetzen({ rpc: async (n, a) => {
  window.__rufe.push(n);
  if (n === "netz_schritt_ende_meine") return fall === "nicht" ? fehler("55000", "Erledigt ist ausgeschaltet") : { data: { schritte: offen }, error: null };
  if (n === "netz_schritt_erledigt") {
    if (fall === "refus") return fehler("42501", "Keine Berechtigung");
    offen = offen.filter((x) => x.vorgang !== a.p_vorgang);
    return { data: { vorgang: a.p_vorgang, stand: "geschlossen", zustand: "ausgefuehrt" }, error: null };
  }
  return { data: null, error: null };
} });
const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);

const SCHRITT = { aufgabe: { id: "t-1", deadline: "2026-12-04" }, name: "Urlaubsantrag", nr: 2, anzahl: 3, schritt: { titel: "Einsatz planen" }, naechster: null };
const gesten = { meine: async () => ({ schritte: [SCHRITT] }), weitergeben: async () => ({}) };
createRoot(document.getElementById("root")).render(
  <div className="app-bg"><main className="content"><div className="tb-modul" data-anker="tagesbericht.team">
    <MeineAblaufSchritte heute="2026-12-04" gesten={gesten} ich={{ kontoId: "k-1", name: "Büro", drole: "verwaltung" }} />
  </div></main></div>
);
