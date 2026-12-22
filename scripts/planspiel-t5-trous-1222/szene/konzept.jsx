// ============================================================
//  C2-PS-KONZEPT-T5 · 22.12.2026 — mission 3 : SCÈNE DE RELEVÉ (chaque chapitre du concept : un Ablauf jouable de bout en bout).
//  ?stufe=N : la Selbstständigkeit lue (globale), 1–4. Reste : la scène T5, copie de la scène Pilot (L11) : La scène de la carte (scripts/planspiel-carte-1221/szene/carte.jsx),
//  mêmes données : carte read_from de prod relevée + ?alle=1 (clés du Planspiel simulées AN) + ?an=… (clés en plus).
//  En plus : la porte de l'app (v2/kern/appTor.js) reçoit le profil de la scène et le droit standard « sonder.vollzugriff »
//  (Geschäftsführung + Administrator), comme lib/fixProfileSicht1216.js et lib/rechte.js le déposent dans l'app.
//  DONNÉES INVENTÉES. Aucune requête réseau, rien écrit. Paie : servie par son nom seulement (scripts/paie-attrappe).
// ============================================================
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

const q = new URLSearchParams(location.search);
setDemo(true);
const karte = { ...IST.cles };
if (q.get("alle") === "1") { for (const k of ALLE) karte[k] = "an"; for (const k of Object.values(INNEN_SCHALTER)) karte[k] = "an"; }
for (const k of (q.get("an") || "").split(",").map((x) => x.trim()).filter(Boolean)) karte[k] = "an";
for (const k of (q.get("aus") || "").split(",").map((x) => x.trim()).filter(Boolean)) delete karte[k];
delete karte["planspiel:innen_projekte_1218"];   // Projekte : refusé (décision du Chef), jamais simulé AN
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const PROFIL = q.get("p") || "chefin", LEITUNG = PROFIL === "chefin" || PROFIL === "master";
appTorSetzen({ meineProfile: () => [PROFIL], hatRecht: (name) => name === "sonder.vollzugriff" && LEITUNG });
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
const Gestern = () => <section className="tb-modul tb-mz" data-anker="mein-zwilling"><h2>Mein digitaler Zwilling</h2><p className="tb-hinweis">Was heute über deine Funktionen bei dir liegt.</p></section>;
const laden = async () => ({
  karte,
  soll: { soll: [{ ziel: "gesamt", wert: 0.88, einheit: "anteil" }], darf_regeln: LEITUNG },
  regler: { fristen: [], matrix: [{ profil: "lnb", vertretung: "projektmanager", abwesend: false }, { profil: "disponent", vertretung: "einsatzleiter", abwesend: false }], darf_regeln: LEITUNG },
  selbst: { global: Number(q.get("stufe") || 2), bereiche: [], darf: PROFIL === "chefin" },
  meinZwilling: { schritte: [] },
});
const Tor = mitPlanspiel(Gestern, { akteur: () => ({ name: "Person A", drole: PROFIL }), laden });
createRoot(document.getElementById("root")).render(<div className="app-bg"><main className="content" data-szene="bereit"><Tor /></main></div>);
