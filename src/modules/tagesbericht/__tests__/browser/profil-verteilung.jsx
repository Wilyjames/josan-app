// ============================================================
//  M3-P3 (07.12) — SCÈNE DU BANC NAVIGATEUR « Profil-Verteilung (v2) » (profil-verteilung-1207-browser.test.js).
//  La VRAIE carte (ProfilVerteilungKarte) sous la VRAIE feuille, avec la proposition versionnée (profilVerteilungV2.json :
//  53 Abläufe, 243 éléments, 9 « nicht anwendbar »). Client Supabase simulé (aucun réseau) qui garde l'état ; appels comptés
//  (window.__rufe). ?dark=1 → html[data-theme=dark]. DONNÉES INVENTÉES, aucune personne, aucune donnée de paie.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { _bancProfilVerteilungClientSetzen } from "../../profilVerteilung.js";
import ProfilVerteilungKarte from "../../components/ProfilVerteilungKarte.jsx";
import V from "../../profilVerteilungV2.json";
import { readFromKarte, schalterLeserSetzen } from "../../../../lib/schalterKarte.js";

const KARTE = Object.freeze({ ...readFromKarte(), "ui:entete_alle_1123": "an", "ui:entete_modell_1123": "an", "ui:zentrale_kopf": "an",
  "tagesbericht:netz": "an", "netz:cockpit_1202": "an", "netz:profil_empfang_1206": "an", "netz:profil_teile_1206": "an", "netz:profil_verteilung_1207": "an" });
schalterLeserSetzen(() => KARTE);
const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";

const zustand = { version: 0, versionen: [], stand: "0123456789abcdef0123456789abcdef", angewendet: false };
const lesen = () => {
  const zu = zustand.angewendet ? "schon" : "anwendbar";
  const elemente = V.ablaeufe.flatMap((a) => [...a.schritte.map((s) => ({ id: `schritt:${a.id}#${s.nr}`, art: "schritt", ablauf_id: a.id, ablauf_name: a.name,
    nr: s.nr, titel: s.titel, vorher: zustand.angewendet ? (s.teile ? { teile: s.teile } : { profil: s.profil }) : {}, nachher: s.teile ? { teile: s.teile } : { profil: s.profil },
    zustand: zu, grund: null })),
  ...(a.neu || []).map((n) => ({ id: `neu:${a.id}#${n.nach_nr + 1}`, art: "neu", ablauf_id: a.id, ablauf_name: a.name, nr: n.nach_nr + 1, titel: n.titel,
    vorher: null, nachher: { profil: n.profil }, zustand: zu, grund: null }))]);
  return { an: true, stand: zustand.stand, elemente, nicht_anwendbar: V.nicht_anwendbar, hinweise: V.hinweise, versionen: zustand.versionen.slice().reverse(),
    zaehler: { ablaeufe: 53, profil: 214, teile: 29, neu: 1, anwendbar: zustand.angewendet ? 0 : 243, schon: zustand.angewendet ? 243 : 0, gesperrt: 0, nicht_anwendbar: 9 } };
};
window.__rufe = [];
_bancProfilVerteilungClientSetzen({ rpc: async (n, a) => {
  window.__rufe.push(n);
  if (n === "netz_profil_verteilung_lesen") return { data: lesen(), error: null };
  if (n === "netz_profil_verteilung_uebernehmen") {
    if (a.p_stand !== zustand.stand) return { data: null, error: { code: "PT409", message: "Inzwischen geändert" } };
    if (zustand.angewendet) return { data: { version: zustand.version, angewendet: 0, unveraendert: true }, error: null };
    zustand.version += 1; zustand.angewendet = true; zustand.stand = zustand.stand.split("").reverse().join("");
    zustand.versionen.forEach((v) => { v.zuruecknehmbar = false; });
    zustand.versionen.push({ version: zustand.version, art: "anwenden", anzahl: 243, ablaeufe: 53, geaendert_am: "2026-12-07T10:00:00Z", von_ich: true, gilt: true, zurueck_auf: null, zuruecknehmbar: true });
    return { data: { version: zustand.version, angewendet: 243, ablaeufe: 53 }, error: null };
  }
  if (n === "netz_profil_verteilung_zurueck") {
    zustand.version += 1; zustand.angewendet = false; zustand.stand = zustand.stand.split("").reverse().join("");
    zustand.versionen.forEach((v) => { v.gilt = false; v.zuruecknehmbar = false; });
    zustand.versionen.push({ version: zustand.version, art: "zurueck", anzahl: 243, ablaeufe: 53, geaendert_am: "2026-12-07T11:00:00Z", von_ich: true, gilt: false, zurueck_auf: a.p_version, zuruecknehmbar: false });
    return { data: { version: zustand.version, zurueck_auf: a.p_version, zurueckgenommen: 243 }, error: null };
  }
  return { data: null, error: { code: "42883", message: "unbekannt" } };
} });
const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);
createRoot(document.getElementById("root")).render(
  <main className="content app-bg">
    <div className="tb-modul" data-anker="tagesbericht.team">
      <ProfilVerteilungKarte />
    </div>
  </main>
);
