// PLANSPIEL · MACHBARKEIT ECHT (fix:planspiel_machbarkeit_echt_1222, recette des 60 cas : D8, D13 ; R39, R50). Données INVENTÉES.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { kasten, woche, P, verfuegbar, quali, stand } from "../../../../__tests__/c2-echt-r-serie-1219/_welt.js";
import { wochePruefen } from "../../../einsatzsteuerung/wochePruefen.js";
import { ZEILEN_STAND, MACHBARKEIT_TEXT } from "../../../../lib/zwilling/machbarkeit.js";
import { machbarkeitAnlegen, machbarkeitEchtAn, MACHBARKEIT_ECHT_SCHALTER, dokumenteAus } from "../machbarkeit1221.js";

const H = "2026-12-14", NACHT = [[0, "22:00-06:00"]], DOSSIER = { maDokumente: [], dokumentTypen: [], schulungen: [] };
const offen = (n, q, extra = DOSSIER) => stand({ weeks: [woche("KW51", [kasten("A", NACHT, Array.from({ length: n }, () => ["SIPO", null]))])], personen: [1], verf: verfuegbar("KW51", { 1: [0] }), qualis: q, ...extra });
async function stadt(holen, echt = true) {
  const app = { lesen: {} };
  machbarkeitAnlegen(app, { an: () => true, echtAn: () => echt, jetzt: () => "2026-12-10T09:00:00.000Z", laden: () => Promise.resolve({ pruefen: wochePruefen, stand: ZEILEN_STAND, texte: MACHBARKEIT_TEXT, appStand: holen }) });
  await new Promise((r) => setTimeout(r, 0)); return app.machbarkeit;
}
const status = (m) => m.fuer(H, "A").baustelle.zeilen.map((z) => z.status);

/** 23.12.2026 (ohne Sperre kein Blockieren) : la Sperre « 100 SI » activée, le papier de e01 échu le 01.12. */
const SPERRE_SI = { dokumentTypen: [{ id: "t-si", name: "SiPo", kategorie: "schein", voraussetzungFuerFunktionen: ["100"] }], maDokumente: [{ id: "d", mitarbeiterId: "e01", typId: "t-si", ablaufAm: "2026-12-01", pruefung: { status: "geprueft" } }], schulungen: [] };
describe("clé AN", () => {
  it("D8 · toutes les sources lues, une personne qualifiée et libre : gedeckt (comme « Diese Woche prüfen »)", async () => {
    const s = offen(1, [quali(1, "SIPO")]), m = await stadt(() => s); expect(status(m)).toEqual(["gedeckt"]); expect(m.fuer(H).kurz).toMatchObject({ luecken: 0, fehlen: 0, unklar: 0 });
    const w = wochePruefen({ week: s.weeks[0], weeks: s.weeks, sd: s.sd, verf: s.verf, antraege: s.antraege, dokumente: { ...DOSSIER, qualis: s.qualis }, jetzt: "2026-12-10T09:00:00.000Z" }); expect(w.zeilen.map((z) => z.status)).toEqual(["gedeckt"]);
  });
  it("R50 · titre expiré : Lücke si la Sperre est activée, sinon gedeckt ; dossier non lu : nicht beurteilbar, et la ville ne dit pas « alle deckbar »", async () => {
    expect(status(await stadt(() => offen(1, [quali(1, "SIPO", "2026-12-01")], SPERRE_SI)))).toEqual(["luecke"]); expect(status(await stadt(() => offen(1, [quali(1, "SIPO", "2026-12-01")])))).toEqual(["gedeckt"]);
    const m = await stadt(() => offen(1, [quali(1, "SIPO")], {})); expect(status(m)).toEqual(["nicht_beurteilbar"]); expect(m.fuer(H).kurz.unklar).toBe(1); expect(m.fuer(H, "A").baustelle.unklar).toBe(1);
  });
  it("D13 · trois postes, une personne : deux manquent", async () => {
    const m = await stadt(() => offen(3, [quali(1, "SIPO")])); expect(m.fuer(H).kurz).toMatchObject({ posten: 3, luecken: 1, fehlen: 2 }); expect(m.fuer(H, "A").baustelle.fehlen).toBe(2);
  });
  it("une source arrivée après la première lecture refait le calcul", async () => {
    let s = offen(1, [quali(1, "SIPO")], {}); const m = await stadt(() => s); expect(status(m)).toEqual(["nicht_beurteilbar"]); s = { ...s, ...DOSSIER }; expect(status(m)).toEqual(["gedeckt"]);
  });
  it("le dossier : une part non lue reste null ; rien lu : null", () => { expect(dokumenteAus({ qualis: [] })).toEqual({ maDokumente: null, dokumentTypen: null, schulungen: null, qualis: [] }); expect(dokumenteAus({})).toBe(null); expect(dokumenteAus(null)).toBe(null); });
});

