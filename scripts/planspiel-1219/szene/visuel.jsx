// ============================================================
//  PLANSPIEL-3 · 19.12.2026 — SCÈNE DE L'AUDIT VISUEL (scripts/planspiel-1219/visuel-390.mjs). Copie de la scène du banc
//  navigateur de l'hôte (host/__tests__/browser/planspiel.jsx), avec la carte read_from de PROD telle que relevée par COORD
//  (ist-prod-1219-0050.json, valeurs simples) + les 7 clés allumées à 01:40 (COORD). « Mein Zwilling » d'hier = bloc témoin ; la porte, la ville, la feuille de
//  l'app sont les vraies. ?p=<profil> ; ?dark=1. DONNÉES INVENTÉES (l'Übungswelt de la ville). Aucune requête réseau.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "/src/styles.js";
import { setDemo } from "/src/lib/storage.js";
import { schalterLeserSetzen } from "/src/lib/schalterKarte.js";
import { _readFromFuerBank } from "/src/data/backendFlag.js";
import { mitPlanspiel } from "/src/modules/planspiel1215/host/PlanspielTor.jsx";
import IST from "./ist-prod-1219-0050.json";
import { INNEN_SCHALTER } from "/src/modules/planspiel1215/host/innen.js";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
// COORD 01:40 : prod = pose m cff1236f3d ; clés allumées depuis (en plus du relevé 00:50)
const SEIT_0140 = { "concept:v2_quellen_1218": "an", "concept:v2_bedingungen_libell_1218": "an", "concept:v2_dossier_1218": "an", "concept:v2_ausfuehrung_1218": "an",
  "concept:v2_audit_19_1218": "an", "v2audit:g6_wohnort_1218": "an", "v2audit:g3_messung_1218": "an" };
const karte = { ...IST.cles, ...SEIT_0140 };
if (q.get("fix") === "1") karte["fix:planspiel_texte_1219"] = "an";
for (const k of (q.get("an") || "").split(",").map((x) => x.trim()).filter(Boolean)) karte[k] = "an";   // LIVRAISON §B (PLANSPIEL-3) : ?an=clé1,clé2 — ces clés AN en plus de la carte prod
if (q.get("innen") === "1") { karte["planspiel:innen_ansicht_1218"] = "an"; for (const k of Object.values(INNEN_SCHALTER)) karte[k] = "an"; }   // PLANSPIEL-2 (KLICKZONEN 1219) : la couche des intérieurs AN — clic Klickzonen ; absent = AUS (A62 seul)   // VISUEL 1219 : la clé des correctifs de TEXTE (AUS par défaut = prod)
for (const k of (q.get("an") || "").split(",").map((x) => x.trim()).filter(Boolean)) karte[k] = "an";   // LIVRAISON §B (PLANSPIEL-3) : ?an=clé1,clé2 — ces clés AN en plus de la carte prod
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
const Gestern = () => <section className="tb-modul tb-mz" data-anker="mein-zwilling"><h2>Mein digitaler Zwilling</h2><p className="tb-hinweis">Was heute über deine Funktionen bei dir liegt.</p></section>;
const SCHRITTE = [{ name: "Wochenplan-Bestätigung", nr: 2, anzahl: 5, titel: "Wochenplan senden", frist: "2026-12-16" }, { name: "Krankmeldung oder Absage", nr: 1, anzahl: 4, titel: "Ersatz vorschlagen", frist: "2026-12-15" }];
const PROFIL = q.get("p") || "einsatzleiter", LEITUNG = PROFIL === "chefin" || PROFIL === "master";
const laden = async () => ({
  karte,   // comme quellenLesen en prod (aus.karte = readFromKarte())
  soll: { soll: [{ ziel: "gesamt", wert: 0.88, einheit: "anteil" }], darf_regeln: LEITUNG },
  regler: { fristen: [], matrix: [], darf_regeln: LEITUNG },
  selbst: { global: 2, bereiche: [], darf: PROFIL === "chefin" },
  meinZwilling: { schritte: SCHRITTE },
});
const Tor = mitPlanspiel(Gestern, { akteur: () => ({ name: "Person A", drole: PROFIL }), laden });
createRoot(document.getElementById("root")).render(<div className="app-bg"><main className="content" data-szene="bereit"><Tor /></main></div>);
