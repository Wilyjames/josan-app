// C2-NICHT-GELESEN P11 (22.12.2026) — fix:planspiel_plan_stand_1222 : dans la ville, chaque Schicht dit « veröffentlichter Plan »,
// « Planentwurf », « Annahme » ou « nicht gelesen », et sa fiche montre les quatre dates. Monde inventé, aucune lecture vraie.
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
vi.mock("../../../../lib/storage.js", async (o) => ({ ...(await o()), sGetStand: async () => ({ gefallen: true }), sGet: async () => null }));
import { planStandQuellen, planVersandFlach, faktDatenFlach, PLAN_STAND_SCHALTER } from "../planStand1222.js";
import { innenW1Modell1222 } from "../innenW1Modell1222.js";
import { INNEN_MODELL_SCHALTER } from "../innenW1Lesen1222.js";
import { planStandDazu } from "../../lesen/innen/modell1222/domaenen/_planStand1222.js";
import { zumZeichnen } from "../../lesen/innen/modell1222/uebernehmen.js";
import { Fiche } from "../../lesen/innen/modell1222/bild/Fiche.jsx";
import { GELESEN, HEUTE, MO, WEEKS, BUERO_SICHTEN } from "../../lesen/innen/modell1222/domaenen/__tests__/_welt.js";
import { namensSchluessel } from "../../../../lib/format.js";

const AUS = (k) => k === INNEN_MODELL_SCHALTER, AN = (k) => AUS(k) || k === PLAN_STAND_SCHALTER;
const leer = async () => null, LESEN = { bestaetigungen: leer, durchfuehrung: leer, lnStaende: leer, lnDigital: leer, sperren: leer, kontoMa: leer };
const DATEN = { durch: [{ montag: MO, bi: 0, d: 0, am: "2026-12-14T15:10:00.000Z" }], ln: [{ montag: MO, bi: 0, d: 0, am: "2026-12-14T17:00:00.000Z", geprueft: null }] };
const planLesen = (versand, daten = DATEN) => ({ planVersand: async () => versand, faktDaten: async () => daten });
const GANZ = [{ montag: MO, gesendet: true, offen: [] }];
const bau = (an, versand, { daten, rechte = BUERO_SICHTEN, gelesen = GELESEN } = {}) => innenW1Modell1222({ domaene: "wochenplan" }, { titel: "Wochenplan", objekte: [] }, gelesen,
  { rechte, profil: "chefin", heute: HEUTE, an, lesen: LESEN, darf: async () => ({ plan: true, bestaetigung: true, durchfuehrung: true, ln_anforderung: true, ln: true }), planLesen: planLesen(versand, daten) }).then((r) => r.modell1222);
const S = (M, bi, d) => M.objekte.find((o) => o.id === `schicht:${MO}:${bi}-${d}`), plan = (o) => o.bedingungen.find((b) => b.id === "plan") || null;

describe("l'état du plan sur chaque Schicht", () => {
  it("clé AUS : pas une lecture, le modèle d'hier à l'octet", async () => {
    const l = { planVersand: vi.fn(), faktDaten: vi.fn() }, b = { ...GELESEN };
    expect(await planStandQuellen("wochenplan", b, { rechte: BUERO_SICHTEN, an: AUS, lesen: l })).toBe(b);
    expect(l.planVersand).not.toHaveBeenCalled(); expect(l.faktDaten).not.toHaveBeenCalled();
    const M = await bau(AUS, GANZ); expect(JSON.stringify(M)).not.toMatch(/Planentwurf|veröffentlicht|Annahme|vierDaten/);
  });
  it("sans l'écran « plan », ou un autre lieu : rien n'est lu", async () => {
    const l = { planVersand: vi.fn(), faktDaten: vi.fn() }, b = { ...GELESEN };
    expect(await planStandQuellen("wochenplan", b, { rechte: ["ln"], an: AN, lesen: l })).toBe(b);
    expect(await planStandQuellen("finanzen", b, { rechte: BUERO_SICHTEN, an: AN, lesen: l })).toBe(b);
    expect(l.planVersand).not.toHaveBeenCalled();
  });
  it("envoyé et inchangé → veröffentlichter Plan ; la Schicht reste là où elle était", async () => {
    const [aus, an] = [await bau(AUS, GANZ), await bau(AN, GANZ)];
    expect(plan(S(an, 3, 5))).toEqual({ id: "plan", name: "Plan: veröffentlichter Plan", zustand: "ok" });
    expect(S(an, 3, 5).fuenf.geplant).toMatch(/Stand: veröffentlichter Plan\.$/);
    for (const o of an.objekte) expect([o.id, o.stufe, o.zustand]).toEqual([o.id, aus.objekte.find((x) => x.id === o.id).stufe, aus.objekte.find((x) => x.id === o.id).zustand]);
  });
  it("jamais envoyé, ou changé après → Planentwurf, elle attend à la Bestätigung, avec la geste « Plan senden »", async () => {
    const nie = await bau(AN, [{ montag: MO, gesendet: false, offen: [] }]), neu = await bau(AN, [{ montag: MO, gesendet: true, offen: ["0_2"] }]);
    expect(plan(S(nie, 0, 2)).name).toBe("Plan: Planentwurf, noch nicht gesendet");
    expect(S(neu, 0, 2)).toMatchObject({ zustand: "offen", stufe: "bestaetigung", grund: "Plan: Planentwurf, Änderung noch nicht gesendet.", verantwortlich: "Einsatzleitung" });
    expect(zumZeichnen(neu).objekte.find((o) => o.id === S(neu, 0, 2).id).kurz).toBe("Mi · Planentwurf");   // l'étiquette du bâtiment
    expect(S(neu, 0, 2).gesten[0]).toMatchObject({ id: "plan_senden", name: "Plan senden" });
    expect(plan(S(neu, 2, 3)).zustand).toBe("ok");
  });
  it("tous ont dit oui : l'envoi manquant est dit, il ne retient plus la Schicht", async () => {
    const M = await bau(AN, [{ montag: MO, gesendet: false, offen: [] }]);
    expect(plan(S(M, 3, 5))).toMatchObject({ zustand: "ok", name: "Plan: Planentwurf, noch nicht gesendet, alle haben zugesagt" }); expect(S(M, 3, 5).zustand).toBe("ok");
  });
  it("lecture tombée ou semaine sans résultat → « nicht gelesen », jamais « ok »", async () => {
    for (const v of [null, []]) { const M = await bau(AN, v); expect(plan(S(M, 3, 5))).toMatchObject({ name: "Plan: nicht gelesen", zustand: "ohne" }); expect(S(M, 3, 5).zustand).toBe("ohne"); }
  });
});

