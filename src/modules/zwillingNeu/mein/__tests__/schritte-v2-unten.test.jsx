// « Deine Schritte nach Profil » : avec les nouveaux écrans, le bloc est là (tout en bas, dans « Alle Funktionen und Abläufe »), fermé ; la phrase « 138 Schritte in 70 Abläufen » n'encombre plus, même chez un compte à tous les profils.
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
test("clé allumée : le titre et le bouton, aucun compte d'Abläufe avant le clic", () => {
  const h = bild({ "zwilling:nach_planspiel_1223": "an" });
  expect(h).toContain("Deine Schritte nach Profil"); expect(h).toContain('data-geste="ms2-details"'); expect(h).not.toMatch(/\d+ Schritte|\d+ Abläufe/); expect(bild({})).toMatch(/\d+ Schritte/);
});
