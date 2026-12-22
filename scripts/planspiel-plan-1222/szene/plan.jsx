/* eslint-disable react-refresh/only-export-components -- scène de banc, jamais dans l’app */
// PLANSPIEL 1222 · scène de capture (clé planspiel:plan_konzept_1222) : l'app « Planspiel » montée avec la carte read_from de prod
// relevée + ?an=… ; état commun INVENTÉ (stunde/_probe.js) sauf ?stand=leer. Aucune requête réseau, rien écrit, paie servie par son nom seulement.
import { createRoot } from "react-dom/client";
import { css } from "/src/styles.js";
import { setDemo } from "/src/lib/storage.js";
import { schalterLeserSetzen } from "/src/lib/schalterKarte.js";
import { _readFromFuerBank } from "/src/data/backendFlag.js";
import { appTorSetzen } from "/src/modules/v2/kern/appTor.js";
import { mitPlanspiel } from "/src/modules/planspiel1215/host/PlanspielTor.jsx";
import IST from "../../planspiel-carte-1221/szene/ist-prod-1219-0050.json";
import { INNEN_SCHALTER } from "/src/modules/planspiel1215/host/innen.js";
import ALLE from "../../planspiel-carte-1221/szene/alle-planspiel-cles.json";

import { appStandMelden } from "/src/modules/v2/anschluss/appStand.js";
import { echtStand } from "/src/modules/v2/anschluss/__tests__/_echtWelt.js";
const q = new URLSearchParams(location.search);
appStandMelden(echtStand(), { an: () => true });
setDemo(true);
const karte = { ...IST.cles };
if (q.get("alle") === "1") { for (const k of ALLE) karte[k] = "an"; for (const k of Object.values(INNEN_SCHALTER)) karte[k] = "an"; }
for (const k of (q.get("an") || "").split(",").map((x) => x.trim()).filter(Boolean)) karte[k] = "an";
for (const k of (q.get("aus") || "").split(",").map((x) => x.trim()).filter(Boolean)) delete karte[k];
delete karte["planspiel:innen_projekte_1218"];   // Projekte : refusé (décision du Chef), jamais simulé AN
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
import { probeStand } from "/src/modules/planspiel1215/host/plan1222/stunde/_probe.js";
const PROFIL = q.get("p") || "chefin", LEITUNG = PROFIL === "chefin" || PROFIL === "master";
window.PL_APP = { profil: PROFIL, leitung: LEITUNG, ...(q.get("stand") === "leer" ? {} : { planStand: { ...probeStand(), zwilling: { selbst: 4, vorschlaege: 7, text: "Aktionen in den letzten 7 Tagen" } } }) };
// ?teile=1 : un morceau d'essai dans chaque place (fiche, bas de page, Schicht)
if (q.get("teile") === "1") window.PL_APP.planTeile = [{ id: "probe", modell: () => ({ linien: [{ von: "prof.lnb", nach: "g5", text: "Probe" }] }), plaetze: {
  fiche: ({ k }) => <p data-probe="fiche">Punkt {k.wahl}</p>, unter_kette: ({ k }) => <button type="button" data-probe="schicht" onClick={() => k.zoomen("schicht", "s03")}>Schicht · {k.stand && k.stand.kw}</button>,
  schicht: ({ k }) => <p data-probe="offen">{k.zoom.id}</p>, unten: () => <p>Tagebuch</p> } }];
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
