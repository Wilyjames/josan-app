// M3 c3ox (29.11) · relevé #12 — UNTERKUNFT-POSTFACH : le `datum` d'une « Buchung offen » est le JOUR DE BERLIN de
// `e.entschiedenAm || e.ts` (hier : le jour UTC — une décision du 1er à 00:30 se rangeait dans le mois d'avant).
// `gemeinsam/postfachLogik.js` (inchangé) trie sur ce `datum` (l.71) et groupe par mois (l.74).
// Les autres champs lus par `tag` (von, bis, faelligAm, heuteIso) sont des JOURS : inchangés.
// ROUGE sur 3cfd9a20df, VERT avec le correctif.
import { describe, it, expect } from "vitest";
import { buchungenQuelle } from "../unterkunftPostfach.js";
import { postfach } from "../../gemeinsam/postfachLogik.js";

const ent = (id, x = {}) => ({ id, wahl: "unterkunft", mitarbeiterName: "MA " + id, baustelle: "B1", von: "2026-12-10", ...x });
const quelle = (liste) => buchungenQuelle(liste, { heuteIso: "2026-12-01" });
const datumVon = (x) => quelle([ent("e1", x)]).eintraege[0].datum;
const monate = (liste) => postfach([quelle(liste)], { heuteIso: "2026-12-01" }).nachZeitraum.map((m) => [m.monat, m.eintraege.map((e) => e.id)]);

describe("Unterkunft-Postfach · Buchung offen · le jour de Berlin de la décision", () => {
  it("hiver : le 1er à 00:30 à Berlin (23:30Z la veille) → le 1er, rangé dans le BON mois", () => {
    expect(datumVon({ entschiedenAm: "2026-11-30T23:30:00Z" })).toBe("2026-12-01");
    expect(monate([ent("e1", { entschiedenAm: "2026-11-30T23:30:00Z" })])).toEqual([["2026-12", ["buchung:e1"]]]);
  });
  it("été : le 1er à 01:30 à Berlin (23:30Z la veille) → le 1er, rangé dans le BON mois (repli sur ts)", () => {
    expect(datumVon({ ts: "2026-07-31T23:30:00Z" })).toBe("2026-08-01");
    expect(monate([ent("e1", { ts: "2026-07-31T23:30:00Z" })])).toEqual([["2026-08", ["buchung:e1"]]]);
  });
  it("bascule du 25.10.2026 : 00:30 CEST le 25 et 00:30 CET le 26", () => {
    expect(datumVon({ entschiedenAm: "2026-10-24T22:30:00Z" })).toBe("2026-10-25");
    expect(datumVon({ entschiedenAm: "2026-10-25T23:30:00Z" })).toBe("2026-10-26");
    expect(datumVon({ entschiedenAm: "2026-10-25T12:00:00Z" })).toBe("2026-10-25");
  });
  it("un instant sans fuseau se lit en UTC", () => {
    expect(datumVon({ entschiedenAm: "2026-11-30T23:30:00" })).toBe("2026-12-01");
    expect(datumVon({ entschiedenAm: "2026-11-30T10:00:00" })).toBe("2026-11-30");
  });
  it("un jour seul reste ce jour ; von (frist, zeitraum) inchangé", () => {
    const e = quelle([ent("e1", { entschiedenAm: "2026-11-30", ts: "2026-11-30T23:30:00Z" })]).eintraege[0];
    expect(e.datum).toBe("2026-11-30");
    expect(e.frist).toBe("2026-12-10");
    expect(e.zeitraum).toBe("2026-12");
    expect(monate([ent("e1", { entschiedenAm: "2026-12-01" })])).toEqual([["2026-12", ["buchung:e1"]]]);
  });
  it("un illisible donne null, rangé « ohne Datum » ; repli sur ts si entschiedenAm est illisible", () => {
    expect(datumVon({ entschiedenAm: "kaputt", ts: "kaputt" })).toBe(null);
    expect(datumVon({})).toBe(null);
    expect(datumVon({ entschiedenAm: "kaputt", ts: "2026-11-30T23:30:00Z" })).toBe("2026-12-01");
    expect(monate([ent("e1", { entschiedenAm: "kaputt" })])).toEqual([["ohne Datum", ["buchung:e1"]]]);
  });
  it("tri (même Frist) : la décision du 01.12 à 00:30 passe AVANT celle du 30.11 à midi (le plus récent d'abord)", () => {
    const liste = [ent("b", { entschiedenAm: "2026-11-30T12:00:00Z" }), ent("a", { entschiedenAm: "2026-11-30T23:30:00Z" })];
    const pf = postfach([quelle(liste)], { heuteIso: "2026-12-01" });
    expect(pf.zuErledigen.map((e) => [e.id, e.datum])).toEqual([["buchung:a", "2026-12-01"], ["buchung:b", "2026-11-30"]]);
    expect(monate(liste)).toEqual([["2026-12", ["buchung:a"]], ["2026-11", ["buchung:b"]]]);
  });
});
