// ============================================================
//  PUPITRE 1217 · SCÈNE NAVIGATEUR (captures). La vraie porte du Planspiel et la vraie ville ; le Steuerpult reçoit un
//  relevé déjà lu, calculé par le vrai lecteur (lesen/pupitre.js) sur des lectures INVENTÉES (aucune donnée réelle).
//  ?pult=1 : clé planspiel:pupitre_1217 AN (sinon AUS) ; ?regeln=1 : P2 (portes inventées) ; ?p=<profil> ; ?dark=1.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../../../styles.js";
import { setDemo } from "../../../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../../../data/backendFlag.js";
import { mitPlanspiel } from "../../../PlanspielTor.jsx";
import Pupitre from "../../Pupitre.jsx";
import { pupitreLesen, DOMAENEN } from "../../../../lesen/pupitre.js";
import GEN from "../../../../lesen/pupitre.gen.json";
import { DROLE_LABEL } from "../../../../../../lib/roles.js";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const PULT = q.get("pult") === "1";
const karte = { "concept:planspiel_1215": "an", ...(PULT ? { "planspiel:pupitre_1217": "an" } : {}) };
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
const PROFIL = q.get("p") || "chefin";
// lectures inventées : moteur AN, quelques niveaux propres, quelques ordres
const motor = { "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", "vernetzung:ereignis_1217": "an", "vernetzung:kette_1217": "an",
  ...Object.fromEntries(DOMAENEN.map((d) => [`vernetzung:wirkung_${d}_1217`, "an"])) };
const ids = Object.keys(GEN.ablaeufe).filter((id) => GEN.ablaeufe[id].d === "plan");
const stufen = Object.fromEntries(ids.slice(0, 40).map((id, i) => [id, { stufe: 1 + (i % 4), quelle: i % 3 ? "kette" : "eigen" }]));
const auftraege = ids.slice(0, 6).map((id, i) => ({ ablauf: id, status: ["wartet_ja", "einspruch_frist", "ausgefuehrt", "vorschlag", "wartet_ja", "ausgefuehrt"][i] }));
// ?regeln=1 : clé planspiel:pupitre_regeln_1217 AN ; les portes d'écriture sont INVENTÉES (en mémoire), la relecture recalcule
const REGELN = q.get("regeln") === "1";
const autopilot = { plan: 2, verw: 3, res: 2 };
const BEREICH_ZU = { ablaeufe: "netz", planung: "plan", terrain: "terrain", leistung: "ln", ressourcen: "res", konformitaet: "verw", kommunikation: "komm" };
// ?motor=1 : P3 ; la Netz-Steuerung et les portes du moteur INVENTÉES (en mémoire)
const MOTOR = q.get("motor") === "1";
const STOPP = q.get("stopp") === "1";   // LOT 4 : Stopp je Bereich (mêmes portes inventées que P2)
const netz = { stichtag: "2026-12-18", version: 3, einstellungen: { version: 3, werte: { testmodus: true, stufe_max: 2, einspruch_stunden: 24 } },
  stufen: [{ art: "signal", element: "krank_gemeldet", aktion: "alle", stufe: 1 }],
  schutz: { "signal:krank_gemeldet": null, "signal:baustelle_neu": null, "signal:rechnung_offen": "geld", "signal:urlaub_beantragt": null, "signal:lohn_lauf": "paie" } };
const lesenJetzt = () => ({ ...pupitreLesen({ gen: GEN, karte: motor, ablaufStufen: { stufen, darf: PROFIL === "chefin" }, autopilot, auftraege, netzVerlauf: netz, namen: DROLE_LABEL }), netzVerlauf: netz });
const daten = lesenJetzt();
const porten = {
  ablauf: async ({ ablauf, stufe }) => { const vorher = stufen[ablauf] && stufen[ablauf].quelle === "eigen" ? stufen[ablauf].stufe : null; stufen[ablauf] = { stufe, quelle: "eigen" }; return { ablauf, stufe, vorher, quelle: "eigen" }; },
  bereich: async ({ bereich, stufe }) => { autopilot[BEREICH_ZU[bereich]] = stufe; return { ok: true }; },
};
const motorPorten = {
  kette: async ({ kette, stufe }) => { for (const id of Object.keys(GEN.ablaeufe)) if (GEN.ablaeufe[id].k === kette && !GEN.ablaeufe[id].p && !(stufen[id] && stufen[id].quelle === "eigen")) stufen[id] = { stufe, quelle: "kette" }; return { kette, stufe }; },
  netzJa: async ({ entwurf }) => { Object.assign(netz.einstellungen.werte, entwurf.werte); for (const [k, v] of Object.entries(entwurf.stufen)) { const [art, element, aktion] = k.split("|"); const z = netz.stufen.find((x) => x.art === art && x.element === element); if (z) z.stufe = v; else netz.stufen.push({ art, element, aktion, stufe: v }); } netz.einstellungen.version += 1; return { version: netz.einstellungen.version }; },
  netzZurueck: async () => ({ version: netz.einstellungen.version + 1 }),
};
// LOT 5 : le Stopp dur, en mémoire (une ligne par Bereich stoppé ; rien d'autre ne change)
const gestoppt = {};
const stoppPorten = {
  stoppLesen: async () => ({ an: true, gestoppt: { ...gestoppt }, darf: PROFIL === "chefin" }),
  stoppSetzen: async ({ bereich, grund }) => { gestoppt[bereich] = { seit: "2026-12-18T13:05:00Z", grund }; return { bereich, gestoppt: true, neu: true }; },
  stoppAufheben: async ({ bereich }) => { delete gestoppt[bereich]; return { bereich, gestoppt: false, neu: true }; },
};
window.PULT_BANK = { stufen, autopilot, netz, gestoppt };
const PultMitDaten = ({ profil }) => <Pupitre start={daten} profil={profil} {...(REGELN || MOTOR || STOPP ? { lesen: async () => lesenJetzt() } : {})} {...(REGELN ? { regelnAn: () => true, porten } : {})} {...(MOTOR ? { motorAn: () => true, motorPorten } : {})} {...(STOPP ? { stoppAn: () => true, stoppPorten } : {})} />;
const Gestern = () => <section className="tb-modul tb-mz" data-anker="mein-zwilling"><h2>Mein digitaler Zwilling</h2></section>;
const laden = async () => ({ soll: { soll: [], darf_regeln: true }, regler: { fristen: [], matrix: [], darf_regeln: true }, selbst: { global: 2, bereiche: [], darf: true }, meinZwilling: { schritte: [] } });
const Tor = mitPlanspiel(Gestern, { akteur: () => ({ name: "Person A", drole: PROFIL }), laden, pult: PultMitDaten });
createRoot(document.getElementById("root")).render(<div className="app-bg"><main className="content" data-szene="bereit" style={{ padding: 24 }}><Tor /></main></div>);
