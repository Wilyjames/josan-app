// ============================================================
//  HOTFIX 20.12. · fix:planspiel_max_ohne_projekte_1220 (ordre n°68) — banc.
//   ① la clé : seul « an » allume ;
//   ② AUS : les plans et le rendu d'avant, à l'octet (mêmes plans, même HTML) ;
//   ③ AN : « Alles auf Maximum » et « <Bereich>: auf Maximum » ne touchent jamais Projekte (aperçu ET pose), la paie reste exclue ;
//   ④ AN : « Alle Ketten auf Maximum » ne monte pas une Kette qui compte un Ablauf de Projekte ; la paie reste exclue ;
//   ⑤ un Ablauf de Projekte se règle toujours seul (Geschäftsführung seule, serveur d'accord).
//  DONNÉES INVENTÉES, aucun nom.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import Pupitre from "../Pupitre.jsx";
import MotorPult from "../MotorPult.jsx";
import { maximumPlanFuer, planAnwenden, einzelPlan, darfRegeln, PROJEKTE_DOMAENE } from "../regeln.js";
import { kettenZeilen, kettenMaximumPlan, kettenAnwenden } from "../motor.js";
import { pupitreLesen, DOMAENEN } from "../../../lesen/pupitre.js";
import GEN from "../../../lesen/pupitre.gen.json";
import { MAX_OHNE_PROJEKTE_SCHALTER, maxOhneProjekteAn } from "../../schalter.js";

vi.setConfig({ testTimeout: 120000 });
const AN = { "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", "vernetzung:ereignis_1217": "an", "vernetzung:kette_1217": "an", ...Object.fromEntries(DOMAENEN.map((d) => [`vernetzung:wirkung_${d}_1217`, "an"])) };
const lesen = (darf = true) => pupitreLesen({ gen: GEN, karte: AN, ablaufStufen: { stufen: {}, darf }, autopilot: { plan: 2, verw: 4, res: 5 }, auftraege: [] });
const alle = (p) => p.domaenen.flatMap((d) => d.ablaeufe);
const projekteIds = (p) => new Set(p.domaenen.filter((d) => d.id === PROJEKTE_DOMAENE).flatMap((d) => d.ablaeufe.map((a) => a.id)));

describe("① la clé", () => {
  it("seul « an » allume ; illisible ou absente = AUS", () => {
    expect(MAX_OHNE_PROJEKTE_SCHALTER).toBe("fix:planspiel_max_ohne_projekte_1220");
    expect(maxOhneProjekteAn(() => false)).toBe(false);
    expect(maxOhneProjekteAn(() => "an")).toBe(false);
    expect(maxOhneProjekteAn(() => { throw new Error("x"); })).toBe(false);
    expect(maxOhneProjekteAn((k) => k === MAX_OHNE_PROJEKTE_SCHALTER)).toBe(true);
  });
});

describe("② clé AUS : tout comme avant", () => {
  const p = lesen();
  it("la banque de test a bien des Abläufe de Projekte sous leur plafond (sinon le banc ne prouve rien)", () => {
    const ids = projekteIds(p);
    expect(ids.size).toBeGreaterThan(0);
    expect([...ids].some((id) => alle(p).find((a) => a.id === id).amMaximum === false)).toBe(true);
  });
  it("plans : sans 3e argument ou avec false = le plan d'avant, Projekte compris", () => {
    for (const d of [null, "projekte", "plan"]) {
      const avant = maximumPlanFuer(p, d);
      expect(maximumPlanFuer(p, d, false)).toEqual(avant);
      expect(maximumPlanFuer(p, d, undefined)).toEqual(avant);
    }
    const ids = projekteIds(p);
    expect(maximumPlanFuer(p, null).ablaeufe.some((x) => ids.has(x.id))).toBe(true);
  });
  it("Ketten : lignes et plan d'avant, sans champ de plus", () => {
    const ketten = { "kette:a": [{ id: "a1", titel: "A", paie: false, von: [] }], "kette:b": [{ id: "b1", titel: "B", paie: false, von: [] }] };
    const pult = { domaenen: [{ id: "projekte", ablaeufe: [{ id: "b1", eigen: { stufe: 1, quelle: "kette" } }] }] };
    const z = kettenZeilen(pult, ketten);
    expect(z.every((x) => !("projekte" in x))).toBe(true);
    expect(kettenMaximumPlan(z).ketten.map((k) => k.id)).toEqual(["kette:a", "kette:b"]);
    expect(kettenMaximumPlan(z, false)).toEqual(kettenMaximumPlan(z));
  });
  it("rendu : même HTML sans porte, avec la porte à AUS ; les textes d'avant", () => {
    const sans = r(h(Pupitre, { start: p, profil: "chefin", regelnAn: () => true, motorAn: () => true }));
    const aus = r(h(Pupitre, { start: p, profil: "chefin", regelnAn: () => true, motorAn: () => true, maxOhneProjekteGate: () => false }));
    expect(aus).toBe(sans);
    expect(aus).toContain("Alles auf Maximum (außer Lohn)");
    expect(aus).not.toContain("Lohn und Projekte");
  });
});

