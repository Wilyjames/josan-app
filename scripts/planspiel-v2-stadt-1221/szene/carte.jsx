// ============================================================
//  K-PS-STADT (L15) · 21.12.2026 — reprise de la scène de la carte (scripts/planspiel-carte-1221/szene/carte.jsx), plus :
//  ?stand=banc : la semaine INVENTÉE du banc (anschluss/__tests__/_echtWelt.js) déposée comme le ferait le relais du Wochenplan ;
//  l'akteur du profil posé aussi pour la garde du bureau (zwillingBuero). Sans ?stand : rien de déposé (« nicht gelesen »).
//  DÉFAUT DE LA CARTE (remarque 4) corrigé ICI : l'app charge components/FaulerBildschirm.jsx dès l'entrée, qui dépose `faul`
//  dans la porte V2 (kern/appTor.js) ; la scène de la carte ne le chargeait pas → tout écran V2 « à la demande »
//  (stadtHost, nachweisHost…) rendait null dans l'hôte. La scène le charge maintenant, comme l'app.
//  ---- en-tête d'origine ----
//  K-PLANSPIEL-CARTE · 21.12.2026 — SCÈNE DE CAPTURE (scripts/planspiel-carte-1221/carte-390.mjs). Copie de la scène de
//  l'audit visuel (scripts/planspiel-1219/szene/visuel.jsx) : carte read_from de prod relevée (ist-prod-1219-0050.json)
//  + ?alle=1 : TOUTES les clés lues par le Planspiel simulées AN (sauf planspiel:innen_projekte_1218 : Projekte refusé),
//  + ?an=clé1,clé2 : ces clés AN en plus. DONNÉES INVENTÉES (l'Übungswelt de la ville). Aucune requête réseau, rien écrit.
//  Aucune donnée de paie : la paie est servie par son nom seulement (scripts/paie-attrappe), jamais lue.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "/src/styles.js";
import { setDemo } from "/src/lib/storage.js";
import { schalterLeserSetzen } from "/src/lib/schalterKarte.js";
import { _readFromFuerBank } from "/src/data/backendFlag.js";
import { mitPlanspiel } from "/src/modules/planspiel1215/host/PlanspielTor.jsx";
import IST from "./ist-prod-1219-0050.json";
import { INNEN_SCHALTER } from "/src/modules/planspiel1215/host/innen.js";
import ALLE from "./alle-planspiel-cles.json";
import "/src/components/FaulerBildschirm.jsx";   // comme l'app (entrée) : dépose `faul` dans kern/appTor.js
import { setVerlaufAkteur } from "/src/lib/verlauf.js";   // comme l'app à la connexion (lib/verlauf.js dépose aussi le lecteur d'akteurKarte)
import { appStandMelden } from "/src/modules/v2/anschluss/appStand.js";
import { echtStand } from "/src/modules/v2/anschluss/__tests__/_echtWelt.js";
import { setRechteZeilen, DROLE_ZU_ROLLE } from "/src/lib/rechteSpeicher.js";
import { VERLAUF_RECHT } from "/src/modules/v2/anschluss/sicht.js";

const q = new URLSearchParams(location.search);
setDemo(true);
const karte = { ...IST.cles };
if (q.get("alle") === "1") { for (const k of ALLE) karte[k] = "an"; for (const k of Object.values(INNEN_SCHALTER)) karte[k] = "an"; }
for (const k of (q.get("an") || "").split(",").map((x) => x.trim()).filter(Boolean)) karte[k] = "an";
for (const k of (q.get("aus") || "").split(",").map((x) => x.trim()).filter(Boolean)) delete karte[k];
delete karte["planspiel:innen_projekte_1218"];   // Projekte : refusé (décision du Chef), jamais simulé AN
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
const Gestern = () => <section className="tb-modul tb-mz" data-anker="mein-zwilling"><h2>Mein digitaler Zwilling</h2><p className="tb-hinweis">Was heute über deine Funktionen bei dir liegt.</p></section>;
const SCHRITTE = [{ name: "Wochenplan-Bestätigung", nr: 2, anzahl: 5, titel: "Wochenplan senden", frist: "2026-12-16" }, { name: "Krankmeldung oder Absage", nr: 1, anzahl: 4, titel: "Ersatz vorschlagen", frist: "2026-12-15" }];
const PROFIL = q.get("p") || "chefin", LEITUNG = PROFIL === "chefin" || PROFIL === "master";
const laden = async () => ({
  karte,
  soll: { soll: [{ ziel: "gesamt", wert: 0.88, einheit: "anteil" }], darf_regeln: LEITUNG },
  regler: { fristen: [], matrix: [], darf_regeln: LEITUNG },
  selbst: { global: 2, bereiche: [], darf: PROFIL === "chefin" },
  meinZwilling: { schritte: SCHRITTE },
});
setVerlaufAkteur({ name: "Person A", rolle: PROFIL, drole: PROFIL });
// droits du banc (en prod : lus) ; reposés après lib/rechte.js, qui les vide quand il ne trouve pas de session (scène sans serveur)
const rechteSetzen = () => setRechteZeilen([...new Set(Object.values(VERLAUF_RECHT).flat())].map((p) => ({ rolle: DROLE_ZU_ROLLE[PROFIL], permission: p })));
if (q.get("rechte") !== "0") { rechteSetzen(); for (const ms of [500, 1500, 3000, 6000]) setTimeout(rechteSetzen, ms); }
if (q.get("stand") === "banc") appStandMelden(echtStand(), { an: () => true });   // DONNÉES INVENTÉES du banc
const Tor = mitPlanspiel(Gestern, { akteur: () => ({ name: "Person A", drole: PROFIL }), laden });
createRoot(document.getElementById("root")).render(<div className="app-bg"><main className="content" data-szene="bereit"><Tor /></main></div>);
