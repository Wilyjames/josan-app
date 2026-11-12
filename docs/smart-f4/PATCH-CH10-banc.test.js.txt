// Banc du PATCH CH10 pour A.chef-lib — à poser en
// src/modules/erfahrung/__tests__/erfahrung-verbunden-lib.test.js avec docs/smart-f4/PATCH-CH10-lib.diff.
// ROUGE avant le patch (2 tests sur 5), VERT après. Monde inventé, aucun réseau.
import { describe, it, expect, afterEach } from "vitest";
import { lehreId } from "../../../lib/erfahrung/lehren.js";
import { verbundenFuer } from "../../../lib/smart/verbunden.js";
import { definitionVon, KETTEN_DEFINITIONEN } from "../../../lib/ketten/repository.js";
import { KETTE_BAUSTELLENENDE } from "../../../lib/ketten/baustellenende.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { SMART_ERFAHRUNG_VERBUNDEN, lektionSchritteFuerKontext } from "../verbundenLehren.js";

const lehre = (text, geltung) => ({ id: lehreId({ bereich: "ln", geltung, text }), text, bereich: "ln", geltung,
  aktion: "kontakt_unterschrift", quelle: { verlaufIds: ["v1"] }, am: "2026-11-01T08:00:00.000Z" });
const HIER = lehre("Vor dem Start klären, wer unterschreibt.", { kunde: "Kunde A (erfunden)" });
const FREMD = lehre("Andere Firma: Nachtkontakt anrufen.", { kunde: "Kunde B (erfunden)" });
const WOCHE = { tag: "2026-W46", monday: "2026-11-09",
  blocks: [{ titles: ["Baustelle A (erfunden)"], days: [{ kunde: "Kunde A (erfunden)", uhrzeit: "07:00" }], pers: [] }] };
const WELT = { jetzt: "2026-11-12T08:00:00.000Z", weeks: [WOCHE], lehren: [HIER, FREMD] };
const lektionen = () => verbundenFuer({ art: "baustelle", name: "Baustelle A (erfunden)" }, WELT, { profil: "teamleiter" })
  .gruppen.find((g) => g.titel === "Lektionen");

afterEach(() => _readFromFuerBank(null));

describe("CH10 · lib : Verbunden de la Baustelle juge sous le client du chantier", () => {
  it("AUS : comme hier, les deux leçons « vielleicht einschlägig »", () => {
    _readFromFuerBank({});
    const g = lektionen();
    expect(g.eintraege.every((e) => e.text === "Lektion vielleicht einschlägig")).toBe(true);
    expect(g.eintraege).toHaveLength(2);
  });
  it("EIN : la leçon du client « gilt hier », l'autre client sort", () => {
    _readFromFuerBank({ [SMART_ERFAHRUNG_VERBUNDEN]: "ein" });
    const g = lektionen();
    expect(g.eintraege).toHaveLength(1);
    expect(g.eintraege[0].text).toBe("Lektion gilt hier");
    expect(g.eintraege[0].namen).toContain(HIER.text);
  });
});

describe("CH10 · lib : la fin de chantier reçoit l'étape que la leçon exige", () => {
  const ctx = { baustelle: "Baustelle A (erfunden)", lektionSchritte: lektionSchritteFuerKontext([HIER], { kunde: "Kunde A (erfunden)" }, { an: true }) };
  it("avec le contexte : six étapes, la sixième chez le LN-Management", () => {
    const def = definitionVon(KETTE_BAUSTELLENENDE, ctx);
    expect(def.schritte.map((s) => s.code)).toContain("lektion_beachten_ln");
    expect(def.schritte.find((s) => s.code === "lektion_beachten_ln").traeger).toBe("lnb");
    expect(def.schritte).toHaveLength(6);
  });
  it("sans contexte, ou un code inconnu : la définition d'hier, la même instance", () => {
    expect(definitionVon(KETTE_BAUSTELLENENDE)).toBe(KETTEN_DEFINITIONEN[KETTE_BAUSTELLENENDE]);
    expect(definitionVon(KETTE_BAUSTELLENENDE, { lektionSchritte: [{ code: "plan_schreiben" }] })).toBe(KETTEN_DEFINITIONEN[KETTE_BAUSTELLENENDE]);
  });
  it("une autre chaîne ignore les étapes de leçon", () => {
    const autre = Object.keys(KETTEN_DEFINITIONEN).find((c) => c !== KETTE_BAUSTELLENENDE);
    expect(definitionVon(autre, ctx)).toBe(KETTEN_DEFINITIONEN[autre]);
  });
});
