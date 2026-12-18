// V2-RACCORD LOT 4b — juges sans paie : les cas d'équivalence (attendus explicites), la table recopiée, la pureté.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { qualifikationAm, abwesendAm, inSchulungAm, RICHTER_OHNE_LOHN, FUNKTION_SCHEIN, NICHT_GELESEN } from "../index.js";
import { QUALI_FAELLE, ABWESEND_FAELLE, SCHULUNG_FAELLE, tagWert } from "./_faelle.js";
import { reinheit } from "../../../kern/__tests__/reinheit.js";

const R = process.cwd();
describe("① qualifikationAm — cas d'équivalence", () => {
  it("au moins 30 cas au total", () => expect(QUALI_FAELLE.length + ABWESEND_FAELLE.length).toBeGreaterThanOrEqual(30));
  for (const f of QUALI_FAELLE) it(`${f.id} · ${f.warum}`, () => {
    expect(qualifikationAm(f.person, f.qualis, f.funktion, tagWert(f.tag))).toBe(f.erwartet);
    const alt = RICHTER_OHNE_LOHN.qualifikationFuer(f.qualis, f.person.name, f.funktion, tagWert(f.tag), f.person.id);   // forme injectée
    expect(alt).toBe(f.erwartet === NICHT_GELESEN ? "ungelesen" : f.erwartet);
  });
});

describe("② abwesendAm — cas d'équivalence, jamais de motif", () => {
  for (const f of ABWESEND_FAELLE) it(`${f.id} · ${f.warum}`, () => {
    const r = abwesendAm(f.person, f.antraege, tagWert(f.tag));
    expect(r).toBe(f.erwartet);
    const o = RICHTER_OHNE_LOHN.abwesenheitAm({ antraege: f.antraege }, f.person, tagWert(f.tag));
    expect(!!o).toBe(f.erwartet === true);
    if (o) expect(Object.keys(o)).toEqual(["abwesend"]);
  });
});

describe("②b inSchulungAm — cas d'équivalence", () => {
  for (const f of SCHULUNG_FAELLE) it(`${f.id} · ${f.warum}`, () => {
    expect(inSchulungAm(f.person, f.schulungen, tagWert(f.tag))).toBe(f.erwartet);
    expect(!!RICHTER_OHNE_LOHN.schulungAm({ schulungen: f.schulungen }, f.person, tagWert(f.tag))).toBe(f.erwartet === true);
  });
});

describe("③ gardes", () => {
  it("FUNKTION_SCHEIN = la table de lib/planungsAssistent.js (texte lu, jamais importé)", () => {
    const t = readFileSync(join(R, "src/lib/planungsAssistent.js"), "utf8");
    const bloc = t.slice(t.indexOf("export const FUNKTION_SCHEIN = {"), t.indexOf("};", t.indexOf("export const FUNKTION_SCHEIN = {")));
    const quelle = Object.fromEntries([...bloc.matchAll(/^\s*"(\d+)":\s*\[([^\]]*)\]/gm)].map(([, k, v]) => [k, [...v.matchAll(/"([^"]*)"/g)].map((m) => m[1])]));
    expect(Object.keys(quelle).length).toBeGreaterThan(10);
    expect({ ...FUNKTION_SCHEIN }).toEqual(quelle);
  });
  it("sans paie, même transitivement ; n'importe ni les anciens juges ni leurs modules", () => {
    const PAIE = /(^|\/)(lohn[^/]*|lohnsaetze[^/]*)\.(m?jsx?)$|\/src\/lib\/lohn|\/src\/modules\/lohn\/|AbwesenheitenView\.jsx$|\/woche\.js$|vertretungQuelle\.js$/;
    const d = reinheit(join(R, "src/modules/v2/anschluss/juges/index.js")).dateien;
    expect(d.filter((x) => PAIE.test(x))).toEqual([]);
    expect(d.filter((x) => /planungsAssistent\.js$|einsatzsteuerung\/logic\.js$/.test(x))).toEqual([]);
  });
});
