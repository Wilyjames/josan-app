// « Deine Schritte nach Profil » (138 Schritte in 70 Abläufen) n'est plus lisible quand les nouveaux écrans sont allumés, même chez un compte à tous les profils.
import { afterEach, beforeEach, expect, test } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank as karte } from "../../../../data/backendFlag.js";
import { setVerlaufAkteur } from "../../../../lib/verlauf.js";
import { BUERO_PROFILE } from "../../../zwillingRegler/stand.js";
import MeineSchritteV2 from "../../../tagesbericht/components/MeineSchritteV2.jsx";

const bild = (an) => { karte({ "hotfix:meine_schritte_v2_1215": "an", ...an }); return renderToStaticMarkup(createElement(MeineSchritteV2, { drole: "chefin" })); };
beforeEach(() => setVerlaufAkteur({ name: "Erika Muster", drole: "chefin", droles: [...BUERO_PROFILE] }));
afterEach(() => { karte({}); setVerlaufAkteur(null); });
test("clé éteinte : le bloc d'hier", () => expect(bild({})).toContain("Deine Schritte nach Profil"));
test("clé allumée : rien", () => expect(bild({ "zwilling:nach_planspiel_1223": "an" })).toBe(""));
