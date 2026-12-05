// ============================================================
//  NETZ · SCÈNE DU BANC NAVIGATEUR « Schritt steuern » (schritt-steuerung-1204-browser.test.js ; M10-A9, 04.12, lot t8).
//  La VRAIE Steuerung ouverte sur un verlauf AU VOLUME RÉEL (lu à /__schritt/verlauf.json, servi par le banc : 48 Abläufe, 4 semaines,
//  ids et nombres seulement), sous la VRAIE feuille de l'app ; clés zwilling:steuerung_1201 + zwilling:schritt_steuerung_1204 « an »
//  (?schritt=aus : absente), SOUS LA CARTE DES CLÉS DE PROD (porte visuelle 04.12 : ui:entete_alle_1123, ui:entete_modell_1123,
//  ln:struktur_1203, ui:zentrale_kopf = an) ; dépôts simulés (aucun réseau). ?dark=1 : html[data-theme=dark].
//  Noms d'Abläufe et de pas INVENTÉS (réalistes, aucun nom de personne), une version passée pour montrer la liste.
//  window.__lang : tâches longues (PerformanceObserver « longtask ») ; window.__rufe : appels RPC [nom, instant] ; window.__klicks :
//  instants des clics sur « Simulieren » de la carte.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import NetzSteuerung from "../../components/NetzSteuerung.jsx";
import { _bancSchrittClientSetzen } from "../../schrittSteuerung.js";

const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
schalterLeserSetzen(() => ({ "ui:entete_alle_1123": "an", "ui:entete_modell_1123": "an", "ln:struktur_1203": "an", "ui:zentrale_kopf": "an",
  "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "zwilling:steuerung_1201": "an",
  ...(q.get("schritt") === "aus" ? {} : { "zwilling:schritt_steuerung_1204": "an" }) }));
window.__lang = [];
try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lang.push({ start: e.startTime, dauer: e.duration }); }).observe({ type: "longtask", buffered: true }); } catch { /* */ }
window.__rufe = [];
window.__klicks = [];
document.addEventListener("click", (e) => { if (e.target && e.target.closest && e.target.closest("[data-schritt-geste='simulieren']")) window.__klicks.push(performance.now()); }, true);
const ANTWORT = {
  netz_schritt_steuerung_lesen: { liste: [{ version: 1, feld: "einstufung", art: "uebernehmen", element: "Nachtrag prüfen · Schritt 2", grund: "Kundenfreigabe nötig",
    geaendert_am: "2026-12-02T09:14:00Z", von_ich: true, gilt: true }], ablaeufe: [], klassen: [] },
  netz_schritt_steuerung_pruefen: { erlaubt: true, abgelehnt: false, stand: 1, jetzt: {}, dann: {} },
  netz_schritt_steuerung_anwenden: { version: 1, feld: "ordnung" },
};
_bancSchrittClientSetzen({ rpc: async (name) => { window.__rufe.push([name, performance.now()]); return { data: ANTWORT[name] ?? null, error: null }; } });
const repo = {
  verlauf: async () => null, versionen: async () => ({ version: 2, liste: [] }),
  simulationMelden: async () => { window.__rufe.push(["netz_steuerung_simulation_melden", performance.now()]); return { simulation_id: "sim-1", version: 2 }; },
  anwenden: async () => ({ version: 3 }), zurueck: async () => ({ version: 3 }),
};
const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);
const verlauf = await (await fetch("/__schritt/verlauf.json")).json();
const ABLAUF_NAMEN = ["Neue Baustelle anlegen", "Nachtrag prüfen", "Fahrzeug übergeben", "Unterkunft buchen", "Nachweis anfordern", "Schulung ankündigen",
  "Tankbeleg nachreichen", "Führerschein prüfen", "Einsatz abrechnen", "Leistungsnachweis anfordern", "Neueinstellung vorbereiten", "Fahrzeug zurücknehmen"];
const SCHRITT_NAMEN = ["Anfrage erfassen", "Unterlagen prüfen", "Freigabe einholen", "Termin bestätigen", "Dokument ablegen", "Rückmeldung senden", "Abschluss prüfen"];
const FUNKTION_NAMEN = ["Disposition", "Bauleitung", "Buchhaltung", "Fuhrpark", "Personal", "Einkauf", "Arbeitsschutz", "Kundenservice"];
const nummer = (i, n) => (i < n ? "" : ` ${Math.floor(i / n) + 1}`);
const modelle = verlauf.ablaeufe.map((a, i) => ({ id: a.id, name: `${ABLAUF_NAMEN[i % ABLAUF_NAMEN.length]}${nummer(i, ABLAUF_NAMEN.length)}`,
  schritte: a.schritte.map((x, j) => ({ nr: x.nr, funktion_id: x.funktion_id, titel: SCHRITT_NAMEN[j % SCHRITT_NAMEN.length] })) }));
const funktionen = verlauf.funktionen.map((f, i) => ({ id: f.id, name: `${FUNKTION_NAMEN[i % FUNKTION_NAMEN.length]}${nummer(i, FUNKTION_NAMEN.length)}` }));
window.__ablauf = (() => {   // l'Ablauf le plus chargé (le plus d'étapes réelles dans la fenêtre), avec au moins 2 pas
  const n = new Map();
  for (const v of verlauf.vorgaenge || []) n.set(v.ablauf_id, (n.get(v.ablauf_id) || 0) + 1);
  return modelle.filter((m) => m.schritte.length >= 2).sort((a, b) => (n.get(b.id) || 0) - (n.get(a.id) || 0))[0].id;
})();
createRoot(document.getElementById("root")).render(
  <main className="content">
    <div className="tb-modul" data-design="ja">
      <NetzSteuerung modelle={modelle} funktionen={funktionen} repo={repo} start={verlauf} startVersionen={{ version: 2, liste: [] }} startOffen schutzListe={false} />
    </div>
  </main>
);
