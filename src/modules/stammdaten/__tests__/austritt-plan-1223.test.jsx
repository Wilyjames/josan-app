// Z5 · 23.12.2026 — qui part libère ses Schichten (stammdaten:austritt_schichten_1223, AUS) ; et sans clé, le Verlauf ne ment plus.
import fs from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { heuteIso } from "../../../lib/dates.js";
import AustrittPlanBand from "../AustrittPlanBand.jsx";
import { AUSTRITT_PLAN_SCHALTER, ausgeschiedeneImPlan, austrittPlanGlocke, austrittPlanMelden, planBleibtSatz, schichtenFreigeben, tagKurz } from "../austrittPlan1223.js";

const zelle = (n, id) => ({ funktion: "100 SI", gemeldet: n, maId: id, abgerechnet: "", abMaId: "", auto: "1" });
const woche = () => ({ tag: "KW52", monday: new Date(2026, 11, 21), blocks: [{ titles: ["Musterstadt Gbf"], days: [0, 1, 2, 3, 4, 5, 6].map(() => ({ uhrzeit: "07:00 – 15:00" })), pers: [
  { perDay: [0, 1, 2, 3, 4, 5, 6].map(() => zelle("Probe Eins", "p1")) }, { perDay: [0, 1, 2, 3, 4, 5, 6].map(() => zelle("Probe Zwei", "p2")) }] }] });
const SD = { mitarbeiter: [{ id: "p2", name: "Probe Zwei" }], austritte: { p1: { name: "Probe Eins", datum: "2026-12-23" } } };
const an = () => schalterLeserSetzen(() => ({ [AUSTRITT_PLAN_SCHALTER]: "an" }));
afterEach(() => { schalterLeserSetzen(null); vi.useRealTimers(); });

