// C2 I154g (19.12.2026) · clé concept:v2_wochen_ordnung_1219 — l'ordre de `weeks` ne doit pas décider du verdict.
// Besoin remonté par I161 : KW52 avant KW51 → le lundi 21.12 change de verdict. Cause : motor.js garde la PREMIÈRE affectation
// fixe d'une personne et rouvre la suivante en conflit de repos (11 Std.) ; schichtenAusWochen suit l'ordre de `weeks`.
// Semaine fictive : P1 (m1) dimanche 20.12 22:00–06:00 (KW51) puis lundi 21.12 14:00–22:00 (KW52) : 8 Std. de repos.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { personalEingabeAusApp } from "../lesen/quellen.js";
import { schichtenAusWochen, V2_WOCHEN_ORDNUNG_SCHALTER, wochenOrdnungAn } from "../lesen/wocheLesen.js";
import { personalPruefen } from "../motor.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";

function kw(tag, monday, d, uhrzeit, titel) {
  const days = Array.from({ length: 7 }, () => ({}));
  days[d] = { uhrzeit };
  const titles = Array(7).fill(""); titles[d] = titel;
  const perDay = Array.from({ length: 7 }, () => ({})); perDay[d] = { gemeldet: "P1", funktion: "100 SI", maId: "m1" };
  return { tag, monday, blocks: [{ titles, days, soll: [{ funktion: "100 SI", anzahl: 1 }], pers: [{ perDay }] }] };
}
const KW51 = kw("KW51-2026", "2026-12-14T11:00:00.000Z", 6, "22:00-06:00", "A");   // dimanche 20.12
const KW52 = kw("KW52-2026", "2026-12-21T11:00:00.000Z", 0, "14:00-22:00", "B");   // lundi 21.12
const richter = {
  qualifikationFuer: (q, name, code, d, maId) => (maId === "m1" ? "ja" : "fehlt"),
  abwesenheitAm: () => null, schulungAm: () => null, maPlanbar: () => ({ planbar: true }),
};
const voll = { sd: { mitarbeiter: [{ id: "m1", name: "P1" }, { id: "m2", name: "P2" }] }, qualis: [], antraege: [], schulungen: [], maDokumente: [], dokumentTypen: [],
  verf: { m1: { "2026-12-20": "ja", "2026-12-21": "ja" }, m2: { "2026-12-20": "ja", "2026-12-21": "ja" } }, von: "2026-12-20", bis: "2026-12-21", richter };
const urteil = (weeks) => Object.fromEntries(personalPruefen(personalEingabeAusApp({ weeks, ...voll })).verdikte.map((v) => [v.engagementId, v.zustand]));
const MO = "KW52-2026|0|0", SO = "KW51-2026|0|6";

afterEach(() => schalterLeserSetzen(null));

describe("concept:v2_wochen_ordnung_1219 · AUS (défaut) = aujourd'hui, à l'octet", () => {
  it("lecteur strict : absente, \"aus\", \"AN\", true → AUS ; seul \"an\" allume", () => {
    expect(wochenOrdnungAn()).toBe(false);
    for (const v of ["aus", "AN", true, 1]) { schalterLeserSetzen(() => ({ [V2_WOCHEN_ORDNUNG_SCHALTER]: v })); expect(wochenOrdnungAn()).toBe(false); }
    schalterLeserSetzen(() => ({ [V2_WOCHEN_ORDNUNG_SCHALTER]: "an" })); expect(wochenOrdnungAn()).toBe(true);
  });
  it("AUS : les Schichten suivent l'ordre de `weeks` (même sortie qu'avant la clé)", () => {
    expect(schichtenAusWochen([KW52, KW51]).map((s) => s.datum)).toEqual(["2026-12-21", "2026-12-20"]);
    expect(JSON.stringify(schichtenAusWochen([KW52, KW51]))).toBe(JSON.stringify([...schichtenAusWochen([KW52]), ...schichtenAusWochen([KW51])]));
    expect(JSON.stringify(schichtenAusWochen([KW52, KW51]))).toBe(JSON.stringify(schichtenAusWochen([KW52, KW51], { chronologisch: false })));
  });
  it("le DÉFAUT reproduit (AUS) : KW52 avant KW51 change le verdict du lundi 21.12", () => {
    const vorwaerts = urteil([KW51, KW52]), rueckwaerts = urteil([KW52, KW51]);
    expect(vorwaerts[MO]).toBe("nicht_moeglich");
    expect(rueckwaerts[MO]).not.toBe("nicht_moeglich");
    expect(rueckwaerts).not.toEqual(vorwaerts);
    expect([vorwaerts, rueckwaerts]).toEqual([{ [SO]: "bereit", [MO]: "nicht_moeglich" }, { [SO]: "nicht_moeglich", [MO]: "bereit" }]);
  });
});

