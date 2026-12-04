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

const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const name = (id) => id.split("_").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
const M = Object.entries(FX.modelle).map(([id, ss]) => ({ id, name: name(id), version: 1,
  schritte: ss.map((s) => ({ nr: s.nr, funktion_id: s.funktion_id, titel: s.titel, frist_werktage: s.frist_werktage })) }));
const F = [...new Set(M.flatMap((m) => m.schritte.map((s) => s.funktion_id)))].map((id) => ({ id, name: name(id) }));
const SPERRE = { "vertretung:einsatzleitung": "vier_augen", "vertretung:buchhaltung": "vier_augen", "vertretung:personal_lohn": "lohn", "vertretung:verwaltung": "lohn" };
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
