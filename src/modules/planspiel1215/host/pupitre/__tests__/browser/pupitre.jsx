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
const lesenJetzt = () => pupitreLesen({ gen: GEN, karte: motor, ablaufStufen: { stufen, darf: PROFIL === "chefin" }, autopilot, auftraege, netzVerlauf: { stufen: [] }, namen: DROLE_LABEL });
const daten = lesenJetzt();
const porten = {
  ablauf: async ({ ablauf, stufe }) => { const vorher = stufen[ablauf] && stufen[ablauf].quelle === "eigen" ? stufen[ablauf].stufe : null; stufen[ablauf] = { stufe, quelle: "eigen" }; return { ablauf, stufe, vorher, quelle: "eigen" }; },
  bereich: async ({ bereich, stufe }) => { autopilot[BEREICH_ZU[bereich]] = stufe; return { ok: true }; },
};
window.PULT_BANK = { stufen, autopilot };
const PultMitDaten = ({ profil }) => <Pupitre start={daten} profil={profil} {...(REGELN ? { regelnAn: () => true, porten, lesen: async () => lesenJetzt() } : {})} />;
const Gestern = () => <section className="tb-modul tb-mz" data-anker="mein-zwilling"><h2>Mein digitaler Zwilling</h2></section>;
const laden = async () => ({ soll: { soll: [], darf_regeln: true }, regler: { fristen: [], matrix: [], darf_regeln: true }, selbst: { global: 2, bereiche: [], darf: true }, meinZwilling: { schritte: [] } });
const Tor = mitPlanspiel(Gestern, { akteur: () => ({ name: "Person A", drole: PROFIL }), laden, pult: PultMitDaten });
createRoot(document.getElementById("root")).render(<div className="app-bg"><main className="content" data-szene="bereit" style={{ padding: 24 }}><Tor /></main></div>);
