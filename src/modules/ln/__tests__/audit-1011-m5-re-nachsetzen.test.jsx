// ============================================================
//  Audit métier 10.11.2026 · baustelle-ln M5 — « Zugeordnet · RE fehlt — Hier nachsetzen » : la ligne n'avait que
//  « ✕ aufheben ». Désormais un bouton « RE setzen » sur chaque ligne RE fehlt (pas sur RE ✓), qui passe par la même
//  écriture que « Bestätigen & RE setzen » (rechnungZuordnenMitPlan) avec la Nr. déjà posée.
//  ROUGE sur b3166c1009 (aucun bouton, aucune porte), VERT après.
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import RechnungAbgleich from "../components/RechnungAbgleich.jsx";
import { planungRepository } from "../../../data/repositories/planung.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { emptyBlock } from "../../../lib/woche.js";
import { sSet } from "../../../lib/storage.js";
import { rechnungRepository, RECHNUNG_ZUORDNUNG_KEY } from "../rechnungRepository.js";

const TAG = "2026-11-02";
const zeile = (key, title, reGesetzt) => ({ key, bi: 0, title, anrs: ["A1"], kunden: [], tage: [0], rechnr: "26010", reGesetzt,
  klasse: "zugeordnet", betrag: 3200, imRegister: true, bestaetigt: true, zrec: { nr: "26010", betrag: 3200, manuell: true, von: "LN", bestaetigt: true }, kandidaten: [] });

describe("audit 10.11 ln M5 — RE fehlt : le geste existe", () => {
  it("l'écran : « RE setzen » sur la ligne RE fehlt, pas sur la ligne RE ✓", () => {
    const mgmt = { rechnung: { eintraege: [zeile(`${TAG}|0`, "Kaiserslautern Hbf", false), zeile(`${TAG}|1`, "Worms Bf", true)], bilanz: {} },
      rechnungFremdeWochen: [], rechnungReNachsetzen: () => {} };
    const html = renderToStaticMarkup(<RechnungAbgleich mgmt={mgmt} rechnreg={{ stand: "2026-11-01", rows: [{ nr: "26010", eingNetto: 3200, kunde: "DB" }] }} week={{ tag: TAG, blocks: [] }} toast={() => {}} />);
    expect((html.match(/data-a="reNachsetzen"/g) || []).length).toBe(1);
    expect(html).toContain("RE setzen");
  });

  it("le hook passe par la porte de la Zuordnung + le plan, avec la Nr. de la ligne", () => {
    const src = fs.readFileSync(path.resolve("src/modules/ln/hooks.js"), "utf8");
    const i = src.indexOf("const rechnungReNachsetzen = async");
    expect(i).toBeGreaterThan(0);
    const corps = src.slice(i, src.indexOf("\n    };", i));
    expect(corps).toContain("const nr = clean(e && e.rechnr)");
    expect(corps).toContain("rechnungZuordnenMitPlan({ e, nr,");
    expect(src).toMatch(/rechnungAnrZuordnen, rechnungReNachsetzen,/);
  });
});

describe("audit 10.11 ln M5 — l'écriture pose bien le RE sur un Kasten qui a la Nr. sans RE", () => {
  const als = (drole) => setVerlaufAkteur(drole ? { name: "Test " + drole, drole } : null);
  beforeEach(async () => {
    await sSet(RECHNUNG_ZUORDNUNG_KEY, {});
    als("einsatzleiter");
    const b = emptyBlock(); b.titles[0] = "Kaiserslautern Hbf"; b.rechnr = "26010";
    b.days[0].uhrzeit = "06:00-18:00"; b.days[0].kunde = "DB"; b.days[0].anr = "A1";
    b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
    b.pers[0].perDay[0].funktion = "100"; b.pers[0].perDay[0].gemeldet = "M01 Jonas Weber";
    await planungRepository.writeWeek(TAG, { tag: TAG, monday: new Date("2026-11-02T12:00:00.000Z"), blocks: [b] });
    als("lnb");
  });
  afterAll(() => als(null));
  it("RE X posé, la Nr. et le montant de la Zuordnung gardés", async () => {
    const { rechnungZuordnenMitPlan } = await import("../rechnungInsPlan.js");
    const e = zeile(`${TAG}|0`, "Kaiserslautern Hbf", false);
    await planungRepository.readWeek(TAG);
    await rechnungZuordnenMitPlan({ e, nr: e.rechnr, betrag: e.zrec.betrag, akteur: "LN", manuell: e.zrec.manuell });
    const relu = await planungRepository.readWeek(TAG);
    expect(relu.blocks[0].rechnr).toBe("26010");
    expect(relu.blocks[0].days[0].re).toBe("X");
    expect((await rechnungRepository.list())[e.key]).toMatchObject({ nr: "26010", betrag: 3200, bestaetigt: true });
  });
});