describe("clé AUS et la ville", () => {
  it("absente ou en erreur : AUS ; le résultat d'hier, sans champ nouveau", async () => {
    expect(MACHBARKEIT_ECHT_SCHALTER).toBe("fix:planspiel_machbarkeit_echt_1222"); expect(machbarkeitEchtAn(() => { throw new Error("x"); })).toBe(false); expect(machbarkeitEchtAn(() => "an")).toBe(false);
    const m = await stadt(() => offen(1, [quali(1, "SIPO")]), false); expect(status(m)).toEqual(["nicht_beurteilbar"]); expect(Object.keys(m.fuer(H).kurz)).toEqual(["gelesen", "posten", "luecken", "baustellenMitLuecke"]); expect(m.fuer(H, "A").baustelle).not.toHaveProperty("fehlen");
  });
  it("les phrases de la ville : postes manquants, lignes non jugées ; AUS : la phrase d'hier", () => {
    const src = fs.readFileSync(new URL("../../../../../docs/planspiel-1215/plan/p8-baustellen.js", import.meta.url), "utf8");
    const von = (name) => { const i = src.indexOf(name), a = src.indexOf("${esc(`", i) + 6; let t = 0, j = a + 1; for (; j < src.length; j += 1) { if (src[j] === "`" && t === 0) break; if (src.startsWith("${", j)) t += 1; else if (src[j] === "}") t -= 1; else if (src[j] === "`") { /* imbriqué */ } } return src.slice(a, j + 1); };
    const kw = new Function("k", "m", `return ${von('data-bau-machbarkeit-kw="ok"')}`), m = { wo: "X" };
    expect(kw({ posten: 3, luecken: 1, baustellenMitLuecke: 1 }, m)).toBe("Machbarkeit dieser KW: 3 offene Posten, 1 nicht gedeckt auf 1 Baustelle (wie in X)."); expect(kw({ posten: 1, luecken: 0 }, m)).toBe("Machbarkeit dieser KW: 1 offener Posten, alle deckbar (wie in X).");
    expect(kw({ posten: 3, luecken: 1, fehlen: 2, unklar: 0, baustellenMitLuecke: 1 }, m)).toBe("Machbarkeit dieser KW: 3 offene Posten, 2 Posten nicht gedeckt auf 1 Baustelle (wie in X)."); expect(kw({ posten: 2, luecken: 0, fehlen: 0, unklar: 1 }, m)).toBe("Machbarkeit dieser KW: 2 offene Posten, 1 nicht beurteilbar (wie in X).");
    const bs = new Function("B", "NG", `return ${von('data-bau-machbarkeit="ok"')}`);
    expect(bs({ offen: 3, luecken: 1 })).toBe("3 offene Posten · 1 nicht gedeckt"); expect(bs({ offen: 1, luecken: 0 })).toBe("1 offener Posten · alle deckbar");
    expect(bs({ offen: 3, luecken: 1, fehlen: 2, unklar: 1 })).toBe("3 offene Posten · 2 Posten nicht gedeckt · 1 nicht beurteilbar"); expect(bs({ offen: 1, luecken: 0, fehlen: 0, unklar: 1 })).toBe("1 offener Posten · 1 nicht beurteilbar");
  });
});
