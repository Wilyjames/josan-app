// LES BOUTONS DU REGISTRE SUR LES LIGNES (zwilling:loest_alles_1224, 25.12.2026) : quand une ligne en a, et quand elle reste comme hier. Noms INVENTÉS.
import { afterEach, describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { loestSetzen } from "../../../../components/loesen/schalter.js";
import { ZnEintrag } from "../Karten.jsx";
import { loesenVon } from "../loesen1225.js";
const WER = { drole: "verwaltung", schreibRechte: null, jetzt: new Date("2026-12-25T10:00:00Z") };
const zeile = (n, mehr = {}) => ({ id: `z${n}`, art: "fall", regel: "abwesenheit_offen", ids: [`kompass:abwesenheit_offen:a${n}`], was: "Abwesenheit wartet", wo: "Testdorf", geste: "Prüfen", ziel: { view: "antr" }, anzahl: 1, ...mehr });
afterEach(() => loestSetzen(null));
describe("une ligne et ses solutions", () => {
  it("la cause et exactement ses choses ; plusieurs lignes d'une cause : toutes, ou rien", () => {
    loestSetzen(true); expect(loesenVon([zeile(1)], WER)).toMatchObject({ ursache: "abwesend", dinge: [{ id: "abwesenheit:a1" }], eigen: true });
    expect(loesenVon([zeile(1), zeile(2)], WER).dinge.map((d) => d.id)).toEqual(["abwesenheit:a1", "abwesenheit:a2"]); expect(loesenVon([zeile(1), zeile(2, { regel: "gibt_es_nicht" })], WER)).toBe(null); expect(loesenVon([], WER)).toBe(null);
  });
  it("clé éteinte, Mitarbeiter, « das entscheidet … » : comme hier", () => {
    loestSetzen(true); expect(loesenVon([zeile(1)], { ...WER, drole: "mitarbeiter" })).toBe(null); expect(loesenVon([zeile(1, { entscheidet: "Lohn" })], WER)).toBe(null); loestSetzen(false); expect(loesenVon([zeile(1)], WER)).toBe(null);
    const html = renderToStaticMarkup(<ZnEintrag eintrag={zeile(1)} oeffnen={() => {}} />); expect(html).toContain("Prüfen"); expect(html).not.toContain("loes"); loestSetzen(true); expect(renderToStaticMarkup(<ZnEintrag wieGestern eintrag={zeile(1)} oeffnen={() => {}} />)).toBe(html);
  });
});
