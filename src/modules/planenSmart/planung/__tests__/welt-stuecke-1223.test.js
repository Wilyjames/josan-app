// S6-PLANEN — la lecture en morceaux rend EXACTEMENT la lecture d'un trait : même monde, mêmes personnes, même ordre.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../../v2/anschluss/werkzeugTor.js";
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from "../../../fuhrpark/logic.js";
import { sitzplaetze } from "../../../fahrgemeinschaft/logic.js";
import { KARTE, voll } from "../../../planspiel1215/host/plan1222/simkern/__tests__/_woche.js";
import { weltLesen } from "../../../planspiel1215/host/plan1222/simkern/lesen.js";
import { amStueck } from "../../../../lib/planung/inRuhe.js";
import { weltStueckweise } from "../weltStuecke.js";
import { planWelt } from "./_welt.js";
import { gross } from "./_gross.js";
beforeAll(() => { _readFromFuerBank(KARTE); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze }); });
afterAll(() => { _readFromFuerBank({}); _werkzeugeLeeren(); });
const M = "2026-12-21", gleich = (stand, gruppe, kaesten = 1) => { const a = weltLesen(stand, [M]), b = amStueck(weltStueckweise(stand, M, { gruppe, kaesten })); for (const k of ["gelesen", "nichtGelesen", "fremd"]) expect(b[k]).toEqual(a[k]); expect(b.welt).toEqual(a.welt); return a; };
describe("lire en morceaux", () => {
  it.each([1, 2, 3, 5])("petite semaine, groupes de %i", (g) => { gleich(planWelt().stand, g); gleich(voll(), g); });
  it("Schicht confirmée, absence, formation, indisponible : la même personne", () => {
    const s = planWelt().stand; s.verf.ma6 = { ...s.verf.ma6, "2026-12-24": "nein" };
    s.antraege = [{ id: "a1", typ: "urlaub", status: "genehmigt", maId: "ma5", mitarbeiterId: "ma5", name: "Gerda Beispiel", von: "2026-12-24", bis: "2026-12-26" }];
    s.schulungen = [{ id: "s1", maId: "ma3", von: "2026-12-22", bis: "2026-12-22", status: "geplant" }]; gleich(s, 2);
  });
  it("noms sans maId, homonymes de deux groupes, inconnu des Stammdaten", () => {
    const s = planWelt().stand; s.sd.mitarbeiter.push({ id: "ma9", name: "Malik Beispiel", start: "Weg 9" });
    s.weeks[0].blocks[1].pers[0].perDay[2].maId = ""; s.weeks[0].blocks[2].pers[0].perDay[3].maId = ""; Object.assign(s.weeks[0].blocks[2].pers[2].perDay[3], { gemeldet: "Nadja Fremd" });
    expect(gleich(s, 3).fremd.length).toBeGreaterThan(0);
  });
  it("200 personnes, 25 Baustellen", () => { gleich(gross().stand, 20, 9); });
});
