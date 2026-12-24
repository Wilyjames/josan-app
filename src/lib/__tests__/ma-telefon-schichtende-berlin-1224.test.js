// MA-TELEFON 24.12.2026 — la fin d'une Schicht se lit à l'heure de Berlin sur tout téléphone ; à Berlin, rien ne bouge.
import { afterEach, describe, expect, it } from "vitest";
import process from "node:process";
import { alsBerlin } from "../dates.js";
import { schichtEnde } from "../../modules/bestaetigung/logic.js";
import { istGeleistet, schichtEnde as endeStunden } from "../../modules/zeitbefund/maStundenZeitraum.js";
import { schichtPhase } from "../../modules/maHeute/logic.js";

const TZ = process.env.TZ;
afterEach(() => { if (TZ === undefined) delete process.env.TZ; else process.env.TZ = TZ; });
const MO = "2026-12-20T23:00:00.000Z";

it("à Berlin : le même instant pour chaque quart d'heure de deux années, changements d'heure compris", () => {
  process.env.TZ = "Europe/Berlin"; let n = 0, anders = 0;
  for (let tag = 0; tag < 730; tag += 1) for (let min = 0; min < 1440; min += 15) { const d = new Date(2026, 0, 1 + tag, 0, min); n += 1; if (alsBerlin(d) !== d) anders += 1; }
  expect(n).toBe(70080); expect(anders).toBe(0);
});
it("à Berlin : la fin calculée hier, à l'identique, pour toutes les Schichten d'une année", () => {
  process.env.TZ = "Europe/Berlin";
  const hier = (date, von, bis) => { const d = new Date(date.getFullYear(), date.getMonth(), date.getDate()); d.setMinutes(bis + (bis <= von ? 1440 : 0)); return d.getTime(); };
  const hm = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; let n = 0;
  for (let tag = 0; tag < 366; tag += 1) for (const von of [0, 360, 420, 1200, 1320]) for (const bis of [120, 150, 180, 270, 360, 900, 1410]) {
    const date = new Date(2026, 0, 1 + tag); expect(endeStunden({ date, von: hm(von), bis: hm(bis) }).getTime()).toBe(hier(date, von, bis)); n += 1;
  }
  expect(n).toBe(12810);
});
describe.each(["Europe/Berlin", "Europe/London", "America/New_York", "Europe/Istanbul", "Asia/Tokyo"])("téléphone à %s", (zone) => {
  it("07:00–15:00 finit à 14:00 UTC en hiver, 20:00–04:30 le lendemain à 03:30 UTC", () => {
    process.env.TZ = zone;
    expect(schichtEnde({ tag: 3, von: "07:00", bis: "15:00" }, MO).toISOString()).toBe("2026-12-24T14:00:00.000Z");
    expect(schichtEnde({ tag: 3, von: "20:00", bis: "04:30" }, MO).toISOString()).toBe("2026-12-25T03:30:00.000Z");
    const e = { date: new Date(2026, 11, 24), von: "07:00", bis: "15:00" };
    expect(istGeleistet(e, new Date("2026-12-24T13:59:00Z"))).toBe(false); expect(istGeleistet(e, new Date("2026-12-24T14:00:00Z"))).toBe(true);
  });
  it("Heute : la même phase et les mêmes minutes restantes", () => {
    process.env.TZ = zone;
    expect(schichtPhase({ dd: new Date(2026, 11, 24), von: "07:00", bis: "15:00" }, new Date("2026-12-24T12:00:00Z"))).toMatchObject({ phase: "laeuft", minuten: 120 });
  });
});
