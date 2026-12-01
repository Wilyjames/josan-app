// ============================================================
//  NETZ · SCÈNE DU BANC NAVIGATEUR « Drucken » du Simulationsbericht (netz-simulationsbericht-2-browser.test.js ; M9, 01.12).
//  Le VRAI composant SimulationsBericht, la VRAIE feuille de l'app, un rapport INVENTÉ de 8 rôles × 28 jours, aucun réseau.
//  Autour : un titre et un bloc « anderes » qui ne doivent PAS s'imprimer.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { SimulationsBericht } from "../../components/NetzSteuerung.jsx";
import { berichtAnsichten } from "../../netzSteuerung.js";

const ROLLEN = [["traeger", "f1"], ["vertretung", "f1"], ["traeger", "f2"], ["vertretung", "f2"], ["traeger", "f3"], ["vertretung", "f3"], ["leitung", null], ["gf", null]];
const empfaenger = ROLLEN.map(([art, funktion], i) => ({ rolle: `${art}:${funktion || "-"}`, art, funktion, alt: 100 + i, neu: 120 + i, diff: 20 }));
const tag = (i) => new Date(Date.UTC(2026, 10, 2 + i)).toISOString().slice(0, 10);
const glockenProTag = Array.from({ length: 28 }, (_, i) => {
  const alt = {}, neu = {};
  for (const e of empfaenger) { alt[e.rolle] = 10 + (i % 3); neu[e.rolle] = 12 + (i % 4); }
  return { tag: tag(i), werktag: i % 7 < 5, alt, neu, summe: { alt: 88, neu: 104 } };
});
const bericht = (modus) => ({ von: tag(0), bis: tag(27), empfaenger, glockenProTag, gesamt: { alt: 2900, neu: 3400, diff: 500 },
  neu: { modus }, alt: { modus } });
const funktionen = [{ id: "f1", name: "Einsatzleitung Nord" }, { id: "f2", name: "Verwaltung Lohn" }, { id: "f3", name: "Disposition Süd" }];
const echt = { keine: { ...bericht("echt"), offen_vorschlaege: { alt: 4, neu: 0 } }, alle: bericht("echt") };
const ansichten = berichtAnsichten({ bericht: bericht("test") }, echt, funktionen);

const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);

createRoot(document.getElementById("root")).render(
  <main className="content">
    <h1 id="anderes-titel">Anderer Inhalt der Seite</h1>
    <div id="anderes" style={{ height: 600 }}>Dieser Block darf nicht gedruckt werden.</div>
    <div className="tb-modul" style={{ width: 420 }}>
      <SimulationsBericht ansichten={ansichten} />
    </div>
  </main>
);
