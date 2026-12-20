// P-INNEN-RELEVE · scène locale du Zurück (données INVENTÉES, aucun réseau) : la vraie couche (innenMotorBauen + InnenSchicht + vues).
// ?univers=1 : concept:planspiel_innen_univers_1220 AN ; ?nurbild=1 : fix:planspiel_innen_nur_bild_1220 AN ; ?d=<domaine>
import { schalterLeserSetzen } from "../../src/lib/schalterKarte.js";
import { innenQuellen } from "../../src/modules/planspiel1215/host/innen.js";
import { innenMotorBauen } from "../../src/modules/planspiel1215/host/innenMotor.jsx";
import { ansichtFuer } from "../../src/modules/planspiel1215/host/innenAnsichten.js";
import { INNEN_SCHALTER } from "../../src/modules/planspiel1215/host/innen.js";
import { wocheKw51 } from "../../src/modules/planspiel1215/lesen/innen/__tests__/_domaenen-hilfe.js";
const q = new URLSearchParams(location.search);
const karte = Object.fromEntries(["planspiel:innen_ansicht_1218", "planspiel:katalog_1217_1218", ...Object.values(INNEN_SCHALTER).filter((k) => k !== INNEN_SCHALTER.projekte)].map((k) => [k, "an"]));
if (q.get("univers") === "1") karte["concept:planspiel_innen_univers_1220"] = "an";
if (q.get("nurbild") === "1") karte["fix:planspiel_innen_nur_bild_1220"] = "an";
schalterLeserSetzen(() => karte);
const an = (k) => karte[k] === "an";
const quellen = innenQuellen({ karte, dossiers: { ketten: [] }, leitstand: { weeks: wocheKw51(), projekte: [] } }, { stammdatenMitarbeiter: [{ id: "m1", name: "Testperson 1" }, { id: "m2", name: "Testperson 2" }], baustellenNamen: ["BS Nord", "BS Süd"], an });
const app = { _innenQ: quellen, baustellen: null };
const motor = innenMotorBauen({ app, profil: "chefin", heute: "2026-12-16", ansichtLaden: ansichtFuer, an });
window.STADT = 0;
window.OEFFNEN = (id) => motor.oeffnen(document.getElementById("w"), id, { zu: () => { window.STADT++; }, titel: null });
window.BEREIT = true;
