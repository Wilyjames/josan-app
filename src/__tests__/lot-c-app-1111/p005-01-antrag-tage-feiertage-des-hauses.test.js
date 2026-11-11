// P005-01 (part App.jsx) — le compteur « davon N Arbeitstage » du formulaire Urlaub / Krank ne
// connaissait pas les fériés PROPRES à la maison (Stammdaten) : il annonçait un jour de plus que
// le compte n'en débite. Attendu : le formulaire passe feiertageZeitraum(sd, von, bis) à antragSpanne.
import { describe, it, expect } from "vitest";
import { APP, zeileNr, jsxAusfuehren } from "./_app.js";
import { antragSpanne } from "../../modules/antraege/logic.js";
import { feiertageZeitraum } from "../../modules/abwesenheit/wirkung.js";
import { abwesenheitsListe } from "../../modules/abwesenheit/logic.js";

// monde inventé : la maison tient le mercredi 18.11.2026 pour férié (hors fériés fédéraux)
const sd = { zuschlaege: { feiertage: ["2026-11-18"] } };
const VON = "2026-11-16", BIS = "2026-11-22";
const zeilen = APP.filter((z) => z.includes('data-anker="antrag.tage"'));
const stueck = (z) => z.slice(z.indexOf("{(s=>s&&<div className=\"antrag-tage\"")).replace(/^\{/, "").replace(/\}[^}]*$/, "");
const text = (el) => el.kinder.flat().join("");
const konto = () => abwesenheitsListe({ antraege: [{ id: "u1", typ: "urlaub", art: "Urlaub", name: "Test Person", von: VON, bis: BIS, status: "genehmigt" }],
  heute: "2026-11-11", feiertage: (v, b) => feiertageZeitraum(sd, v, b) }).urlaub[0].tage;

describe("LOT C · P005-01 — le formulaire d'Antrag compte les jours comme le compte", () => {
  it("témoin : la maison a son férié, le compte débite 4 jours", () => {
    expect(feiertageZeitraum(sd, VON, BIS)).toEqual(["2026-11-18"]);
    expect(konto()).toBe(4);
  });
  it("les deux compteurs (Urlaub, Krank) disent « 7 Tage · davon 4 Arbeitstage »", async () => {
    expect(zeilen).toHaveLength(2);
    for (const z of zeilen) {
      const el = await jsxAusfuehren(stueck(z), { tt: (x) => x, von: VON, bis: BIS, sd, antragSpanne, feiertageZeitraum });
      expect(text(el)).toBe("7 Tage · davon 4 Arbeitstage");
    }
  });
  it("sans Stammdaten : le défaut fédéral du module (inchangé)", async () => {
    const el = await jsxAusfuehren(stueck(zeilen[0]), { tt: (x) => x, von: VON, bis: BIS, sd: null, antragSpanne, feiertageZeitraum });
    expect(text(el)).toBe("7 Tage · davon 5 Arbeitstage");
  });
  it("le formulaire reçoit les Stammdaten de l'écran du Mitarbeiter", () => {
    expect(APP[zeileNr("&&<AntragModal typ={modal}")]).toContain("onSubmit={submit} sd={data.stammdaten}");
    expect(APP[zeileNr("function AntragModal({")]).toContain("shifts,sd=null}");
  });
});