describe("Annahme et les quatre dates", () => {
  it("passée sans constat : les heures sont une Annahme ; constatée : dit ; pas lue : dit", async () => {
    const M = await bau(AN, GANZ);
    expect(S(M, 0, 1).fuenf.beweise).toMatch(/Stunden: Annahme aus dem Plan, bei 2 von 2 ist die Durchführung noch nicht festgestellt\.$/);
    expect(S(M, 0, 0).fuenf.beweise).toMatch(/Stunden: die Durchführung ist bei allen festgestellt\.$/);
    const { durchfuehrung, ...ohne } = GELESEN; void durchfuehrung;
    expect(S(await bau(AN, GANZ, { gelesen: ohne }), 0, 1).fuenf.beweise).toMatch(/Durchführung nicht gelesen\.$/);
  });
  it("les quatre dates en heure de Berlin ; ce que l'app ne garde pas → nicht hinterlegt ; à venir → rien", async () => {
    const M = await bau(AN, GANZ), v = S(M, 0, 0).vierDaten;
    expect(v[0]).toEqual({ name: "Durchführung", zeilen: [{ name: "Wirkung", text: "14.12.2026" }, { name: "Meldung", text: "14.12.2026 16:10" }, { name: "Eingang bei Josan", text: "14.12.2026 16:10" }, { name: "Letzte Prüfung", text: "nicht hinterlegt" }] });
    expect(v[1].zeilen.map((z) => z.text)).toEqual(["14.12.2026", "nicht hinterlegt", "14.12.2026 18:00", "nicht hinterlegt"]);
    expect(S(M, 0, 1).vierDaten.map((f) => f.zeilen[0].text)).toEqual(["noch nicht festgestellt", "kein eigener Eintrag für diesen Tag"]);
    expect(S(M, 0, 3).vierDaten).toBeUndefined();
  });
  it("lecture tombée → nicht gelesen ; sans l'écran LN, pas une ligne sur lui", async () => {
    expect(S(await bau(AN, GANZ, { daten: null }), 0, 0).vierDaten.map((f) => f.zeilen[0].text)).toEqual(["nicht gelesen", "nicht gelesen"]);
    expect(S(await bau(AN, GANZ, { rechte: ["plan"] }), 0, 0).vierDaten.map((f) => f.name)).toEqual(["Durchführung"]);
  });
  it("la fiche les montre ; sans elles, la fiche d'hier", async () => {
    const bild = (o) => renderToStaticMarkup(createElement(Fiche, { F: o, je: new Map(), onWahl() {}, zu() {}, vorher() {}, oeffnen() {} }));
    const M = await bau(AN, GANZ), { vierDaten, ...ohne } = S(M, 0, 0);
    expect(vierDaten.length).toBe(2); expect(bild(S(M, 0, 0))).toContain("Eingang bei Josan: 14.12.2026 18:00"); expect(bild(ohne)).not.toContain("data-el-vier-daten");
  });
});

