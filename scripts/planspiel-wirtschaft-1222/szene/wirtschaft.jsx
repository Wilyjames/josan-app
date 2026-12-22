/* eslint-disable react-refresh/only-export-components */
// ============================================================
//  M.7 · 22.12.2026 — SCÈNE DE CAPTURE (planspiel:wirtschaft_1222) : la scène scripts/planspiel-versuche-wenn-1222/szene/ausfall.jsx, plus les
//  cartes de la Wirtschaft INVENTÉES (host/__tests__/_wirtschaftSzene1222.js), passées au vrai modèle et déposées dans la lecture gardée en
//  mémoire (wirtschaftGemerkt) : la lecture elle-même est prouvée par le banc, pas par cette capture. Aucune requête réseau, rien écrit.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "/src/styles.js";
import { setDemo, sSet } from "/src/lib/storage.js";
import { schalterLeserSetzen } from "/src/lib/schalterKarte.js";
import { _readFromFuerBank } from "/src/data/backendFlag.js";
import { appTorSetzen } from "/src/modules/v2/kern/appTor.js";
import { mitPlanspiel } from "/src/modules/planspiel1215/host/PlanspielTor.jsx";
import IST from "../../planspiel-carte-1221/szene/ist-prod-1219-0050.json";
import { INNEN_SCHALTER } from "/src/modules/planspiel1215/host/innen.js";
import ALLE from "../../planspiel-carte-1221/szene/alle-planspiel-cles.json";

import { appStandMelden } from "/src/modules/v2/anschluss/appStand.js";
import { echtStand } from "/src/modules/v2/anschluss/__tests__/_echtWelt.js";
import { wirtschaftGemerkt } from "/src/modules/planspiel1215/host/wirtschaftLesen1222.js";
import { bildProbe, zeile } from "/src/modules/planspiel1215/host/__tests__/_wirtschaftSzene1222.js";
import { lesenBaustellen } from "/src/modules/planspiel1215/lesen/baustellen.js";
const q = new URLSearchParams(location.search);
const heute = q.get("heute"), BAU = echtStand().weeks.flatMap((w) => w.blocks.flatMap((b) => b.titles)).find(Boolean);   // une Baustelle de la semaine inventée : sa maison est dans la ville
{ const basis = { jahre: [{ jahr: "2026", zeilen: [zeile("Probebaustelle Nord", 61250.4, 48000.1, { kraftstoff: 5200.4, material: 3100, unterkunft: 4100 }), zeile("Probebaustelle Süd", 9000, 14500, { material: 700 }), zeile("Probebaustelle Ost", 3000, 2500), zeile("Probebaustelle West", 1200, 0), zeile(BAU, 2100, 3300, { kraftstoff: 240 })] }] };
  wirtschaftGemerkt({ heute, lesen: async () => ({ regeln: null, bild: bildProbe({ heute, ...basis }) }) }); }
appStandMelden(echtStand(), { an: () => true });
// la semaine du Leitstand n'est pas lue en démo : la maison de la Baustelle est posée par la capture (window.SZENE_BAUSTELLEN → PL_APP.baustellen)
window.SZENE_BAUSTELLEN = lesenBaustellen({ baustellen: { standard: "2026-12-14", gelesenAm: `${heute}T08:00:00Z`, projekteGelesen: true, projektBaustellen: [], namenBuch: ["Probebaustelle Nord"],
  wochen: [{ montag: "2026-12-14", kw: "KW 51", einsaetze: ["2026-12-14", "2026-12-15"].map((iso) => ({ iso, baustelle: "Probebaustelle Nord", projekt: null, geplant: true, bestaetigt: false, stunden: 8 })) }] } });
setDemo(true); await sSet("app:stammdaten", { mitarbeiter: [], baustellenAdr: { "Probebaustelle Nord": "Musterweg 1, 12345 Musterstadt" } });   // mode démo : en mémoire seulement
const karte = { ...IST.cles };
if (q.get("alle") === "1") { for (const k of ALLE) karte[k] = "an"; for (const k of Object.values(INNEN_SCHALTER)) karte[k] = "an"; }
for (const k of (q.get("an") || "").split(",").map((x) => x.trim()).filter(Boolean)) karte[k] = "an";
for (const k of (q.get("aus") || "").split(",").map((x) => x.trim()).filter(Boolean)) delete karte[k];
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const PROFIL = q.get("p") || "chefin", LEITUNG = PROFIL === "chefin" || PROFIL === "master";
appTorSetzen({ meineProfile: () => [PROFIL], hatRecht: (name) => name === "sonder.vollzugriff" && LEITUNG });
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
const Gestern = () => <section className="tb-modul tb-mz" data-anker="mein-zwilling"><h2>Mein digitaler Zwilling</h2><p className="tb-hinweis">Was heute über deine Funktionen bei dir liegt.</p></section>;
const laden = async () => ({
  karte,
  soll: { soll: [{ ziel: "gesamt", wert: 0.88, einheit: "anteil" }], darf_regeln: LEITUNG },
  regler: { fristen: [], matrix: [{ profil: "einsatzleiter", vertretung: "teamleiter", abwesend: false }, { profil: "lnb", vertretung: "projektmanager", abwesend: false }], darf_regeln: LEITUNG },
  selbst: { global: 2, bereiche: [], darf: PROFIL === "chefin" },
  meinZwilling: { schritte: [] },
});
const Tor = mitPlanspiel(Gestern, { akteur: () => ({ name: "Person A", drole: PROFIL }), laden });
createRoot(document.getElementById("root")).render(<div className="app-bg"><main className="content" data-szene="bereit"><Tor /></main></div>);