describe("concept:v2_wochen_ordnung_1219 · AN = même résultat quel que soit l'ordre", () => {
  it("les semaines sont lues par leur lundi : même sortie pour [KW51, KW52] et [KW52, KW51]", () => {
    schalterLeserSetzen(() => ({ [V2_WOCHEN_ORDNUNG_SCHALTER]: "an" }));
    expect(schichtenAusWochen([KW52, KW51]).map((s) => s.datum)).toEqual(["2026-12-20", "2026-12-21"]);
    expect(JSON.stringify(schichtenAusWochen([KW52, KW51]))).toBe(JSON.stringify(schichtenAusWochen([KW51, KW52])));
  });
  it("verdicts identiques dans les deux ordres, et égaux à l'ordre chronologique d'aujourd'hui (dimanche garde P1)", () => {
    const aus = urteil([KW51, KW52]);
    schalterLeserSetzen(() => ({ [V2_WOCHEN_ORDNUNG_SCHALTER]: "an" }));
    expect(urteil([KW52, KW51])).toEqual(urteil([KW51, KW52]));
    expect(urteil([KW52, KW51])).toEqual(aus);
    expect(urteil([KW52, KW51])[SO]).not.toBe("nicht_moeglich");
  });
  it("tri stable : à lundi égal, l'ordre d'arrivée ; une semaine sans lundi lisible ne casse rien", () => {
    schalterLeserSetzen(() => ({ [V2_WOCHEN_ORDNUNG_SCHALTER]: "an" }));
    const B2 = { ...KW51, tag: "KW51-bis" };
    expect(schichtenAusWochen([B2, KW51]).map((s) => s.engagementId)).toEqual(["KW51-bis|0|6", "KW51-2026|0|6"]);
    expect(schichtenAusWochen([{ tag: "x", monday: "kaputt", blocks: [] }, KW52, null, KW51]).map((s) => s.datum)).toEqual(["2026-12-20", "2026-12-21"]);
  });
  it("contre-épreuve : sans le tri (chronologisch: false), AN ne suffit pas — l'ordre inverse redonne le défaut", () => {
    schalterLeserSetzen(() => ({ [V2_WOCHEN_ORDNUNG_SCHALTER]: "an" }));
    expect(JSON.stringify(schichtenAusWochen([KW52, KW51], { chronologisch: false }))).not.toBe(JSON.stringify(schichtenAusWochen([KW51, KW52], { chronologisch: false })));
  });
  it("garde de paie : wocheLesen.js n'importe ni woche.js ni la paie (chemins cités, jamais ouverts)", () => {
    const src = readFileSync(new URL("../lesen/wocheLesen.js", import.meta.url), "utf8");
    const imp = [...src.matchAll(/from\s+"([^"]+)"/g)].map((m) => m[1]);
    expect(imp.filter((p) => /lohn|woche\.js$|vertretungQuelle|maLohnSicht/i.test(p))).toEqual([]);
  });
});