describe("les lectures, pures", () => {
  it("planVersandFlach : par lundi ; semaine sans résultat absente", () => {
    expect(planVersandFlach(WEEKS, { w51: { gesendet: true, offen: ["0_2"] } })).toEqual([{ montag: MO, gesendet: true, offen: ["0_2"] }]);
    expect(planVersandFlach(WEEKS, null)).toBeNull(); expect(planVersandFlach(null, {})).toBeNull();
  });
  it("faktDatenFlach : le dernier constat de la Schicht, ni nom ni motif", () => {
    const e = (ts, st = "durchgefuehrt") => ({ schichten: { "b0:t0:p0": { st, ts, notiz: "krank", akteur: "Geheim" }, "b0:t0:p1": { st, ts } } });
    const r = faktDatenFlach(WEEKS, { [`w51_${namensSchluessel("Anna Muster")}`]: e("2026-12-14T15:00:00Z"), [`w51_${namensSchluessel("Bert Beispiel")}`]: e("2026-12-14T16:00:00Z") },
      { "w51|0|0": { st: "geprueft", ts: "2026-12-14T17:00:00Z", pruefTs: "2026-12-15T08:00:00Z", pruefer: "Geheim", fname: "geheim.pdf" }, "w51|0|box": { st: "x" }, "w99|0|0": { st: "x" } });
    expect(r).toEqual({ durch: [{ montag: MO, bi: 0, d: 0, am: "2026-12-14T16:00:00.000Z" }], ln: [{ montag: MO, bi: 0, d: 0, am: "2026-12-14T17:00:00.000Z", geprueft: "2026-12-15T08:00:00.000Z" }] });
    expect(faktDatenFlach(WEEKS, null, null)).toEqual({ durch: null, ln: null });
  });
});

describe("le bâtiment Einsatzleitung", () => {
  const F = () => [["Was ist geplant?"], ["Was ist erledigt?"], ["Welche Nachweise gibt es?"], ["Was fehlt?"]].map(([frage]) => ({ frage, antwort: ["x"] }));
  const M = { tage: [{ datum: MO }], schichten: [{ id: "s1", kasten: 0, tag: 0, datum: MO, vergangen: true, storniert: false, leute: [{ bestaetigt: true, durch: "offen" }] }] };
  const m = { objekte: [{ id: "s1", art: "schicht", fragen: F() }, { id: "p1", art: "person", fragen: F() }] };
  it("mêmes états, mêmes dates ; sans la source, le même objet", () => {
    expect(planStandDazu(m, M, {})).toBe(m);
    const r = planStandDazu(m, M, { planStand1222: { versand: GANZ, daten: DATEN } });
    expect(r.objekte[0].fragen[0].antwort).toEqual(["x", "Stand: veröffentlichter Plan"]);
    expect(r.objekte[0].fragen[2].antwort[1]).toMatch(/^Stunden: Annahme aus dem Plan, bei 1 von 1/);
    expect(r.objekte[0].vierDaten[0].name).toBe("Durchführung"); expect(r.objekte[1]).toBe(m.objekte[1]);
  });
});

//  24.12. (ville, « nicht gelesen ») : l'heure du dernier envoi voyage avec l'état du plan.
describe("planStand : heure du dernier envoi", () => {
  it("planVersandFlach garde « zuletzt » quand state:wa le porte, et rien sinon", async () => {
    const { planVersandFlach: flach } = await import("../planStand1222.js");
    const W = [{ tag: "w51", monday: "2026-12-14" }];
    const mit = flach(W, { w51: { gesendet: true, offen: ["0_2"], zuletzt: "2026-12-15T09:05:00.000Z" } });
    expect(mit[0].zuletzt).toBe("2026-12-15T09:05:00.000Z");
    expect("zuletzt" in flach(W, { w51: { gesendet: true, offen: [] } })[0]).toBe(false);
    expect("zuletzt" in flach(W, { w51: { gesendet: true, offen: [], zuletzt: "pas une date" } })[0]).toBe(false);
  });
  it("la Schicht changée après l'envoi dit quand le plan est parti la dernière fois", async () => {
    const { planStandVon } = await import("../../lesen/innen/modell1222/domaenen/_planStand1222.js");
    const s = { montag: "2026-12-14", bi: 0, d: 2, personen: [{}] };
    const q = (z) => ({ planStand1222: { versand: [{ montag: "2026-12-14", gesendet: true, offen: ["0_2"], ...z }] } });
    expect(planStandVon(q({ zuletzt: "2026-12-15T09:05:00.000Z" }), s).text).toBe("Planentwurf, Änderung noch nicht gesendet, zuletzt gesendet 15.12.2026 10:05");
    expect(planStandVon(q({}), s).text).toBe("Planentwurf, Änderung noch nicht gesendet");
  });
});
