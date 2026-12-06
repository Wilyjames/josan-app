// ============================================================
//  M40-P8 (06.12) lot T15-bis · SCÈNE DE LA PORTE VISUELLE (D9) des accroches S104–S108 (t15bis.md §2 point 3).
//  Les VRAIS écrans « Vorschläge des Netzes » (NetzVorschlaege, Leitung) et « Verbindungen (Stufe) » (NetzVerbindungen,
//  ouvert, groupe « Ein Fakt startet einen Ablauf » déplié), sous la VRAIE feuille, .app-bg comme dans l'app.
//  ?an=1 → clé netz:signale_server_plan_1204 « an » ; sinon absente (AUS). ?dark=1 → html[data-theme=dark].
//  Aucune API nouvelle : la même scène tourne sur la base d'avant (AVANT) et sur la branche (APRÈS).
//  DONNÉES INVENTÉES (ids d'app ne-…, sid-…, ma-…, fg-…), aucun nom de personne, aucune donnée de paie. Aucun réseau.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import NetzVorschlaege from "../../components/NetzVorschlaege.jsx";
import NetzVerbindungen from "../../components/NetzVerbindungen.jsx";

const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
try { localStorage.clear(); } catch { /* */ }
schalterLeserSetzen(() => (q.get("an") === "1" ? { "netz:signale_server_plan_1204": "an" } : {}));
const F = [{ id: "einsatzleitung", name: "Einsatzleitung" }, { id: "magazin", name: "Magazin" }, { id: "fuhrpark", name: "Fuhrpark" }];
const schritt = (f, titel) => [{ nr: 1, funktion_id: f, titel, frist_werktage: 2 }];
const M = [
  { id: "problem_baustelle", name: "Problem auf der Baustelle", version: 1, schritte: schritt("einsatzleitung", "Problem klären") },
  { id: "fahrzeug_nehmen", name: "Fahrzeug nehmen", version: 1, schritte: schritt("fuhrpark", "Fahrzeug zuordnen") },
  { id: "unterkunft", name: "Unterkunft", version: 1, schritte: schritt("einsatzleitung", "Bett klären") },
  { id: "fahrgemeinschaft_ausfall", name: "Fahrgemeinschaft fällt aus", version: 1, schritte: schritt("einsatzleitung", "Fahrt neu planen") },
  { id: "material_verlust", name: "Material verloren", version: 1, schritte: schritt("magazin", "Verbleib klären") },
];
const uuid = (n) => `${n}${n}${n}${n}${n}${n}${n}${n}-${n}${n}${n}${n}-4${n}${n}${n}-8${n}${n}${n}-${n.repeat(12)}`;
const V = [
  ["1", "problem_baustelle", "plan:schicht_problem", "sid-t15p-1", "S104"],
  ["2", "fahrzeug_nehmen", "plan:fahrzeug_bedarf", "ma-t15p-1.20261130", "S105"],
  ["3", "unterkunft", "plan:unterkunft_fehlt", "ma-t15p-2.20261204", "S106"],
  ["4", "fahrgemeinschaft_ausfall", "plan:fahrt_nach_planaenderung", "fg-t15p-1", "S107"],
  ["5", "material_verlust", "plan:material_nicht_bereit", "ne-t15p-1", "S108"],
].map(([n, ablauf, typ, objekt, draht]) => ({ id: uuid(n), tun: "starten", ablauf_id: ablauf, nr: null, anlass: `${typ}:${objekt}`,
  quelle: `ereignis:${typ}`, draht_id: draht, stufe: 1, objekt, erstellt_am: "2026-12-05T08:15:00Z" }));
const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);
const repo = { lesen: async () => V, entscheiden: async () => ({ ok: true }) };
const vrepo = { lesen: async () => [], setzen: async () => ({ ok: true }) };
createRoot(document.getElementById("root")).render(
  <div className="app-bg">
    <main className="content">
      <div className="tb-modul" data-anker="t15bis.vorschlaege">
        <NetzVorschlaege darfEntscheiden modelle={M} funktionen={F} ich={{ name: "Leitung", drole: "chefin" }} start={V} repo={repo}
          verbindungenRepo={vrepo} jetzt={Date.parse("2026-12-06T10:00:00Z")} />
      </div>
      <div className="tb-modul" data-anker="t15bis.verbindungen">
        <NetzVerbindungen modelle={M} repo={vrepo} start={[]} startOffen startGruppen={["S"]} />
      </div>
    </main>
  </div>
);
