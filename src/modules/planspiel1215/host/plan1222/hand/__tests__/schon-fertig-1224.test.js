// HAND — « Offene Schritte neu prüfen » après une panne : ce qui est déjà en place compte comme fait (24.12.2026). Portes factices, jamais la vraie base.
import { describe, it, expect } from "vitest";
import { handPlan, handAusfuehren, handSchonFertig, handNachziehen, handZurueck, kannZurueck } from "../index.js";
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

describe("der Server fällt gleich nach dem Ja aus", () => {
  it("die Liste bleibt ganz stehen, nichts heißt „geändert“, und „Plan senden“ geht nicht allein hinaus ; danach geht dasselbe Ja durch", async () => {
    const x = falscheWelt(), p = await handPlan([ERS, SEND], { porten: x.p, schonFertig: true, accord: true });
    expect(p.schritte.map((s) => s.stand)).toEqual(["bereit", "bereit"]);
    x.welt.wocheWeg = true;   // die Woche ist gerade nicht lesbar
    const e = await handAusfuehren(p, { ja: true, porten: x.p, accord: true });
    expect(e.stumm).toMatch(/^Der Server antwortet gerade nicht\. Es wurde nichts geändert/); expect(e.stand).toBe("nichts");
    expect(e.neuerPlan.schritte.map((s) => [s.stand, s.satz])).toEqual(p.schritte.map((s) => [s.stand, s.satz])); expect(e.neuerPlan.stumm).toBe(undefined); expect(x.namen()).toEqual([]);
    x.welt.wocheWeg = false; const f = await handAusfuehren(e.neuerPlan, { ja: true, porten: x.p, accord: true });
    expect(f.neuerPlan).toBe(undefined); expect(f.stand).toBe("ganz"); expect(x.namen()).toContain("senden");
  });
});

describe("« wartet auf Netz » schließt sich auf Beweis", () => {
  const los = async (x, a) => handAusfuehren(await handPlan(a, { porten: x.p }), { ja: true, porten: x.p });
  it("solange etwas auf dem Gerät liegt: nichts ; danach, vom Server gelesen: alles erledigt, mit einer Zeile im Verlauf und mit Rückgängig", async () => {
    const x = falscheWelt({ wartet: true }), F = { ...FZ, werte: { ...FZ.werte, mitarbeiterId: "m2", mitarbeiterName: "Berta Muster" } }, e = await los(x, [F, SEND]);
    expect(e.schritte.map((s) => s.stand)).toEqual(["wartet", "wartet"]); expect(await handNachziehen(e, { porten: x.p })).toBe(null);
    x.welt.wartet = false; const vor = x.ruf.filter(([n]) => n === "verlauf").length, f = await handNachziehen(e, { porten: x.p });
    expect(f).toMatchObject({ stand: "ganz", satz: "Alles erledigt: 2 Schritte." }); expect(kannZurueck(f.schritte[0])).toBe(true); expect(x.ruf.filter(([n]) => n === "verlauf").length).toBe(vor + 1);
    expect(x.namen()).toEqual(["zuordnen", "senden"]);
  });
  it("der Platz im Auto (25.12.) : nach der Panne auf dem Server gelesen → erledigt und mit Rückgängig ; nicht da → « nicht angekommen »", async () => {
    const M = { id: "4", art: "fahrt.mitfahren", werte: { fahrtId: "x1", maId: "m2", name: "Berta Muster" } }, x = falscheWelt({ wartet: true }), e = await los(x, [M]); expect(e.schritte[0].stand).toBe("wartet"); x.welt.wartet = false;
    const f = await handNachziehen(e, { porten: x.p }); expect(f.schritte[0].stand).toBe("erledigt"); expect((await handZurueck(f, { porten: x.p })).stand).toBe("zurueck"); expect(x.welt.fahrt.mitfahrer).toEqual([]);
    expect((await handNachziehen(e, { porten: x.p })).schritte[0]).toMatchObject({ stand: "nicht_bestaetigt", grund: "Nicht auf dem Server angekommen. Bitte prüfen." });
  });
  it("die Warteschlange ist leer, aber der Server hat es nicht: nie « erledigt »", async () => {
    const x = falscheWelt({ wartet: true }), F = { ...FZ, werte: { ...FZ.werte, mitarbeiterId: "m2", mitarbeiterName: "Berta Muster" } }, e = await los(x, [F]);
    x.welt.wartet = false; x.welt.fz[0].mitarbeiterId = "m1"; const f = await handNachziehen(e, { porten: x.p });
    expect(f.schritte[0]).toMatchObject({ stand: "nicht_bestaetigt", grund: "Nicht auf dem Server angekommen. Bitte prüfen." }); expect(f.stand).not.toBe("ganz");
  });
  it("ein Zurücknehmen, das wartete: danach zurückgenommen", async () => {
    const x = falscheWelt(), F = { ...FZ, werte: { ...FZ.werte, mitarbeiterId: "m2", mitarbeiterName: "Berta Muster" } }, e = await los(x, [F]);
    x.welt.wartet = true; const r = await handZurueck(e, { porten: x.p }); expect(r.schritte[0].stand).toBe("wartet");
    x.welt.wartet = false; const f = await handNachziehen(r, { porten: x.p }); expect(f.stand).toBe("zurueck"); expect(f.schritte[0].stand).toBe("zurueckgenommen");
  });
});
