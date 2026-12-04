// ============================================================
//  ZWILLING · SCÈNE DU BANC NAVIGATEUR « Neue Verteilung der Aufgaben » (zwilling-verteilung-1204-browser.test.js ; M10 04.12, lot T16).
//  La VRAIE carte (VerteilungKarte) sous la VRAIE feuille, au VOLUME du catalogue 1204 (53 Abläufe ; ids, fonctions, délais ;
//  titres d'étape : ceux de la liste, sinon « Schritt n »), noms de fonction dérivés des ids (aucune personne). Client Supabase simulé (aucun
//  réseau) qui garde l'état : netz_verteilung_uebernehmen vérifie le stand et la simulation, pose une version ; netz_verteilung_zurueck
//  la défait. Les appels sont comptés (window.__rufe). ?dark=1 → html[data-theme=dark]. DONNÉES INVENTÉES, aucune donnée de paie.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { _bancVerteilungClientSetzen, VERTEILUNG_1204 } from "../../zwillingVerteilung.js";
import VerteilungKarte from "../../components/VerteilungKarte.jsx";
import KAT from "../../../../lib/zwilling/katalogModelle-1204.gen.json";

const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const name = (id) => id.split("_").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
const F = KAT.funktionen.map((f) => ({ id: f.id, name: name(f.id) }));
const TITEL = new Map(VERTEILUNG_1204.filter((e) => e.art === "schritt").map((e) => [`${e.ablauf_id}#${e.nr}`, e.titel_vorher]));   // les étapes de la liste : leur titre prod
const M = KAT.modelle.map((m) => ({ ...m, name: name(m.id), schritte: m.schritte.map((s) => ({ ...s, titel: TITEL.get(`${m.id}#${s.nr}`) || `Schritt ${s.nr}` })) }));
const zustand = { version: 0, versionen: [], stand: "0123456789abcdef0123456789abcdef" };
const lesen = () => {
  const gilt = zustand.versionen.length ? zustand.versionen[zustand.versionen.length - 1] : null;
  const an = !!(gilt && gilt.art === "uebernehmen");
  return { liste: JSON.parse(JSON.stringify(VERTEILUNG_1204)), stand: zustand.stand, ab: "2026-12-05",
    eintraege: VERTEILUNG_1204.map((e) => ({ id: e.id, zustand: e.art === "vertretung" && e.funktion_id === "steuer" ? "ohne_inhaber" : an ? "uebernommen" : "offen" })),
    ohne_inhaber: ["steuer"], vertretung_rang: true,
    versionen: zustand.versionen.slice().reverse().map((v) => ({ ...v, gilt: an && v.version === gilt.version })) };
};
window.__rufe = [];
_bancVerteilungClientSetzen({ rpc: async (n, a) => {
  window.__rufe.push(n);
  if (n === "netz_verteilung_lesen") return { data: lesen(), error: null };
  if (n === "netz_verteilung_uebernehmen") {
    if (!a.p_simulation || a.p_simulation.stand !== zustand.stand) return { data: null, error: { code: "55000", message: "Simulation fehlt" } };
    if (a.p_stand !== zustand.stand) return { data: null, error: { code: "PT409", message: "Stand veraltet" } };
    zustand.version += 1; zustand.stand = zustand.stand.split("").reverse().join("");
    zustand.versionen.push({ version: zustand.version, art: "uebernehmen", grund: a.p_grund, geaendert_am: "2026-12-04T10:00:00Z" });
    return { data: { version: zustand.version, ab: "2026-12-05", ablaeufe: 14, klassen: 19 }, error: null };
  }
  if (n === "netz_verteilung_zurueck") {
    zustand.version += 1; zustand.stand = zustand.stand.split("").reverse().join("");
    zustand.versionen.push({ version: zustand.version, art: "zurueck", zurueck_auf: a.p_version, grund: a.p_grund, geaendert_am: "2026-12-04T11:00:00Z" });
    return { data: { version: zustand.version }, error: null };
  }
  return { data: null, error: null };
} });
const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);
createRoot(document.getElementById("root")).render(
  <main className="content">
    <div className="tb-modul" data-anker="tagesbericht.team">
      <VerteilungKarte modelle={M} funktionen={F} />
    </div>
  </main>
);