describe("③ clé AN : Alles auf Maximum / Bereich auf Maximum", () => {
  const p = lesen();
  const ids = projekteIds(p);
  it("aperçu et pose : aucun Ablauf de Projekte, aucun Bereich Projekte ; la paie reste exclue", () => {
    const m = maximumPlanFuer(p, null, true);
    expect(m.ablaeufe.some((x) => ids.has(x.id) || x.domaene === "projekte")).toBe(false);
    expect(m.bereiche.some((b) => b.domaene === "projekte")).toBe(false);
    const paie = new Set(alle(p).filter((a) => a.paie).map((a) => a.id));
    expect(m.ablaeufe.some((x) => paie.has(x.id))).toBe(false);
    // le reste est celui d'avant, moins Projekte
    const avant = maximumPlanFuer(p, null);
    expect(m.ablaeufe).toEqual(avant.ablaeufe.filter((x) => !ids.has(x.id)));
    expect(m.bereiche).toEqual(avant.bereiche);
    expect(m.ablaeufe.length).toBeGreaterThan(0);
  });
  it("le bouton du Bereich Projekte : plan vide", () => {
    expect(maximumPlanFuer(p, "projekte", true)).toEqual({ bereiche: [], ablaeufe: [] });
  });
  it("la pose n'envoie jamais un Ablauf de Projekte aux portes", async () => {
    const porten = { bereich: vi.fn(async () => ({ gesetzt: 1 })), ablauf: vi.fn(async () => ({ gesetzt: 1 })) };
    const res = await planAnwenden(maximumPlanFuer(p, null, true), "Chefin: Maximum", porten);
    expect(res.fehler).toBe(null);
    expect(porten.ablauf.mock.calls.length).toBeGreaterThan(0);
    expect(porten.ablauf.mock.calls.some((c) => ids.has(c[0].ablauf))).toBe(false);
    expect(porten.bereich.mock.calls.some((c) => c[0].bereich === "projekte")).toBe(false);
  });
  it("rendu : « außer Lohn und Projekte »", () => {
    const html = r(h(Pupitre, { start: p, profil: "chefin", regelnAn: () => true, maxOhneProjekteGate: () => true }));
    expect(html).toContain("Alles auf Maximum (außer Lohn und Projekte)");
    expect(html).not.toContain("Alles auf Maximum (außer Lohn)");
  });
});

describe("④ clé AN : Alle Ketten auf Maximum", () => {
  const ketten = {
    "kette:a": [{ id: "a1", titel: "Kette A", paie: false, von: [] }, { id: "a2", titel: "A zwei", paie: false, von: ["a1"] }],
    "kette:p": [{ id: "p1", titel: "Kette P", paie: false, von: [] }, { id: "q1", titel: "Q", paie: false, von: ["p1"] }],
    "kette:b": [{ id: "b1", titel: "Kette B", paie: false, von: [] }, { id: "b2", titel: "B Lohn", paie: true, von: ["b1"] }],
    "kette:l": [{ id: "l1", titel: "Nur Lohn", paie: true, von: [] }],
  };
  const pult = { darf: true, domaenen: [{ id: "plan", ablaeufe: [{ id: "a1" }, { id: "a2" }, { id: "b1" }] }, { id: "projekte", ablaeufe: [{ id: "q1" }] }] };
  it("la Kette qui compte un Ablauf de Projekte n'est pas montée ; la paie reste exclue", () => {
    const z = kettenZeilen(pult, ketten, true);
    expect(z.map((x) => [x.id, x.projekte])).toEqual([["kette:a", 0], ["kette:b", 0], ["kette:p", 1]]);
    expect(kettenMaximumPlan(z, true).ketten.map((k) => k.id)).toEqual(["kette:a", "kette:b"]);
    expect(kettenMaximumPlan(z).ketten.map((k) => k.id)).toEqual(["kette:a", "kette:b", "kette:p"]);   // tri par titre : A, B, P
  });
  it("la pose n'envoie pas la Kette de Projekte", async () => {
    const z = kettenZeilen(pult, ketten, true);
    const porten = { kette: vi.fn(async () => ({ gesetzt: 4 })) };
    const res = await kettenAnwenden(kettenMaximumPlan(z, true), "Chefin: Maximum", porten);
    expect(res.fehler).toBe(null);
    expect(porten.kette.mock.calls.map((c) => c[0].kette)).toEqual(["kette:a", "kette:b"]);
  });
  it("rendu du MotorPult : porte AN ou AUS, le bouton est là", () => {
    // 22.12 (C2-GARDES-RETRAIT-4, point 5) : règles d'écran du Planspiel retirées (select, px, tailles, #000, heures).
    const p = lesen();
    for (const ohne of [false, true]) {
      const html = r(h(MotorPult, { pult: { ...p, netzVerlauf: null }, profil: "chefin", porten: {}, neuLesen: async () => {}, ohneProjekte: ohne }));
      expect(html).toContain("Alle Ketten auf Maximum");
    }
  });
});

describe("⑤ un Ablauf de Projekte reste réglable seul, Geschäftsführung seule", () => {
  it("einzelPlan accepte un Ablauf de Projekte ; seule la Geschäftsführung avec le serveur d'accord règle", () => {
    const p = lesen();
    const a = alle(p).find((x) => projekteIds(p).has(x.id) && x.amMaximum === false);
    expect(a).toBeTruthy();
    const plan = einzelPlan(a, 1);
    expect(plan === null || plan.ablaeufe[0].id === a.id).toBe(true);
    expect(darfRegeln(p, "chefin")).toBe(true);
    for (const profil of ["master", "teamleiter", "projektmanager"]) expect(darfRegeln(p, profil)).toBe(false);
    expect(darfRegeln(lesen(false), "chefin")).toBe(false);
  });
});
