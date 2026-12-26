// rev-erfahrung F17 — `baustellenDerWoche` (la liste que la Lage juge) ne garde
// que les Kästen qui portent un Einsatz, et seulement leurs jours non storniert :
// la même règle que `aktiveBaustellenNamen`, plus le n°116. Comportement joué
// jusqu'au compte de la Lage (`lektionenFuerLage`).
import { describe, it, expect } from "vitest";
import { baustellenDerWoche, lektionenFuerLage } from "../../modules/erfahrung/lageQuellen.js";
import { baustellenDerWoche as ausHooks } from "../../modules/erfahrung/hooks.js";
import { aktiveBaustellenNamen } from "../../lib/woche.js";
import { lehreId } from "../../lib/erfahrung/lehren.js";

const tage = (erster, ...rest) => [erster, ...rest, ...Array(7 - 1 - rest.length).fill({})];
const kasten = (name, days, pers = []) => ({ titles: [name, "", "", "", "", "", ""], days, pers });
const WOCHE = { tag: "KW46-26", monday: "2026-11-09", blocks: [
  kasten("Aktivhausen", tage({ uhrzeit: "07:00-15:00", kunde: "Bahn Alpha" })),
  kasten("Leerdorf", tage({})),                                                     // aucun Einsatz
  kasten("Stornoberg", tage({ uhrzeit: "08:00-16:00", kunde: "Bahn Beta", status: "Storniert" })),
  kasten("Mischtal", tage({ uhrzeit: "06:00-14:00", kunde: "Bahn Gamma", status: "Storniert" }, { uhrzeit: "06:00-14:00", kunde: "Bahn Delta" })),
  kasten("Personenfeld", tage({}), [{ perDay: [{ funktion: "SIPO" }] }]),            // Einsatz par la seule personne
  kasten("Personenstorno", tage({ status: "Storniert" }), [{ perDay: [{ funktion: "SIPO" }] }]),
] };

const lehre = (kunde, text) => ({
  id: lehreId({ bereich: "ln", geltung: { kunde }, text }), text, bereich: "ln",
  geltung: { kunde }, quelle: { verlaufIds: ["v-" + text], dokumente: [] }, am: "2026-10-01T10:00:00Z", ereignisse: [],
});

describe("rev-erfahrung F17 — les chantiers de la semaine pour la Lage", () => {
  it("un Kasten vide ou tout storniert n'est pas un chantier ; le client se lit sur un jour non storniert", () => {
    expect(baustellenDerWoche(WOCHE).map(({ name, kunde }) => ({ name, kunde }))).toEqual([
      { name: "Aktivhausen", kunde: "Bahn Alpha" },
      { name: "Mischtal", kunde: "Bahn Delta" },
      { name: "Personenfeld", kunde: "" },
    ]);
  });

  it("garde les mêmes noms que `aktiveBaustellenNamen`, storniert en moins", () => {
    const namen = baustellenDerWoche(WOCHE).map((b) => b.name).sort();
    const aktiv = aktiveBaustellenNamen([WOCHE]);
    expect(namen.every((n) => aktiv.includes(n))).toBe(true);
    expect(aktiv.filter((n) => !namen.includes(n)).sort()).toEqual(["Personenstorno", "Stornoberg"]);
  });

  it("la Lage ne compte plus la leçon d'un Kasten annulé ou vide", () => {
    const lehren = [lehre("Bahn Alpha", "Alpha früh anrufen"), lehre("Bahn Beta", "Beta Schlüssel holen")];
    const ids = lektionenFuerLage(lehren, { baustellen: baustellenDerWoche(WOCHE) }).filter((l) => l.stand === "treffen").map((l) => l.text);
    expect(ids).toEqual(["Alpha früh anrufen"]);
  });

  it("un Kasten frère du même nom fournit le client manquant ; réexport depuis hooks.js", () => {
    const w = { blocks: [kasten("Zwilling", tage({ uhrzeit: "07:00" })), kasten("zwilling", tage({ uhrzeit: "07:00", kunde: "Bahn Epsilon" }))] };
    expect(baustellenDerWoche(w).map(({ name, kunde }) => ({ name, kunde }))).toEqual([{ name: "Zwilling", kunde: "Bahn Epsilon" }]);
    expect(ausHooks).toBe(baustellenDerWoche);
    expect(baustellenDerWoche({ blocks: [null, {}, { titles: null }] })).toEqual([]);
  });
});
