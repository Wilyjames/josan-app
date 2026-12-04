// ============================================================
//  ZWILLING · SCÈNE DU BANC NAVIGATEUR « Verteilung übernehmen » (zwilling-verteilung-1204-browser.test.js ; M10-A4, 04.12, lot T16).
//  Reprise et adaptation de la scène de la branche m10/zw-verteilung-1204 (a611b3562d) à la carte de cette branche.
//  La VRAIE carte (VerteilungKarte) sous la VRAIE feuille, au volume de l'analyse (53 Abläufe, 251 étapes, fixture
//  verteilung-vorschlag-1204.json : ids, fonctions, titres). Client Supabase simulé (aucun réseau) qui garde l'état ;
//  les appels sont comptés (window.__rufe). ?dark=1 → html[data-theme=dark]. DONNÉES INVENTÉES, aucune donnée de paie.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { _bancVerteilungClientSetzen } from "../../verteilungDienst.js";
import VerteilungKarte from "../../components/VerteilungKarte.jsx";
import FX from "../fixtures/verteilung-vorschlag-1204.json";
import E1 from "../fixtures/e1-ablaufvorlagen-staging.json";   // M40-V16 : les noms lisibles (voir plus bas)
import { readFromKarte, schalterLeserSetzen } from "../../../../lib/schalterKarte.js";

// M40-V16 (04.12) porte visuelle T16 : la carte des clés de PROD (ui:entete_alle_1123, ui:entete_modell_1123, ln:struktur_1203,
// ui:zentrale_kopf = an) + les clés du lot AN, comme dans le Cockpit qui monte la carte. DONNÉES INVENTÉES.
const KARTE = Object.freeze({ ...readFromKarte(), "ui:entete_alle_1123": "an", "ui:entete_modell_1123": "an", "ln:struktur_1203": "an",
  "ui:zentrale_kopf": "an", "tagesbericht:netz": "an", "netz:cockpit_1202": "an", "netz:verteilung_1204": "an", "zwilling:verteilung_1204": "an" });
schalterLeserSetzen(() => KARTE);
window.__karte = KARTE;

const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
// M40-V16 (04.12) porte visuelle, défaut (a) : plus de noms translittérés depuis les ids (« Fuhrpark Uebergabe »). Les noms viennent de la
// source existante : la lecture seule staging du 28.11 (fixture E1 : tagesbericht_funktionen.name et tagesbericht_ablaeufe.name, aucun nom
// de personne), comme le Cockpit les passe à la carte (Stamm › funktionen, modèles lus). Deux fonctions plus récentes que cette lecture :
// leur nom dans l'export prod lecture seule du 28.11 (travail/M8/ablaeufe/ablaeufe-prod-20261128.json).
const NAME_F = Object.fromEntries([...E1.funktionen.map((f) => [f.id, f.name]),
  ["projekt_altlasten_steuer", "Projektmanagement, Altlasten & Steuern"], ["ausschreibung_qm", "Ausschreibungen & Qualitätsmanagement"]]);
const NAME_A = Object.fromEntries(E1.modelle.map((m) => [m.id, m.name]));
const name = (id) => NAME_A[id] || NAME_F[id] || id;
const M = Object.entries(FX.modelle).map(([id, ss]) => ({ id, name: name(id), version: 1,
  schritte: ss.map((s) => ({ nr: s.nr, funktion_id: s.funktion_id, titel: s.titel, frist_werktage: s.frist_werktage })) }));
const F = [...new Set(M.flatMap((m) => m.schritte.map((s) => s.funktion_id)))].map((id) => ({ id, name: name(id) }));
const SPERRE = { "vertretung:einsatzleitung": "vier_augen", "vertretung:buchhaltung": "vier_augen", "vertretung:personal_lohn": "lohn", "vertretung:verwaltung": "lohn" };
// ?int6=1 : le serveur de l'INTÉGRATION 6 (20261204201980, décision M10 71) — les 3 étapes des Abläufe classés « paie » arrivent
// « gesperrt » / grund « lohn » (elles gardent leur porteur d'aujourd'hui). Le client ne juge rien : il affiche ce que le serveur dit.
if (q.get("int6") === "1") for (const id of ["schritt:fahrzeug_schaden#2", "schritt:material_verlust#2", "schritt:material_verlust#5"]) SPERRE[id] = "lohn";
const zustand = { version: 0, versionen: [], stand: "0123456789abcdef0123456789abcdef", angewendet: new Set() };
const lesen = () => ({ an: true, heute: "2026-12-04", stand: zustand.stand,
  liste: Object.fromEntries(["schritte", "aufgaben", "vertretungen", "abteilungen"].map((t) => [t, FX.liste[t].map((e) => ({ ...e,
    ...(t === "schritte" ? { klasse: FX.modelle[e.ablauf_id].find((x) => x.nr === e.nr).klasse, ablauf_name: name(e.ablauf_id) } : {}),
    ...(SPERRE[e.id] ? { zustand: "gesperrt", grund: SPERRE[e.id] } : zustand.angewendet.has(e.id) ? { zustand: "schon", grund: null } : { zustand: "anwendbar", grund: null }) }))])),
  versionen: zustand.versionen.slice().reverse() });
window.__rufe = [];
_bancVerteilungClientSetzen({ rpc: async (n, a) => {
  window.__rufe.push(n);
  if (n === "netz_verteilung_lesen") return { data: lesen(), error: null };
  if (n === "netz_verteilung_uebernehmen") {
    if (!a.p_ergebnis || a.p_ergebnis.stand !== zustand.stand || a.p_ergebnis.anzahl !== a.p_auswahl.length) return { data: null, error: { code: "55000", message: "Erst durchspielen" } };
    if (a.p_stand !== zustand.stand) return { data: null, error: { code: "PT409", message: "Inzwischen geändert" } };
    zustand.version += 1; zustand.stand = zustand.stand.split("").reverse().join("");
    a.p_auswahl.forEach((id) => zustand.angewendet.add(id));
    zustand.versionen.forEach((v) => { v.gilt = false; });
    zustand.versionen.push({ version: zustand.version, art: "anwenden", anzahl: a.p_auswahl.length, grund: a.p_grund, geaendert_am: "2026-12-04T10:00:00Z", von_ich: true, gilt: true, zurueck_auf: null });
    return { data: { version: zustand.version, angewendet: a.p_auswahl.length, eingestuft: 14, neu_einzustufen: 4 }, error: null };
  }
  if (n === "netz_verteilung_zurueck") {
    zustand.version += 1; zustand.stand = zustand.stand.split("").reverse().join(""); zustand.angewendet.clear();
    zustand.versionen.forEach((v) => { v.gilt = false; });
    zustand.versionen.push({ version: zustand.version, art: "zurueck", anzahl: 0, grund: a.p_grund, geaendert_am: "2026-12-04T11:00:00Z", von_ich: true, gilt: false, zurueck_auf: a.p_version });
    return { data: { version: zustand.version, zurueck_auf: a.p_version }, error: null };
  }
  return { data: null, error: { code: "42883", message: "unbekannt" } };
} });
const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);
createRoot(document.getElementById("root")).render(
  <main className="content app-bg">
    <div className="tb-modul" data-anker="tagesbericht.team">
      <VerteilungKarte modelle={M} funktionen={F} />
    </div>
  </main>
);
