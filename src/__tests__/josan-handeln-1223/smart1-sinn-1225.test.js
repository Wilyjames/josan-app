// ZWILLING-SMART-1, 25.12.2026 — DER SINN EINES SATZES (voll1224/smart1Sinn1225.js), wie die App ihn liest : mit dem Richter « hat dieser Satz schon seine Karte ? ».
// Erstens : Dialekt, Diktat, Tippfehler und Umwege kommen an. Zweitens : kein Satz eines anderen Moduls (wily-saetze-1225) geht dabei verloren.
import { beforeAll, describe, expect, it, vi, afterAll } from "vitest"; import fs from "node:fs";
vi.mock("../../modules/assistent/handelnKonto.js", async (o) => ({ ...(await o()), kontoHandelnAn: () => true }));
import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { KARTE, laden, lauf, welt } from "../ma2-sprache-1224/_lauf.js"; import MEINE from "./smart1-sinn-saetze-1225.js"; import { smart1Sinn } from "../../modules/assistent/voll1224/smart1Sinn1225.js";
schalterLeserSetzen(() => KARTE); afterAll(() => schalterLeserSetzen(null));
const D = new URL("../wily-saetze-1225/", import.meta.url), DATEIEN = fs.readdirSync(D).filter((f) => f.endsWith(".js") && !f.endsWith(".test.js")).map((f) => f.slice(0, -3));
let W; beforeAll(async () => { await laden(); W = welt(); });
const falsch = (l) => l.flatMap(([drole, satz, soll]) => { const r = lauf(satz, drole, W, 0, true); return soll.split("|").some((z) => (r.ziel || []).includes(z)) ? [] : [`${drole} | ${satz} : ${soll}, kam ${(r.ziel || []).join(",")} (${String(r.text).slice(0, 60)})`]; });
describe.each(DATEIEN)("%s, wie die App liest", (datei) => { it("jeder Satz kommt an seinem Ziel an", async () => { expect(falsch((await import(`../wily-saetze-1225/${datei}.js`)).default)).toEqual([]); }, 240000); });
it("Dialekt, Diktat, Tippfehler und Umwege kommen an", () => { expect(MEINE.length).toBeGreaterThan(50); expect(falsch(MEINE)).toEqual([]); }, 240000);
it("im Zweifel eine Frage mit Knöpfen, nie eine geratene Karte", () => { const r = smart1Sinn("Trag bei der Aufgabe Zaun den neuen Stand ein", { welt: W, jetzt: new Date("2026-12-24T09:00:00Z"), drole: "chefin" }); expect(r.satz).toBeUndefined(); expect(r.wahl.length).toBeGreaterThan(1); });
it("was einem anderen Bereich gehört, bleibt liegen", () => { for (const s of ["Joris Unterweisung Funk raus", "neuer Lehrgang Joris: Funk", "Frag in der Klärung nach, wann er da war", "Fürs nächste Mitarbeitergespräch bei Dario notieren: sehr zuverlässig am Funk"]) expect(smart1Sinn(s, { welt: W, jetzt: new Date("2026-12-24T09:00:00Z"), drole: "chefin" }), s).toBeNull(); });
