// JUMEAU-1 · 24.12.2026 — « la personne a ouvert son plan » côté app : l'envoi (clé, vue empruntée, une fois par heure) et la phrase de la ville. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server"; import { createElement } from "react";
import { PlanGeoeffnetHinweis, planGeoeffnetMelden, planGeoeffnetVergessen, planGeoeffnetAn, wocheVon, PLAN_GEOEFFNET } from "../planGeoeffnet1224.js";
import { anschlussBauen } from "../../planspielFassung/direkt/anschluss/dinge.js";

const W = "21.12-27.12.26", AN = () => true, AUS = () => false;
beforeEach(() => planGeoeffnetVergessen());

describe("planGeoeffnetMelden", () => {
  it("clé éteinte, vue empruntée, démo, sans compte ou sans semaine : rien ne part", async () => {
    const rufe = [], ruf = async (t) => { rufe.push(t); return { data: {} }; };
    expect(planGeoeffnetAn((k) => k === PLAN_GEOEFFNET)).toBe(true); expect(planGeoeffnetAn(() => "an")).toBe(false); expect(planGeoeffnetAn(() => { throw new Error("x"); })).toBe(false);
    for (const o of [{ an: AUS }, { nurLesen: true }, { demo: true }, { meId: "" }, { tag: "" }]) expect(await planGeoeffnetMelden({ tag: W, meId: "MA-1", an: AN, demo: false, ruf, ...o })).toBe(false);
    expect(rufe).toEqual([]);
  });
  it("part une fois, puis au plus une fois par heure, par compte et par semaine ; un envoi tombé repart", async () => {
    const rufe = [], ruf = async (t) => { rufe.push(t); return { data: {} }; }, o = { tag: W, meId: "MA-1", an: AN, demo: false, ruf };
    expect(await planGeoeffnetMelden({ ...o, jetzt: 1000 })).toBe(true);
    expect(await planGeoeffnetMelden({ ...o, jetzt: 1000 + 59 * 60000 })).toBe(false);
    expect(await planGeoeffnetMelden({ ...o, jetzt: 1000 + 61 * 60000 })).toBe(true);
    expect(await planGeoeffnetMelden({ ...o, meId: "MA-2", jetzt: 2000 })).toBe(true);
    expect(await planGeoeffnetMelden({ ...o, tag: "28.12-03.01.27", jetzt: 2000 })).toBe(true);
    expect(rufe).toEqual([W, W, W, "28.12-03.01.27"]);
    planGeoeffnetVergessen();
    expect(await planGeoeffnetMelden({ ...o, jetzt: 5, ruf: async () => ({ error: { code: "42501" } }) })).toBe(false);
    expect(await planGeoeffnetMelden({ ...o, jetzt: 6, ruf: async () => { throw new Error("netz"); } })).toBe(false);
    expect(await planGeoeffnetMelden({ ...o, jetzt: 7 })).toBe(true);
  });
  it("wocheVon : la semaine où tombe le jour, aussi à cheval sur le Nouvel An ; sinon rien", () => {
    const weeks = [{ tag: W }, { tag: "28.12-03.01.27" }, { tag: "pas une semaine" }, null];
    expect(wocheVon(weeks, new Date("2026-12-24T10:00:00Z"))).toBe(W);
    expect(wocheVon(weeks, new Date("2027-01-02T10:00:00Z"))).toBe("28.12-03.01.27");
    expect(wocheVon(weeks, new Date("2027-01-05T10:00:00Z"))).toBe(""); expect(wocheVon(null)).toBe("");
  });
});

