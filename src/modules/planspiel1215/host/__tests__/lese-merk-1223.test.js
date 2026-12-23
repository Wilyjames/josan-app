// K2 · 23.12.2026 — la mémoire d'UN passage (host/leseMerk1223.js). Données inventées, aucun réseau.
import { describe, it, expect, vi } from "vitest";
import { leseMerkNeu } from "../leseMerk1223.js";
import { innenLesen } from "../innen.js";

const gemerkt = vi.hoisted(() => vi.fn(async () => ({ bild: { projekte: [] } })));
vi.mock("../wirtschaftLesen1222.js", async (orig) => ({ ...(await orig()), wirtschaftGemerkt: gemerkt }));

const zaehler = (wert) => { const f = vi.fn(async () => (typeof wert === "function" ? wert() : wert)); return f; };

describe("leseMerk1223", () => {
  it("la même lecture part une fois ; d'autres arguments, un autre plan : une autre lecture", async () => {
    const st = zaehler([1]), be = zaehler([2]), m = leseMerkNeu({ w1: { bestaetigungen: be }, w3: { statistik: st } }), weeks = [], b = { weeks, mitarbeiter: [] };
    await Promise.all([m.w3.statistik({ von: "a" }), m.w3.statistik({ von: "a" })]); await m.w3.statistik({ von: "a" }); expect(st).toHaveBeenCalledTimes(1);
    await m.w3.statistik({ von: "b" }); expect(st).toHaveBeenCalledTimes(2);
    await m.w1.bestaetigungen(b, ["ln"], "chefin"); await m.w1.bestaetigungen({ ...b, fahrten: [] }, ["ln"], "chefin"); expect(be).toHaveBeenCalledTimes(1);
    await m.w1.bestaetigungen({ ...b, weeks: [] }, ["ln"], "chefin"); expect(be).toHaveBeenCalledTimes(2);
    await m.w1.bestaetigungen(b, ["plan"], "chefin"); await m.w1.bestaetigungen(b, ["ln"], "lnb"); expect(be).toHaveBeenCalledTimes(4);   // un autre droit ne reçoit jamais la réponse d'un autre
  });
  it("« Plan envoyé ou non » : une fois par plan et par liste de personnes", async () => {
    const f = zaehler([]), m = leseMerkNeu({ w1: {}, w3: {}, plan: { planVersand: f } }), weeks = [], mitarbeiter = [];
    await m.plan.planVersand({ weeks, mitarbeiter }); await m.plan.planVersand({ weeks, mitarbeiter, sperren: [] }); expect(f).toHaveBeenCalledTimes(1);
    await m.plan.planVersand({ weeks, mitarbeiter: [] }); await m.plan.planVersand({ weeks: [], mitarbeiter }); expect(f).toHaveBeenCalledTimes(3);
  });
  it("un échec et un « nicht gelesen » ne sont pas gardés", async () => {
    let n = 0; const f = vi.fn(async () => { n += 1; if (n === 1) throw new Error("Netz"); return n === 2 ? null : ["da"]; }), m = leseMerkNeu({ w1: {}, w3: { konten: f } });
    await expect(m.w3.konten()).rejects.toThrow("Netz"); expect(await m.w3.konten()).toBe(null); expect(await m.w3.konten()).toEqual(["da"]); expect(await m.w3.konten()).toEqual(["da"]); expect(f).toHaveBeenCalledTimes(3);
  });
  it("le passage suivant relit tout", async () => {
    let wert = ["alt"]; const f = zaehler(() => wert), eins = leseMerkNeu({ w1: {}, w3: { projekte: f } }); expect(await eins.w3.projekte()).toEqual(["alt"]);
    wert = ["neu"]; expect(await leseMerkNeu({ w1: {}, w3: { projekte: f } }).w3.projekte()).toEqual(["neu"]);
  });
  it("innenLesen : la même maison une fois avec la mémoire, à chaque fois sans elle, avec le même résultat", async () => {
    const jeLaden = vi.fn(async (_d, basis) => ({ ...basis, uebersicht: { fahrzeuge: [], zuordnungen: [] } })), quellen = { baustellen: [], mitarbeiter: [], quellenAm: {} };
    const an = (k) => k === "planspiel:innen_fuhrpark_1218", o = { profil: "chefin", heute: "2026-12-23", q: {}, quellen, an, jeLaden }, ref = { domaene: "fuhrpark" }, merk = leseMerkNeu({ w1: {}, w3: {} });
    const a = await innenLesen(ref, o), b = await innenLesen(ref, o); expect(jeLaden).toHaveBeenCalledTimes(2); expect(b).toEqual(a);
    const c = await innenLesen(ref, { ...o, merk }), d = await innenLesen({ domaene: "fuhrpark" }, { ...o, merk }); expect(jeLaden).toHaveBeenCalledTimes(3); expect(c.art).toBe("innen"); expect(c).toEqual(a); expect(d).toBe(c);
    await innenLesen(ref, { ...o, merk, profil: "fuhrpark" }); expect(jeLaden).toHaveBeenCalledTimes(4);
  });
  it("en direct, le bilan Wirtschaft est relu à chaque passage : la mémoire du jour ne sert pas", async () => {
    await leseMerkNeu().w3.wirtschaft({ heute: "2026-12-23", kosten: true }); expect(gemerkt).toHaveBeenCalledWith({ heute: "2026-12-23", kosten: true, neu: true });
  });
  it("les heures des projets : une lecture pour la maison Projekte et les chantiers ; le même contenu lu à part (Wirtschaft) devient le même objet, un autre contenu jamais", async () => {
    const lesung = () => ({ weeks: [{ tag: "KW52" }], projekte: [{ id: "p1" }], kataloge: { K: {} }, nachtraege: [] }), projekte = zaehler(lesung), stunden = vi.fn(async (_b, _r, _p, lesen) => [(await lesen(null)).projekte]);
    const m = leseMerkNeu({ w1: { projektStunden: stunden }, w3: { projekte } }), w = await m.w3.projekte(null), b = { weeks: [], mitarbeiter: [] };
    expect((await m.w1.projektStunden(b, ["projekte"], "chefin"))[0]).toBe(w.projekte); expect(projekte).toHaveBeenCalledTimes(1);
    const x = lesung(); expect(m.gleich("weeks", x.weeks)).toBe(w.weeks); expect(m.gleich("projekte", x.projekte)).toBe(w.projekte);
    const anders = [{ tag: "KW52", neu: 1 }]; expect(m.gleich("weeks", anders)).toBe(anders); expect(m.gleich("weeks", lesung().weeks)).toBe(w.weeks); expect(m.gleich("weeks", null)).toBe(null);
    expect(leseMerkNeu({ w1: {}, w3: {} }).gleich("weeks", x.weeks)).toBe(x.weeks);   // le passage suivant ne connaît rien de celui-ci
  });
});
