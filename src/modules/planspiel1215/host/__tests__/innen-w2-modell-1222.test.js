// C2-PS-INNEN-W2 · 22.12.2026 — l'accroche dans l'hôte : AUS = la sortie d'hier à l'octet ; AN = la même sortie, plus le bâtiment du lieu.
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Ansicht from "../../lesen/innen/modell1222/bild/Ansicht.jsx";
import { innenLesen, INNEN_SCHALTER } from "../innen.js";
import { gebaeude1222 } from "../innenGebaeude1222.js";
import { innenW2Modell1222, W2_MODELLE } from "../innenW2Modell1222.js";
import { INNEN_MODELL_SCHALTER } from "../../../../lib/planspielInnenModell1222.js";

const quellen = { mitarbeiter: [{ id: "m1", name: "Anna Muster" }], baustellen: [{ id: "bs1", name: "BS Nord" }], schichten: [],
  fahrzeuge: [], leitstand: { anfragen: [{ id: "a1", maId: "m1", status: "eingereicht", createdAt: "2026-12-21T08:00:00Z" }], rueckzahlungen: [], belegverluste: [], tankbelegPapierkorb: [] },
  unterkuenfte: [{ id: "u1", name: "Haus Eins", plaetze: 2, belegungen: [] }], fahrgemeinschaften: [], vorschlaege: [], probleme: [] };
const mit = (an, jeLaden = async (_d, b) => b) => ({ profil: "chefin", heute: "2026-12-22", quellen, jeLaden, an: (k) => (k === INNEN_MODELL_SCHALTER ? an : Object.values(INNEN_SCHALTER).includes(k) || k === "planspiel:innen_motor_1218") });

describe("innenW2Modell1222", () => {
  for (const d of Object.keys(W2_MODELLE)) it(`${d} : AUS sans champ de plus ; AN la même sortie et ses pièces`, async () => {
    const aus = await innenLesen({ domaene: d }, mit(false)), an = gebaeude1222(await innenLesen({ domaene: d }, mit(true)));
    expect(gebaeude1222(aus)).toBe(aus);
    expect(aus.art).toBe("innen"); expect(aus.modell).not.toHaveProperty("modell1222");
    const { modell1222, ort1222, gestern1222, ...rest } = an.modell; expect(JSON.stringify({ ...an, domaene: d, modell: rest })).toBe(JSON.stringify(aus));
    expect([an.domaene, gestern1222]).toEqual(["modell1222", d]); expect(ort1222).toMatchObject({ schluessel: d, titel: aus.modell.titel }); expect(ort1222.nach.ziel).toMatch(/^(innen|profil):[a-z]+$/);
    const html = renderToStaticMarkup(createElement(Ansicht, { innen: an.modell, pfad: [{ titel: "Stadt", ziel: "stadt" }], onZiel: () => {}, onZurueck: () => {} }));
    for (const s of modell1222.achse.stufen) expect(html).toContain(s.name); expect(html).toContain(modell1222.antwort);
    expect(modell1222).toMatchObject({ domaene: d, achse: { art: "fluss" } }); expect(modell1222.inhalte.length).toBe(aus.modell.ablaeufe.length + aus.modell.signale.length + aus.modell.gesten.length);
  });
  it("AUS, autre lieu, refus, sources qui jettent : le modèle reçu lui-même", async () => {
    const m = { a: 1 }, o = { an: () => true, rechte: ["fuel"], profil: "chefin", heute: "2026-12-22" };
    expect(await innenW2Modell1222({ domaene: "kraftstoff" }, m, {}, { ...o, an: () => false })).toBe(m); expect(await innenW2Modell1222({ domaene: "qm" }, m, {}, o)).toBe(m);
    const nein = { verweigert: true }; expect(await innenW2Modell1222({ domaene: "kraftstoff" }, nein, {}, o)).toBe(nein);
    expect(await innenW2Modell1222({ domaene: "kraftstoff" }, m, {}, { ...o, rechte: [] })).toBe(m);
    expect(await innenW2Modell1222({ domaene: "kraftstoff" }, m, { get leitstand() { throw new Error("x"); } }, o)).toBe(m);
  });
});
