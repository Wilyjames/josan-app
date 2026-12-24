// La ligne et sa feuille (Chef, 23.12., 19:40), dans un vrai navigateur à 360 : hauteur, cinq puis toutes, mêmes gestes, aucun « Zurück » mort.
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buendeln, chromiumOeffnen } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";
import { kurzGeste, kurzTag, kurzTitel, ohneTag, ortVon } from "../zeile.js";

const EINGANG = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { Zn, ZnListe } from "src/modules/zwillingNeu/kern/Karten.jsx";
const L = Array.from({ length: 12 }, (_, i) => ({ id: "e" + i, was: i === 1 ? "Vor dem Einsatz fehlt ein Pflicht-Nachweis für die ganze Kolonne" : "Schicht ohne Besetzung", wo: "Musterstadt Gbf Nord " + i, wann: "Sa 26.12.2026, 06:00 Uhr", folge: "Die Schicht fällt aus.", bis: "Sa 26.12.2026", warumDu: "Deine Aufgabe als Einsatzleiter.", geste: "Schicht besetzen", schwere: i ? "orange" : "rot", ziel: { view: "x", pfad: "/ziel" } }));
window.auf = []; window.gehoert = 0; addEventListener("popstate", () => { window.gehoert++; }); window.start = history.length;
createRoot(document.getElementById("wurzel")).render(h(Zn, null, h(ZnListe, { eintraege: L, oeffnen: (z, e) => { window.auf.push([z.pfad, e.id, !!document.querySelector("dialog")]); } })));
`;
let C, p;
beforeAll(async () => { C = await chromiumOeffnen(); if (!C.grund) { p = await C.seite(await buendeln(EINGANG)); await p.setViewportSize({ width: 360, height: 780 }); await p.addStyleTag({ content: `:root{--fs-xs:.75rem;--fs-sm:.875rem;--fs-md:1rem;--fs-lg:1.125rem;--fs-2xl:1.5rem}body{margin:0}${readFileSync(new URL("../stil.css", import.meta.url), "utf8")}` }); } }, 120000);
afterAll(async () => { if (C && C.browser) await C.browser.close(); });

describe("eine Zeile je Sache", () => {
  it("kurze Worte: Verb, Tag, Ort", () => {
    expect(kurzGeste("Leistungsnachweis öffnen")).toBe("Öffnen"); expect(kurzGeste("Schicht besetzen")).toBe("Besetzen"); expect(kurzGeste("Zusagen oder absagen")).toBe("Antworten"); expect(kurzGeste("Zur Lage")).toBe("Zur Lage");
    expect(kurzTag({ wann: "Sa 26.12.2026, 06:00 Uhr" })).toBe("Sa 26.12."); expect(kurzTag({ bis: "01.12.2026", seit: "2026-12-01", tag: "2026-12-01" })).toBe("seit 01.12."); expect(kurzTag({ bis: "heute" })).toBe("bis heute"); expect(kurzTag({})).toBe("");
    expect(kurzTitel({ was: "Testdorf BÜ: ein Sicherungsposten fehlt" })).toBe("Testdorf BÜ: Sicherungsposten fehlt"); expect(kurzTitel({ was: "Testdorf BÜ: ein Sicherungsposten fehlt", wo: "Testdorf BÜ" })).toBe("Sicherungsposten fehlt"); expect(kurzTitel({ was: "Testdorf BÜ: kein nutzbares Fahrzeug im Team", wo: "Testdorf BÜ" })).toBe("Kein nutzbares Fahrzeug im Team"); expect(kurzTitel({ was: "Lang", kurz: "Kurz" })).toBe("Kurz"); expect(kurzTitel({ was: "Eine Schicht hat keine Besetzung" })).toBe("Schicht ohne Besetzung"); expect(kurzTitel({ was: "Einer Person fehlt etwas" })).toBe("Einer Person fehlt etwas");
    expect(kurzGeste("Material-Position der Woche bearbeiten")).toBe("Bearbeiten"); expect(kurzGeste("Status der Aufgabe setzen")).toBe("Status setzen"); expect(kurzGeste("Bestätigung nachfassen")).toBe("Nachfassen");
    expect(ortVon({ was: "Nord: niemand eingeteilt", wo: "Nord" })).toBe(null);
  });
  it("nach einem Zustand nennt die Frist sich selbst: nie « ungültig · bis »", () => {
    const f = "Der Führerschein eines Fahrers ist am Schichttag nicht gültig";
    expect(kurzTag({ was: f, bis: "04.01.2027" })).toBe("zu erledigen bis 04.01."); expect(kurzTag({ was: f, bis: "01.12.2026", vorbei: true })).toBe("überfällig seit 01.12.");
    expect(kurzTag({ was: f, wann: "Mo 04.01.2027, 06:00 Uhr" })).toBe("Mo 04.01."); expect(kurzTag({ was: "Die Rechnung für diese Woche fehlt", bis: "04.01.2027" })).toBe("bis 04.01.");
  });
  it("der Tag steht nur einmal; ein anderer Tag bleibt im Titel", () => {
    expect(ohneTag("Mo 28.12.2026 um 07:00 Uhr fehlt ein Fahrzeug", "bis Mo 28.12.2026, 07:00 Uhr")).toBe("Fahrzeug fehlt"); expect(ohneTag("Morgen um 07:00 Uhr fehlt ein Fahrzeug", "bis morgen, 07:00 Uhr")).toBe("Fahrzeug fehlt");
    expect(ohneTag("Sicherungsposten fehlt am Fr 25.12.2026", "bis Fr 25.12.2026, 06:00 Uhr")).toBe("Sicherungsposten fehlt");
    for (const [t, b] of [["Mo 28.12.2026 um 07:00 Uhr fehlt ein Fahrzeug", "bis heute, 07:00 Uhr"], ["Sicherungsposten fehlt am Fr 25.12.2026", ""], ["Bett fehlt", "bis morgen"]]) expect(ohneTag(t, b)).toBe(t);
  });
  it("44 bis 56 px, fünf Zeilen, dann alle; nichts Erklärendes auf der Seite", async () => {
    expect(C.grund || "").toBe(""); expect(p.fehler).toEqual([]);
    const hoch = () => p.$$eval(".zn-zeile", (l) => l.map((x) => x.getBoundingClientRect().height)); const h = await hoch(); expect(h).toHaveLength(5); for (const x of h) expect(x).toBeGreaterThanOrEqual(44);
    // au téléphone rien ne se coupe (COORD2, 24.12.) : une ligne qui tient reste entre 44 et 56 px, un titre ou un lieu trop long prend une ligne de plus
    const zeilen = await p.$$eval(".zn-zeile", (l) => l.map((x) => { const u = (e) => { const r = document.createRange(); r.selectNodeContents(e); return new Set([...r.getClientRects()].map((q) => Math.round(q.bottom / 8))).size > 1; }, t = x.querySelector("strong"), k = x.querySelector("small"); return { h: x.getBoundingClientRect().height, um: u(t) || (!!k && u(k)), ganz: [t, k].every((e) => !e || e.scrollWidth <= e.clientWidth + 1) }; }));
    for (const z of zeilen) { expect(z.ganz).toBe(true); expect(z.h).toBeLessThanOrEqual(z.um ? 76 : 56); }
    // der Tag ist immer ganz zu lesen, der Knopf hat eine Zeile
    expect(await p.$$eval(".zn-zeile small b", (l) => l.map((b) => { const r = b.getBoundingClientRect(), z = b.closest("button").getBoundingClientRect(); return b.textContent === "Sa 26.12." && b.scrollWidth <= Math.ceil(r.width) + 1 && r.right <= z.right + 1; }))).toEqual(Array(5).fill(true));
    for (const x of await p.$$eval(".zn-zeile>.zn-knopf", (l) => l.map((k) => k.getBoundingClientRect().height))) expect(x).toBeLessThanOrEqual(46);
    expect(await p.locator("body").innerText()).not.toMatch(/Sonst|Deine Aufgabe|Mehr dazu|Bis:/); expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    await p.getByText("Alle zeigen (12)").click(); expect(await hoch()).toHaveLength(12); expect(await p.$$eval(".zn-zeile", (l) => l.map((x) => x.dataset.eintrag))).toEqual(Array.from({ length: 12 }, (_, i) => `e${i}`));
  });
  it("der kurze Knopf öffnet sofort; die Zeile öffnet das Blatt mit allem; sein Knopf öffnet dasselbe, das Blatt ist dann zu und kein leeres Zurück bleibt", async () => {
    await p.locator('[data-eintrag="e2"] .zn-knopf').click(); expect(await p.evaluate(() => window.auf)).toEqual([["/ziel", "e2", false]]);
    await p.locator('[data-eintrag="e2"] .zn-zeile-text').click(); const b = p.locator("dialog[open]"); await b.waitFor(); const t = await b.innerText(); for (const w of ["Sonst:", "Bis:", "Deine Aufgabe als Einsatzleiter.", "Mehr dazu", "Schicht besetzen", "06:00 Uhr"]) expect(t).toContain(w);
    await b.getByText("Schicht besetzen").click(); await p.waitForFunction(() => window.auf.length === 2); expect(await p.evaluate(() => window.auf[1])).toEqual(["/ziel", "e2", expect.any(Boolean)]);
    await p.waitForFunction(() => !document.querySelector("dialog"));
  });
  it("Schließen, Escape, Hintergrund und Zurück schließen das Blatt", async () => {
    for (const zu of [() => p.getByText("Schließen").click(), () => p.keyboard.press("Escape"), () => p.mouse.click(180, 20), () => p.evaluate(() => history.back())]) {
      await p.locator('[data-eintrag="e3"] .zn-zeile-text').click(); await p.locator("dialog[open]").waitFor(); await zu(); await p.waitForFunction(() => !document.querySelector("dialog"));
    }
    // une seule entrée de plus, quel que soit le nombre de feuilles ; fermée par un bouton, « Zurück » en sort d'un coup
    const vor = await p.evaluate(() => history.length); for (let i = 0; i < 3; i++) { await p.locator('[data-eintrag="e3"] .zn-zeile-text').click(); await p.getByText("Schließen").click(); } expect(await p.evaluate(() => history.length)).toBe(vor); expect(await p.evaluate(() => !!history.state.znBlatt)).toBe(true);
    expect(await p.evaluate(() => window.auf.length)).toBe(2); expect(await p.evaluate(() => window.gehoert)).toBe(1); expect(p.fehler).toEqual([]);
  });
});
