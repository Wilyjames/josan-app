// ============================================================
//  C2-PS-WENN-EINS · 22.12.2026 — SCÈNE DE CAPTURE (planspiel:wenn_eins_1222) : même montage que
//  scripts/planspiel-versuche-wenn-1222/szene/ausfall.jsx, avec la semaine INVENTÉE du banc (_wennEinsWelt.js, KW 51/2026).
//  Aucune requête réseau, rien écrit. Paie : servie par son nom seulement (scripts/paie-attrappe).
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

import { appStandMelden, appStandTeilMelden } from "/src/modules/v2/anschluss/appStand.js";
import { weltStand } from "/src/modules/planspiel1215/host/__tests__/_wennEinsWelt.js";
import { setVerlaufAkteur } from "/src/lib/verlauf.js";
import { akteurLeserSetzen } from "/src/lib/akteurKarte.js";
import { setRechteZeilen, rechteAbonnieren, rechteGeladen } from "/src/lib/rechteSpeicher.js";
import { standardZeilen } from "/src/modules/v2/anschluss/__tests__/_rechte.js";
const q = new URLSearchParams(location.search);
const WELT = weltStand();
const ZEILEN = () => [...standardZeilen(), ...["koordination", "plan", "fuhrpark", "unterkunft"].map((b) => ({ rolle: "geschaeftsfuehrung", permission: `schreiben.${b}` }))];   // P3 : le droit d'écrire (mode démo : aucune base)
// les droits standard ; le serveur coupé de la scène efface la table : elle est reposée tant que la scène vit
{ const p = q.get("p") || "chefin"; setVerlaufAkteur({ name: "Person A", drole: p }); akteurLeserSetzen(() => ({ name: "", rolle: p, drole: p })); setRechteZeilen(ZEILEN());
  let setzt = false; rechteAbonnieren(() => { if (setzt || rechteGeladen()) return; setzt = true; setTimeout(() => { setRechteZeilen(ZEILEN()); setzt = false; }, 0); }); }
appStandMelden(WELT, { an: () => true }); appStandTeilMelden({ fuhrpark: WELT.fuhrpark, unterkuenfte: WELT.unterkuenfte }, { an: () => true });
setDemo(true);
await sSet("state:fahrgemeinschaft", { fahrten: [{ id: "fg1", datum: "2026-12-17", baustelle: "West", fahrerId: "p03", fahrerName: "Detlef SI-3", plaetze: 4, mitfahrer: [{ maId: "p13", name: "Carla SA-3" }] }] });   // P6 : une Fahrt inventée
await sSet("state:ln", { "KW51-2026|3|3": { st: "angefordert" } });   // P6 : un LN inventé
const karte = { ...IST.cles };
if (q.get("alle") === "1") { for (const k of ALLE) karte[k] = "an"; for (const k of Object.values(INNEN_SCHALTER)) karte[k] = "an"; }
for (const k of (q.get("an") || "").split(",").map((x) => x.trim()).filter(Boolean)) karte[k] = "an";
for (const k of (q.get("aus") || "").split(",").map((x) => x.trim()).filter(Boolean)) delete karte[k];
delete karte["planspiel:innen_projekte_1218"];   // Projekte : refusé (décision du Chef), jamais simulé AN
karte["plan.sperre_serveur"] = "ein";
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
