// JUMEAU-2 (25.12.2026) · Un bouton qui ne peut rien faire quitte l'écran : la porte `kann` dit où l'appui aboutirait ; une liste vide aussi. Ce qui n'est pas lu reste.
import { afterEach, describe, it, expect } from "vitest";
import { alleLoesungen, knoepfeFuer, loesungenSetzen } from "../register.js";
import { machbarLesen, ohneKlammer, tuerenSetzen } from "../ausfuehren.js";
import { empfangNeu } from "../../../../modules/planspielFassung/loesen/empfang.js";
import { KANAL } from "../vertrag.js";
const echt = alleLoesungen(); afterEach(() => { loesungenSetzen(echt); tuerenSetzen(null); });
const W = { drole: "chefin", name: "Test", jetzt: new Date() }, B = { ursache: "uhrzeit", recht: null, einzeln: true, knopf: (n) => `x${n}`, wirkung: () => "w", porte: "p" };
const L = [{ ...B, id: "uhrzeit-a", haupt: true, kann: "kann" }, { ...B, id: "uhrzeit-b", eingabe: { art: "wahl", wort: "Wer", quelle: "liste" } }, { ...B, id: "uhrzeit-c" }], D = [{ id: "schicht:1-1" }, { id: "schicht:2-2" }];
const mach = async (tueren, dinge = D) => { loesungenSetzen(L); tuerenSetzen(tueren); const geht = await machbarLesen({ ursache: "uhrzeit", dinge, wer: W }), k = knoepfeFuer("uhrzeit", dinge, W, { geht }); return { oben: k.knoepfe.filter((x) => /^uhrzeit/.test(x.id)).map((x) => [x.id, x.dinge.length, x.haupt]), zeile: Object.fromEntries(Object.entries(k.zeilen).map(([i, l]) => [i, l.map((x) => x.id).filter((x) => /^uhrzeit/.test(x))])) }; };
describe("Der Zwilling löst · was hier nichts ausrichtet", () => {
  it("fällt der erste Weg weg, steht nie ein Nein oder ein Verlust vorn : eher die Aufgabe", async () => {
    loesungenSetzen([L[0], { ...B, id: "uhrzeit-verloren" }]); tuerenSetzen({ kann: async () => [] }); const geht = await machbarLesen({ ursache: "uhrzeit", dinge: D, wer: W }), k = knoepfeFuer("uhrzeit", D, W, { geht }).knoepfe; expect(k[0].id).toMatch(/^aufgabe-/); expect(k.map((x) => x.id)).toContain("uhrzeit-verloren");
  });
  it("nur dort, wo es geht ; geht es nirgends, rückt der nächste Weg an die erste Stelle", async () => {
    const eins = await mach({ kann: async () => ["schicht:1-1"], liste: async () => [["a", "A"]] }); expect(eins.oben[0]).toEqual(["uhrzeit-a", 1, true]); expect(eins.zeile["schicht:2-2"]).toEqual(["uhrzeit-b", "uhrzeit-c"]);
    const kein = await mach({ kann: async () => [], liste: async () => [["a", "A"]] }); expect(kein.oben).toEqual([["uhrzeit-b", 2, true], ["uhrzeit-c", 2, false]]);
  });
  it("eine leere Auswahl nimmt den Knopf weg", async () => { expect((await mach({ kann: async () => null, liste: async () => ({ wahl: [] }) })).oben.map((x) => x[0])).toEqual(["uhrzeit-a", "uhrzeit-c"]); expect((await mach({ kann: async () => null, liste: async () => [] }, D.slice(0, 1))).zeile["schicht:1-1"]).toEqual(["uhrzeit-a", "uhrzeit-c"]); });
  it("steht der Knopf nur an seiner Zeile, zählt die Auswahl dieser Zeile, nicht die der anderen", async () => {
    const nur = [{ ...B, id: "uhrzeit-n", nurEinzeln: true, eingabe: { art: "wahl", wort: "Antrag", quelle: "liste" } }, { ...B, id: "uhrzeit-c" }]; loesungenSetzen(nur); tuerenSetzen({ liste: async ({ dinge }) => (dinge[0] === "schicht:1-1" ? [] : [["a", "A"]]) });
    const geht = await machbarLesen({ ursache: "uhrzeit", dinge: D, wer: W }), z = knoepfeFuer("uhrzeit", D, W, { geht }).zeilen, hat = (i) => z[i].map((x) => x.id).includes("uhrzeit-n"); expect([hat("schicht:1-1"), hat("schicht:2-2")]).toEqual([false, true]);
  });
  it("nicht gelesen ist nicht nein : null, ein Fehler und eine fehlende Tür lassen alles stehen", async () => { for (const t of [{ kann: async () => null, liste: async () => { throw new Error("x"); } }, { kann: async () => { throw new Error("x"); } }, {}]) expect((await mach(t)).oben.map((x) => x[0])).toEqual(["uhrzeit-a", "uhrzeit-b", "uhrzeit-c"]); });
  it("die Post : erst alle Knöpfe, dann die, die etwas tun ; „schon“ bleibt zuletzt", async () => {
    loesungenSetzen(L); tuerenSetzen({ kann: async () => [], liste: async () => [["a", "A"]] }); const l = [], E = empfangNeu({ wer: () => W, darf: () => true, wissen: async () => false, erinnert: async () => ({ "schicht:1-1": { wort: "x" } }) });
    await E({ kanal: KANAL, v: 1, art: "loesung-lesen", nr: 1, ursache: "uhrzeit", dinge: D }, (m) => l.push(m)); expect(l.map((m) => m.art)).toEqual(["loesung-knoepfe", "loesung-knoepfe", "loesung-schon"]); expect(l[1].knoepfe.some((k) => k.id === "uhrzeit-a")).toBe(false); expect(l[1].knoepfe[0]).toMatchObject({ id: "uhrzeit-b", haupt: true });
  });
  it("jede Tür, die eine Lösung nennt, gibt es", async () => { const T = Object.assign({}, ...(await Promise.all(Object.values(import.meta.glob("../u-*-tueren.js")).map((f) => f()))).map((m) => m.TUEREN)), n = echt.filter((x) => x.kann); expect(n.length).toBeGreaterThanOrEqual(3); expect(n.filter((x) => typeof T[x.kann] !== "function").map((x) => x.id)).toEqual([]); });
  it("die Zahl wählt die Form : kein « (e) » auf dem Schirm", () => { expect(ohneKlammer("1 geplante Schicht(en) betroffen · 2 Urlaubstag(e) gezählt")).toBe("1 geplante Schicht betroffen · 2 Urlaubstage gezählt"); expect(ohneKlammer("Bett (frei)")).toBe("Bett (frei)"); });
});
