// HAND — « Offene Schritte neu prüfen » après une panne : ce qui est déjà en place compte comme fait (24.12.2026). Portes factices, jamais la vraie base.
import { describe, it, expect } from "vitest";
import { handPlan, handAusfuehren, handSchonFertig, kannZurueck } from "../index.js";
import { falscheWelt, ZELLE } from "./_falsch.js";

const BES = { id: "1", art: "plan.besetzen", werte: { ...ZELLE, name: "Berta Muster", maId: "m2" } }, ERS = { id: "1", art: "plan.ersatz", werte: { ...ZELLE, abwesender: "Anton Beispiel", ersatz: "Berta Muster", ersatzMaId: "m2" } }, SEND = { id: "2", art: "plan.senden", werte: { weekTag: "KW52" } };
const FZ = { id: "3", art: "fahrzeug.zuordnen", werte: { fahrzeugId: "f1", mitarbeiterId: "m1", mitarbeiterName: "Anton Beispiel" } };
const welt = (mehr) => { const x = falscheWelt(mehr); x.welt.zelle.abwesender = "Berta Muster"; Object.assign(x.fenster.week, { blocks: [{ titles: Array(7).fill("Halle"), pers: [] }] }); return x; };
const plan = (x, l) => handPlan(l, { porten: x.p, schonFertig: true });

describe("was schon steht, ist fertig", () => {
  for (const accord of [false, true]) for (const [name, a] of [["Einplanen", BES], ["Ersatz", ERS]]) it(`${name}: die richtige Person steht schon da → erledigt, und nur „Plan senden“ braucht noch ein Ja (accord ${accord})`, async () => {
    const x = welt(), p = await handPlan([a, SEND], { porten: x.p, schonFertig: true, accord });
    expect(p.schritte.map((s) => s.stand)).toEqual(["erledigt", "bereit"]); expect(p.schritte[0].grund).toBe("Berta Muster steht schon in dieser Schicht."); expect(handSchonFertig(p)).toBe(null);
    const e = await handAusfuehren(p, { ja: true, porten: x.p, accord });
    expect(e).toMatchObject({ stand: "ganz", satz: "Alles erledigt: 2 Schritte." }); expect(x.namen()).toEqual(["senden"]); expect(kannZurueck(e.schritte[0])).toBe(false);
  });
  it("auch der Plan ist schon überall: alles erledigt, ohne ein Ja für nichts, und es geht nichts hinaus", async () => {
    const x = welt({ gesendet: true }), e = handSchonFertig(await plan(x, [BES, SEND, FZ]));
    expect(e).toMatchObject({ stand: "ganz" }); expect(x.ruf.filter(([n]) => n !== "verlauf")).toEqual([]);
  });
  it("jemand anderes steht dort: bleibt offen, nie „erledigt“", async () => {
    const x = welt({ gesendet: true }); x.welt.zelle.abwesender = "Carl Probe"; const p = await plan(x, [BES, FZ]);
    expect(p.schritte.map((s) => s.stand)[0]).not.toBe("erledigt"); expect((handSchonFertig(p) || { stand: "offen" }).stand).not.toBe("ganz");
  });
  it("ohne diese Prüfung (erste Liste, andere Bildschirme): wie bisher", async () => {
    const x = welt(); expect((await handPlan([BES], { porten: x.p })).schritte[0].stand).not.toBe("erledigt"); expect(handSchonFertig(await handPlan([BES], { porten: x.p }))).toBe(null);
  });
  it("das Netz fällt beim Senden: „wartet auf Netz“, nie „Gesendet an …“", async () => {
    const x = welt({ wartet: true }), e = await handAusfuehren(await handPlan([SEND], { porten: x.p }), { ja: true, porten: x.p });
    expect(e.schritte[0]).toMatchObject({ stand: "wartet", grund: expect.stringContaining("Noch nicht gesendet") }); expect(e.stand).toBe("teilweise");
    const y = welt(); expect((await handAusfuehren(await handPlan([SEND], { porten: y.p }), { ja: true, porten: y.p })).schritte[0]).toMatchObject({ stand: "erledigt", grund: "Gesendet an 2 von 2." });
  });
});
