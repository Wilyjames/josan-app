// ============================================================
//  ZWILLING · SCÈNE DU BANC NAVIGATEUR T12 (zwilling-kette-fusion-1204-browser.test.js ; M10, 04.12).
//  Clé zwilling:kette_fusion_1204 « an ». La VRAIE carte « Ablauf und Kette: eine Zeile » sous la vraie feuille de style.
//  Aucun réseau : le magasin des chaînes est passé en propriété (compté dans window.__lesungen). DONNÉES INVENTÉES
//  (ids d'Abläufe et codes de chaîne du catalogue ; aucun nom de personne).
//  ?fall=laeuft        deux dossiers appariés (chaîne qui a exécuté ; deux cloches), un dossier sans chaîne
//  ?fall=nichtgelesen  le magasin des chaînes ne répond pas → « nicht gelesen »
//  ?dark=1             html[data-theme=dark]
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import KetteFusionKarte from "../../components/KetteFusionKarte.jsx";
import G from "../../../../lib/zwilling/katalogModelle.gen.json";
import E1 from "../fixtures/e1-ablaufvorlagen-staging.json";
import { KARTE_NETZ } from "../_netz-cockpit-daten.js";

const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const fall = q.get("fall") || "laeuft";
schalterLeserSetzen(() => ({ ...KARTE_NETZ, "netz:cockpit_1202": "an", "zwilling:kette_fusion_1204": "an" }));

// M40-V16 (04.12, décision M10 95) : les noms des Abläufe tels que le Cockpit les passe (tagesbericht_ablaeufe.name), pris dans la
// lecture seule staging du 28.11 (fixture E1, aucun nom de personne) — plus de nom translittéré depuis l'id (« Fuehrerschein Kontrolle »).
// Les trois noms de la scène d'origine (données inventées, attendus par le banc) restent ; les 45 autres viennent de E1.
const NAMEN = { neue_baustelle: "Neue Baustelle: vom Auftrag bis zum Start", abwesenheit_ersatz: "Abwesenheit und Ersatz", neueinstellung: "Neueinstellung eines Mitarbeiters" };
const E1_NAMEN = Object.fromEntries(E1.modelle.map((m) => [m.id, m.name]));
const MODELLE = G.modelle.map((m) => ({ id: m.id, name: NAMEN[m.id] || E1_NAMEN[m.id] || m.id }));
const dossier = (modell, anlass, staende) => ({ kette: { id: `funktion_folge:${modell}:${anlass}`, abgebrochen: false }, lage: staende.map((stand, i) => ({ nr: i + 1, stand })) });
const LAUFEND = [
  dossier("neue_baustelle", "a_2026_17", ["offen", "spaeter", "spaeter", "spaeter", "spaeter", "spaeter"]),
  dossier("abwesenheit_ersatz", "s_4711", ["erledigt", "offen", "wartet", "spaeter"]),
  dossier("neueinstellung", "m_0815", ["offen", "spaeter", "spaeter", "spaeter", "spaeter"]),
];
const KETTEN = [
  { id: "neuer_auftrag:A-2026-17", kette: "neuer_auftrag", abgebrochen: null, schritte: [{ code: "machbarkeit_entscheiden", stand: "erledigt" }, { code: "unterkunft_pruefen", stand: "offen" }] },
  { id: "abwesenheit:S-4711", kette: "abwesenheit", abgebrochen: null, schritte: [{ code: "dokumente_pruefen", stand: "zu_genehmigen" }, { code: "kundeninformation", stand: "offen" }] },
];
window.__lesungen = 0;
const kettenLesen = async () => { window.__lesungen += 1; if (fall === "nichtgelesen") throw new Error("nicht erreichbar"); return KETTEN; };
const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);

createRoot(document.getElementById("root")).render(
  <main className="content"><div className="tb-modul" data-anker="tagesbericht.team"><KetteFusionKarte modelle={MODELLE} laufend={LAUFEND} kettenLesen={kettenLesen} /></div></main>
);