describe("la ville : la ligne « Plan geöffnet » de chaque personne", () => {
  const tage = (n) => Array.from({ length: 7 }, (_, d) => (d === 2 ? n : ""));
  const week = (tag, monday) => ({ tag, monday, blocks: [{ titles: tage("Musterhalle"), days: Array.from({ length: 7 }, () => ({})), pers: [{ perDay: Array.from({ length: 7 }, (_, d) => (d === 2 ? { gemeldet: "Anna Beispiel", maId: "MA-1" } : {})) }, { perDay: Array.from({ length: 7 }, (_, d) => (d === 2 ? { gemeldet: "Bert Muster", maId: "MA-2" } : {})) }] }] });
  const e = (stand, geoeffnet) => ({ weeks: [week("14.12-20.12.26", "2026-12-14"), week(W, "2026-12-21"), week("28.12-03.01.27", "2026-12-28")], mitarbeiter: [{ id: "MA-1", name: "Anna Beispiel" }, { id: "MA-2", name: "Bert Muster" }], heute: "2026-12-24", montag: "2026-12-21", profil: "einsatzleiter", stand: { geoeffnet: stand }, geoeffnet });
  const zeilen = (a, id) => (a.zeilen[`mitarbeiter:${id}`] || []).filter((z) => z.k === "geoeffnet").map((z) => z.text);
  it("lu : l'heure de la première et de la dernière ouverture ; lu et sans ligne : « noch nicht geöffnet » ; une semaine passée : pas de ligne", () => {
    const a = anschlussBauen(e("da", [{ tag: W, mitarbeiterId: "MA-1", erstAm: "2026-12-21T05:10:00Z", zuletztAm: "2026-12-24T06:12:00Z", anzahl: 4 }, { tag: "28.12-03.01.27", mitarbeiterId: "MA-1", erstAm: "2026-12-24T06:12:00Z", zuletztAm: "2026-12-24T06:12:00Z", anzahl: 1 }, { tag: "14.12-20.12.26", mitarbeiterId: "MA-2", erstAm: "2026-12-14T05:00:00Z", zuletztAm: "2026-12-14T05:00:00Z", anzahl: 1 }]));
    expect(zeilen(a, "MA-1")).toEqual(["Diese Woche: zuerst am 21.12. um 06:10 Uhr, zuletzt am 24.12. um 07:12 Uhr.", "Woche ab 28.12.: am 24.12. um 07:12 Uhr."]);
    expect(zeilen(a, "MA-2")).toEqual(["Diese Woche: noch nicht geöffnet.", "Woche ab 28.12.: noch nicht geöffnet."]);
    expect(a.luecken.some((l) => /geöffnet/.test(l.was))).toBe(false);
  });
  it("clé éteinte ou profil sans le droit (aus) : pas une ligne, pas un mot ; lecture tombée : nommée, jamais « noch nicht geöffnet »", () => {
    const aus = anschlussBauen(e("aus", null));
    expect(zeilen(aus, "MA-1")).toEqual([]); expect(aus.luecken.some((l) => /geöffnet/.test(l.was))).toBe(false);
    expect(zeilen(anschlussBauen(e("da", undefined)), "MA-1")).toEqual([]);
    const weg = anschlussBauen(e("nicht", null));
    expect(zeilen(weg, "MA-1")).toEqual([]); expect(weg.luecken.filter((l) => /geöffnet/.test(l.was))).toEqual([{ haus: "mitarbeiter", was: "Wann der Plan geöffnet wurde", zu: false }]);
  });
});

describe("la phrase pour la personne", () => {
  it("clé éteinte : rien ; le fichier de l'écran Woche la monte sous la semaine", async () => {
    expect(renderToStaticMarkup(createElement(PlanGeoeffnetHinweis))).toBe("");
    const fs = await import("node:fs"), plan = fs.readFileSync("src/modules/maDesign2/plan/Plan.jsx", "utf8");
    expect(plan).toMatch(/<PlanGeoeffnetHinweis \/>/);
    expect(fs.readFileSync("src/modules/ma-design/planGeoeffnet1224.js", "utf8")).toMatch(/Das Büro sieht, wann du deinen Plan geöffnet hast\./);
  });
});
