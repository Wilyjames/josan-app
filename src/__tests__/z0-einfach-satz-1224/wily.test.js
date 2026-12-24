// Z0 · 24.12.2026 (COORD) — Wily sagt auf « Was wartet auf mich? » dieselbe Phrase wie der Kopf von « Mein digitaler Zwilling » und die Lage, dann wie viele davon von dir sind. Schalter aus : der Satz von gestern.
import { describe, it, expect, afterAll } from "vitest";
import fs from "node:fs";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { liegtForm } from "../../modules/planspielFassung/josan/liegt.js"; import { einfachSatz } from "../../components/zeilenWorte.js"; import { bestandVon } from "../../modules/smart/lageStand.js";
afterAll(() => schalterLeserSetzen(null));
const e = (meins, dringend = false) => ({ id: `e${Math.random()}`, was: "Rechnung fehlt", meins, dringend, ton: dringend ? "rot" : "", ziel: null });
const L = (l, mehr = {}) => ({ eintraege: l, vorn: l.slice(0, 3), nichtGelesen: [], gelesen: true, zahlen: { offen: l.length }, ...mehr });
const kopf = (l) => liegtForm(l).saetze[0].text;
describe("die einfache Phrase bei Wily", () => {
  it("Schalter an : die Phrase mit den Zahlen der Lage, dann « von dir »", () => {
    schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" }));
    const l = L([e(true, true), e(true), e(false), e(false)]); expect(kopf(l)).toBe(`${einfachSatz(bestandVon(l))} 2 davon sind von dir.`); expect(kopf(l)).toMatch(/^Bei dir liegen 4 Sachen\. /);
    expect(kopf(L([e(true), e(true)]))).toMatch(/ Alle sind von dir\.$/); expect(kopf(L([e(false), e(false)]))).toMatch(/ Keine davon ist von dir, du siehst sie nur\.$/); expect(kopf(L([e(true), e(false)]))).toMatch(/ Eine davon ist von dir\.$/);
  });
  it("nichts offen, nicht alles gelesen, Schalter aus : die Sätze von gestern", () => {
    schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" }));
    expect(kopf(L([]))).toBe("Bei dir liegt gerade nichts."); expect(kopf(L([e(true)], { laedt: ["Plan"] }))).toMatch(/^Noch nicht alles gelesen\. Bisher in deiner Lage:/);
    schalterLeserSetzen(() => ({})); expect(kopf(L([e(true), e(false)]))).toMatch(/^In deiner Lage: 2 Sachen, /);
  });
  it("die Lage : die Phrase ersetzt die Zahlenzeile im Titel, nichts kommt dazu", () => {
    const q = fs.readFileSync("src/modules/smart/components/LageNeu.jsx", "utf8"); expect(q).toContain('titel={einfach ? <span data-anker="lage.satz">{einfach}</span> : <><b>{tt("Bei dir")}:</b> {stand}</>}');
  });
});
