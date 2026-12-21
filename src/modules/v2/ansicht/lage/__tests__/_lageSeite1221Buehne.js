// ============================================================
//  K-LAGE-CSS (21.12, compte 3) — la SCÈNE du banc Chromium de css:v2_lage_seite_1221 : la vraie Lage V2
//  (LageVollAnsicht, V2LageVoll.jsx) avec des DONNÉES INVENTÉES, comme la prod ffc286162c la montre au Chef :
//  toutes les clés V2 de l'écran AN (carte en Proxy : concept:v2_* / fix:v2_* / css:v2_* / fix:lage_* / fix:quellen_*),
//  30 Einsätze inventés (bereit / fragil / blockiert), 11 sources lues par Einsatz, et le doublon « Fahrzeuge » /
//  « fahrzeuge » tel que les moteurs le rendent (ressourcen/fahrzeug.js ajoute sa clé interne en minuscules).
//  window.__zeigen({ seite, doppelt, n }) : seite = la clé de ce lot AN/AUS ; doppelt = fix:v2_lage_quellen_doppelt_1221.
//  Aucun nom de personne, aucun montant, aucun motif d'absence : Baustellen « (erfunden) », Teams A à D.
// ============================================================
export const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { LageVollAnsicht } from "src/modules/v2/ansicht/lage/V2LageVoll.jsx";
import { berlinMinuten } from "src/modules/v2/kern/zeit.js";
const V2 = /^(concept:v2_|fix:v2_|css:v2_|fix:lage_|fix:quellen_)/;
const EIGEN = ["css:v2_lage_seite_1221", "fix:v2_lage_quellen_doppelt_1221"];
let schalter = { "css:v2_lage_seite_1221": false, "fix:v2_lage_quellen_doppelt_1221": false };
const KARTE = new Proxy({}, { get: (_, k) => (typeof k !== "string" ? undefined : EIGEN.includes(k) ? (schalter[k] ? "an" : undefined) : V2.test(k) ? "an" : undefined) });
schalterLeserSetzen(() => KARTE);
const ORTE = ["Bergfeld Nord (erfunden)", "Hafenkante Süd (erfunden)", "Ostring Mitte (erfunden)", "Talbrücke West (erfunden)"];
const TAGE = ["2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24", "2026-12-28"];
const WT = { "2026-12-21": "Mo 21.12.", "2026-12-22": "Di 22.12.", "2026-12-23": "Mi 23.12.", "2026-12-24": "Do 24.12.", "2026-12-28": "Mo 28.12." };
const ZUSTAND = ["nicht_moeglich", "zu_bestaetigen", "bereit"];
const QUELLEN = ["Wochenplan", "Stammdaten", "Verfügbarkeit", "Mitarbeiter-Dokumente", "Schulungen", "Fahrzeuge", "Fahrzeug-Zuordnungen", "Führerscheine", "Unterkünfte", "Material", "Vertretungsplan"];
const JETZT = berlinMinuten("2026-12-21", "14:09");
function verdikte(n) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const iso = TAGE[i % TAGE.length], start = ["06:00", "14:00", "22:00"][i % 3];
    const von = berlinMinuten(iso, start), bis = von + 8 * 60;
    const zustand = ZUSTAND[i % 7 === 0 ? 0 : i % 3 === 1 ? 1 : 2];
    const quellen = Object.fromEntries(QUELLEN.map((q) => [q, "gelesen"]));
    if (i % 5 === 3) quellen["Führerscheine"] = "nicht gelesen";
    quellen.fahrzeuge = "gelesen";   // la clé interne du moteur véhicules, comme en prod
    out.push({ id: "v-erf-" + i, kurz: "E-" + (100 + i), zustand, baustelle: ORTE[i % ORTE.length], tag: WT[iso] + " " + start + "–" + (start === "22:00" ? "06:00" : start === "06:00" ? "14:00" : "22:00"),
      team: "Team " + "ABCD"[i % 4], segment: { von, bis }, fehlend: zustand === "nicht_moeglich" ? ["1 × SiPo"] : [],
      gruende: zustand === "bereit" ? [] : [zustand === "nicht_moeglich" ? "Posten SiPo nicht besetzbar (erfunden)" : "Bestätigung fehlt (erfunden)"],
      regel: "Beginn zuerst", zustaendig: "Einsatzleitung · Vertretung Disposition", quellen, kopie: true });
  }
  return out;
}
const KETTE = { glieder: [{ nr: 1, gemessen: true, wirksam: 280.5 }, { nr: 2, gemessen: true, wirksam: 240 }, { nr: 3, gemessen: false }, { nr: 4, gemessen: false }, { nr: 5, gemessen: false }, { nr: 6, gemessen: false }, { nr: 7, gemessen: false }] };
const EINS = TAGE.flatMap((iso, i) => [0, 1].map((j) => ({ sid: "s" + i + j, iso, stunden: 8, baustelle: ORTE[(i + j) % 4], geplant: true, stufen: { 3: j === 1 } })));
const STAND = Object.fromEntries(QUELLEN.map((q) => [q, "gelesen"]));
window.__zeigen = ({ seite = false, doppelt = false, n = 30 } = {}) => {
  schalter = { "css:v2_lage_seite_1221": !!seite, "fix:v2_lage_quellen_doppelt_1221": !!doppelt };
  const w = document.getElementById("wurzel"); if (window.__root) window.__root.unmount(); window.__root = createRoot(w);
  window.__root.render(h(LageVollAnsicht, { quelle: { verdikte: verdikte(n), kopie: false, jetzt: JETZT, bis: null, stand: "2026-12-21", kopf: null, quellen: STAND },
    kette: KETTE, einsaetze: EINS, heute: "2026-12-21", onGehZu: () => {}, dossierAn: true, startModus: "prognose" }));
};
`;