it("les Schichten après le départ, à venir seulement ; les autres personnes et une fiche revenue n'y sont pas", () => {
  const [p, ...rest] = ausgeschiedeneImPlan(SD, [woche()], "2026-12-23");
  expect(rest).toEqual([]);
  expect(p.schichten.map((s) => s.datum)).toEqual(["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27"]);
  expect(ausgeschiedeneImPlan(SD, [woche()], "2026-12-26")[0].schichten).toHaveLength(2);
  expect(ausgeschiedeneImPlan({ ...SD, mitarbeiter: [{ id: "p1" }] }, [woche()], "2026-12-23")).toEqual([]);
  expect(ausgeschiedeneImPlan(null, null, "2026-12-23")).toEqual([]);
});
it("la cloche nomme la personne, les premiers jours et la Baustelle ; critique à trois jours ou moins", () => {
  const [p] = ausgeschiedeneImPlan(SD, [woche()], "2026-12-23");
  expect(austrittPlanGlocke(p)).toMatchObject({ an: "dispo:einsatzleiter", prioritaet: "kritisch", titel: "4 Schichten neu besetzen", ziel: { view: "plan", weekTag: "KW52", bi: 0 },
    text: "Probe Eins ist seit Mi 23.12. ausgeschieden und steht noch im Plan: Do 24.12. Musterstadt Gbf, Fr 25.12. Musterstadt Gbf, Sa 26.12. Musterstadt Gbf +1." });
  expect(austrittPlanGlocke({ ...p, datum: "2026-12-10" }).prioritaet).toBe("wichtig");
  expect(austrittPlanGlocke({ ...p, schichten: [] })).toBeNull();
  expect(tagKurz("2027-01-03")).toBe("So 03.01.");
});
it("AUS : ni cloche ni bande ; AN : les deux", async () => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-23T12:00:00+01:00")); expect(heuteIso()).toBe("2026-12-23");
  const [p] = ausgeschiedeneImPlan(SD, [woche()], "2026-12-23"), weg = [];
  const band = () => renderToStaticMarkup(<AustrittPlanBand sd={SD} weeks={[woche()]} updateWeek={() => {}} toast={() => {}} onErsatz={() => {}} />);
  expect(await austrittPlanMelden(p, (n) => weg.push(n))).toBeNull(); expect(weg).toEqual([]); expect(band()).toBe("");
  an();
  await austrittPlanMelden(p, (n) => weg.push(n)); expect(weg).toHaveLength(1);
  expect(band()).toContain("4 Schichten"); expect(band()).toContain("Alle aus dem Plan nehmen");
  expect(band()).toContain("Do 24.12. · 07:00 – 15:00 · Musterstadt Gbf · 100 SI"); expect(band().split("Ersatz suchen")).toHaveLength(5);
});
it("le geste : le nom part, le poste reste, les jours passés et l'autre personne ne bougent pas, une ligne par Schicht", () => {
  const w = woche(), spur = vi.fn(), [p] = ausgeschiedeneImPlan(SD, [w], "2026-12-23");
  expect(schichtenFreigeben(p, { updateWeek: (tag, mut) => { expect(tag).toBe("KW52"); mut(w); }, spur })).toBe(4);
  const [eins, zwei] = w.blocks[0].pers;
  expect(eins.perDay.map((z) => z.gemeldet)).toEqual(["Probe Eins", "Probe Eins", "Probe Eins", "", "", "", ""]);
  expect(eins.perDay[3]).toMatchObject({ funktion: "100 SI", maId: "", auto: "" });
  expect(zwei.perDay.every((z) => z.maId === "p2")).toBe(true);
  expect(spur.mock.calls.map(([e]) => e.details.datum)).toEqual(["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27"]);
  expect(ausgeschiedeneImPlan(SD, [w], "2026-12-23")).toEqual([]);
});
it("qui n'écrit pas le plan : ni écriture ni ligne de Verlauf, et la boîte le dit", () => {
  const q = fs.readFileSync("src/modules/stammdaten/StammdatenSchirm.jsx", "utf8");
  expect(q).toContain('const planDarf=darfSchreiben("plan",drole,schreibRechte);');
  expect(q).toContain("if(updateWeek&&planDarf)for(const e of planFolgen.entfernen){");
  expect(planBleibtSatz(true)).toBe(""); expect(planBleibtSatz(false)).toContain("Bitte der Einsatzleitung"); an(); expect(planBleibtSatz(false)).toContain("sie wird benachrichtigt");
});
it("le départ ne réécrit pas les trajets déjà faits, ni comme conducteur ni comme passager", async () => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-23T12:00:00+01:00"));
  const { sSet, sGet } = await import("../../../lib/storage.js"), { fahrgemeinschaftRepository: fahrten, fahrgemeinschaftenRepository: gruppen } = await import("../../fahrgemeinschaft/repository.js");
  const tage = ["2026-12-22", "2026-12-23", "2026-12-24"], p1 = { maId: "p1", name: "Probe Eins" }, p2 = { maId: "p2", name: "Probe Zwei" };
  await sSet("state:fahrgemeinschaft", { fahrten: tage.map((datum) => ({ id: "f" + datum, datum, fahrerId: "p1", fahrerName: "Probe Eins", mitfahrer: [p2] })) });
  await sSet("state:fahrgemeinschaften", { fahrgemeinschaften: tage.map((datum) => ({ id: "g" + datum, datum, status: "Bestätigt", fahrer: p2, mitfahrer: [p1] })) });
  await fahrten.mitarbeiterEntfernt("p1", "Verwaltung"); await gruppen.mitarbeiterEntfernt("p1", "Verwaltung");
  expect((await sGet("state:fahrgemeinschaft")).fahrten.map((f) => f.fahrerId)).toEqual(["p1", null, null]);
  expect((await sGet("state:fahrgemeinschaften")).fahrgemeinschaften.map((g) => g.mitfahrer[0].maId)).toEqual(["p1", null, null]);
});
it("une Schicht déjà remplacée ne compte plus ; ni dans la bande, ni dans la cloche", () => {
  const w = woche(); Object.assign(w.blocks[0].pers[0].perDay[3], { abgerechnet: "Probe Zwei", abMaId: "p2" });
  const [p] = ausgeschiedeneImPlan(SD, [w], "2026-12-23");
  expect(p.schichten.map((s) => s.datum)).toEqual(["2026-12-25", "2026-12-26", "2026-12-27"]);
  expect(austrittPlanGlocke({ ...p, schichten: [{ datum: "2026-12-24", baustelle: "X", abgerechnet: "Probe Zwei", spalten: ["gemeldet"] }] })).toBeNull();
});
