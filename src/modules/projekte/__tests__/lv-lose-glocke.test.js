// lv-lose L4 (09.11.2026, le propriétaire) — la cloche LV sur les VRAIES clés :
// state:projekte + state:rechnreg + state:rechnungzuordnung → lvAlarme →
// cloche posée chez Projektmanager et GF ; Nachtrag genehmigt (Menge-NT) →
// la cloche est rangée. Données inventées.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { PROJEKTE_KEY } from "../logic.js";
import { RECHNUNG_ZUORDNUNG_KEY } from "../../ln/rechnungRepository.js";
import { lvCockpitLesen } from "../lvCockpit.js";
import { lvAlarme, LV_ALARM_PRAEFIX, LV_ALARM_TYP } from "../lvLose.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); setVerlaufAkteur({ drole: "projektmanager", name: "PM (erfunden)" }); });
afterEach(() => setVerlaufAkteur(null));

const projekt = (mengeNT = 0) => ({ id: "pj1", titel: "Muster", lose: [{ id: "los_A", projektNr: "M-1", zeitraum: { von: "2026-12-01", bis: "2027-12-31" },
  positionen: [{ nr: "01", kurztext: "[h] Einsatz", einheit: "h", preis: 10, mengeLV: 100, mengeNT }],
  abrufe: [{ ln: "LN 1", rechnungNr: "R-1", mengen: { "01": 80 } }], rechnungsSchluessel: [] }] });
const lauf = async () => {
  const d = await lvCockpitLesen();
  const { meldungen, soll } = lvAlarme(d.projekte, d);
  await notificationsRepository.sendeAlle(meldungen);
  await notificationsRepository.raeumeAuf({ praefix: LV_ALARM_PRAEFIX, typen: [LV_ALARM_TYP], sollIds: soll });
  return (await notificationsRepository.meldungenVomTyp([LV_ALARM_TYP])).map((m) => m.id).sort();
};

describe("lv-lose L4 · la cloche", () => {
  it("LN + facture validée → 80 % défalqués → cloche ; Nachtrag (Menge-NT) → rangée", async () => {
    await sSet(PROJEKTE_KEY, [projekt()]);
    await sSet("state:rechnreg", { stand: "", rows: [{ nr: "R-1", anr: "M-1", netto: 800, von: "2027-01-01" }] });
    await sSet(RECHNUNG_ZUORDNUNG_KEY, { k: { nr: "R-1", bestaetigt: true } });
    const ids = await lauf();
    expect(ids).toContain("lv-alarm:pj1:los_A:nachtrag:projektmanager");
    expect(ids).toContain("lv-alarm:pj1:los_A:nachtrag:chefin");
    await sSet(PROJEKTE_KEY, [projekt(100)]); // 80 / 200 → 60 % de reste
    expect(await lauf()).toEqual([]);
  });
  it("facture pas encore validée : pas de paire, pas de cloche", async () => {
    await sSet(PROJEKTE_KEY, [projekt()]);
    await sSet("state:rechnreg", { stand: "", rows: [{ nr: "R-1", anr: "M-1", netto: 800, von: "2027-01-01" }] });
    expect(await lauf()).toEqual([]);
  });
  it("monté dans la coque par KoordinationWaechter ; ne tourne que chez un profil projekte, sur une source LUE", () => {
    const k = readFileSync(new URL("../../koordination/components/KoordinationWaechter.jsx", import.meta.url), "utf8");
    expect(k).toContain('import LvWaechter from "../../projekte/components/LvWaechter.jsx";');
    expect(k).toMatch(/return <LvWaechter \/>;/);
    const w = readFileSync(new URL("../components/LvWaechter.jsx", import.meta.url), "utf8");
    expect(w).toContain('rechteDienst.darf("projekte", rolle)');
    expect(w).toContain("if (!aktiv || !q.isSuccess || !q.data) return;");
  });
});
