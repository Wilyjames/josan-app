// ============================================================
//  BUGS-947 / L10 · S119-1 — DEUX LECTURES DU MEME HORAIRE, ET UN ECART
//  INVENTE QUI RENDAIT « WIE GEPLANT » IMPOSSIBLE.
//
//  Le fait : `z0.von`/`z0.bis` viennent de `splitUhrzeit` (via
//  `weekEinsaetze`), qui accepte le tiret cadratin « – » et transforme
//  « 07.00 » en « 07:00 ». Le board, lui, relisait le MEME champ du Kasten
//  avec `String(D.uhrzeit).split("-")`, qui ne connait ni l'un ni l'autre.
//  Sur « 07.00-15.00 » ou « 07:00–15:00 », le plan et le reel portaient donc
//  deux ecritures du meme horaire, `schichtDifferenz` y voyait une
//  difference, et la journee ne pouvait plus JAMAIS etre « wie geplant ».
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { splitUhrzeit } from "../../../lib/format.js";
import { schichtDifferenz } from "../../../modules/durchfuehrung/differenz.js";

const BOARD_SRC = readFileSync(
  new URL("../../../modules/durchfuehrung/components/DurchfuehrungBoard.jsx", import.meta.url), "utf8");

const PERSONEN = [{ name: "Muster Person A", anwesend: true }];
// Ce que `weekEinsaetze` a mis sur la Schicht : la lecture de `splitUhrzeit`.
const reelleSchicht = (uhrzeit) => {
  const [von, bis] = splitUhrzeit(uhrzeit);
  return { personen: PERSONEN, von, bis };
};

describe("S119-1 · un seul lecteur de l'horaire du Kasten", () => {
  it("les deux ecritures que `split(\"-\")` ne sait pas lire", () => {
    expect(splitUhrzeit("07.00-15.00")).toEqual(["07:00", "15:00"]);
    expect(splitUhrzeit("07:00–15:00")).toEqual(["07:00", "15:00"]);
    expect("07.00-15.00".split("-")).toEqual(["07.00", "15.00"]);
    expect("07:00–15:00".split("-")).toEqual(["07:00–15:00"]);
  });

  // 11.11.2026 · MOD-DF-1111 ① — REECRIT, AUSSI STRICT. Ce cas epinglait le
  // defaut d'AVANT sur `schichtDifferenz` elle-meme : « 07.00 » face a « 07:00 »
  // y valait un ecart. La comparaison se fait desormais en MINUTES
  // (`zeitAnders`, differenz.js) : la meme heure sous deux ecritures n'est plus
  // un ecart, meme pour un appelant qui lirait encore le Kasten a l'ancienne.
  // Ce que `split("-")` ne sait toujours pas lire — le tiret cadratin, qui
  // laisse « 07:00–15:00 » entier dans `von` — reste, lui, un ecart : une plage
  // n'est pas une heure.
  for (const uhrzeit of ["07.00-15.00", "07:00–15:00"]) {
    it(`« ${uhrzeit} » : l'ancienne lecture — le point ne fait plus d'ecart, le tiret cadratin si`, () => {
      const [pv, pb] = String(uhrzeit).split("-").map((x) => (x || "").trim());
      const alt = schichtDifferenz({
        plan: { personen: PERSONEN, von: pv, bis: pb }, ist: reelleSchicht(uhrzeit) });
      const nurPunkt = uhrzeit === "07.00-15.00";
      expect([pv, pb]).toEqual(nurPunkt ? ["07.00", "15.00"] : ["07:00–15:00", undefined]);
      expect(alt.wieGeplant).toBe(nurPunkt);
      expect(alt.unterschiede.some((u) => u.art === "zeit")).toBe(!nurPunkt);
    });

    it(`« ${uhrzeit} » : avec `+"`splitUhrzeit`"+`, la journee est « wie geplant »`, () => {
      const [pv, pb] = splitUhrzeit(uhrzeit).map((x) => x || "");
      const neu = schichtDifferenz({
        plan: { personen: PERSONEN, von: pv, bis: pb }, ist: reelleSchicht(uhrzeit) });
      expect(neu.unterschiede).toEqual([]);
      expect(neu.wieGeplant).toBe(true);
    });
  }

  it("un vrai ecart d'heures se voit toujours", () => {
    const [pv, pb] = splitUhrzeit("07.00-15.00").map((x) => x || "");
    const d = schichtDifferenz({ plan: { personen: PERSONEN, von: pv, bis: pb },
      ist: { personen: PERSONEN, von: "07:00", bis: "23:40" } });
    expect(d.wieGeplant).toBe(false);
    expect(d.unterschiede.some((u) => u.art === "zeit")).toBe(true);
  });

  it("le board lit l'horaire avec `splitUhrzeit`, et plus avec `split(\"-\")`", () => {
    expect(BOARD_SRC).toContain('import { splitUhrzeit } from "../../../lib/format.js";');
    expect(BOARD_SRC).toContain("const [pv, pb] = splitUhrzeit(D.uhrzeit).map((x) => x || \"\");");
    expect(BOARD_SRC).not.toContain('String(D.uhrzeit || "").split("-")');
  });
});
