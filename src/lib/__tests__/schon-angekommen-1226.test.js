// Z3 26.12.2026 (netz:nicht_warten_1226) — die eigene Schreibung war schon am Server : die gemerkte Eingabe legt dieselbe Zeile nicht ein zweites Mal an. Erfundene Daten.
import { describe, it, expect, beforeEach } from "vitest";
import { ohneSchonAngekommene } from "../planFunkloch.js";
import { planZusammenfuehren } from "../planMerge.js";
import { packWeek, unpackWeek } from "../woche.js";
import { schalterLeserSetzen } from "../schalterKarte.js";
let wert = "an"; beforeEach(() => { wert = "an"; schalterLeserSetzen(() => ({ "netz:nicht_warten_1226": wert })); });
const M = (name, menge = "6", tag = 1) => ({ tag, name, menge, status: "auf Baustelle", ort: "" });
const woche = (mat) => { const w = unpackWeek(packWeek({ tag: "21.12-27.12.26", monday: "2026-12-20T23:00:00.000Z", blocks: [{ addr: "Musterstadt", rechnr: "", titles: ["Musterstadt"], days: [{ sid: "s-echt-1" }], pers: [], mat }] })); return w; };
const nach = (b, m, s) => { const g = planZusammenfuehren(b, ohneSchonAngekommene(b, m, s), s); return { mat: g.ergebnis.blocks[0].mat.map((x) => `${x.name} ${x.menge}`), streit: g.konflikte.length }; };
describe("schon angekommen", () => {
  const b = woche([M("Pumpe"), M("Leuchte")]);
  it("umbenannte Zeile, am Server schon da : einmal", () => { const m = woche([M("Pumpe"), M("Gitter")]); expect(nach(b, m, woche([M("Pumpe"), M("Gitter")]))).toEqual({ mat: ["Pumpe 6", "Gitter 6"], streit: 0 }); wert = "aus"; expect(nach(b, m, m).mat).toHaveLength(3); /* AUS : die doppelte Zeile von gestern */ });
  it("dazu die Zeile eines Kollegen : beide, jede einmal", () => { const m = woche([M("Pumpe"), M("Gitter")]); expect(nach(b, m, woche([M("Pumpe"), M("Gitter"), M("Seil")])).mat.sort()).toEqual(["Gitter 6", "Pumpe 6", "Seil 6"]); });
  it("nur die Menge geändert, am Server schon da : kein Streit, keine zweite Zeile", () => { const m = woche([M("Pumpe"), M("Leuchte", "8")]); expect(nach(b, m, m)).toEqual({ mat: ["Pumpe 6", "Leuchte 8"], streit: 0 }); });
  it("noch nicht angekommen : meine Zeile kommt dazu ; AUS : die Woche bleibt dieselbe", () => { const m = woche([M("Pumpe"), M("Leuchte"), M("Gitter")]); expect(nach(b, m, b).mat).toHaveLength(3); wert = "aus"; expect(ohneSchonAngekommene(b, m, m)).toBe(m); });
});
