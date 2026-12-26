// A4, 26.12.2026 — Fahrgeld einer Person : die App hat dafür kein Feld und keinen Satz je Kilometer. Kilometer werden nie zu Stunden ; alles Gesagte bleibt im Merker und in der Aufgabe. Alles erfunden.
import { it, expect, vi } from "vitest"; import * as A from "./a4-welt-1225.js"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = { "josan:zwilling_eins_1223": "an", "josan:wissen_voll_1213": "an" };
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
const { unterwegs } = await import("../../modules/assistent/unterwegs.js"), { bueroBefehl } = await import("../../modules/assistent/handelnBuero.js"), { lohnOrdre } = await import("../../modules/assistent/lohnOrdre1224.js"); schalterLeserSetzen(() => KARTE);
const o = { welt: A.welt, kontext: { drole: "lohn" }, jetzt: A.JETZT };
it.each(["trag dem bruno für november zweihundert kilometer fahrgeld ein", "Fahrgeld Cleo Dezember, hundertzwanzig Kilometer, abrechnen bitte", "wir müssen dem linus noch fahrtkosten bezahlen, 60 euro letzte woche", "Kilometergeld für Linus nachtragen, 60 km am 22.", "Fahrgeld bei Joris ab Januar auf 38 Cent pro Kilometer setzen"])("%s", (q) => {
  const r = lohnOrdre(q, o); expect(r && r.antwort && r.antwort.kopf).toMatch(/^Fahrgeld führt die App nicht/u); expect(r.antwort.chips.map((c) => c.text)).toContain("Aufgabe für die Lohnbuchhaltung"); expect(r.antwort.chips.at(-1).frage).toContain(q.replace(/[.\s]+$/u, "").slice(-12));
  expect(A.satzVon(q, "lohn", { bueroBefehl, unterwegs })).not.toMatch(/Stunden(?:satz)? (?:ab|ein)/u);
});
it("Stunden bleiben Stunden, der Vergleich mit der Unterkunft bleibt ein Vergleich", () => {
  expect(A.satzVon("rechne für cleo gestern 8 stunden ab, länger geblieben", "lohn", { bueroBefehl, unterwegs })).toMatch(/8 Stunden/u);
  expect(lohnOrdre("Vergleich die Fahrtkosten nach Testdorf mit der Unterkunft", o)?.antwort).toBeFalsy();
});
