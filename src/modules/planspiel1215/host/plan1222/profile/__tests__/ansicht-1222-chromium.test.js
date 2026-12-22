// PLANSPIEL · PLAN 1222 · profile/ — les vues dans un vrai navigateur, sur la scène inventée (_buehne.jsx). Vrais clics, aucun réseau.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { chromium } from "playwright";
import fs from "node:fs";
import { buehneBauen, buehneSeite } from "./_bauen.mjs";
import { PROFILE } from "../daten.js";

let browser, aus, page;
beforeAll(async () => { [browser, aus] = await Promise.all([chromium.launch(), buehneBauen()]); page = await buehneSeite(browser, aus); }, 180000);
afterAll(async () => { if (browser) await browser.close(); if (aus) fs.rmSync(aus, { recursive: true, force: true }); });
const malen = async (was, o) => { await page.evaluate(([w, x]) => window.malen(w, x), [was, o]); await page.waitForSelector(".p22b"); };
const text = () => page.evaluate(() => document.body.innerText);
const zahl = (s) => page.locator(s).count();
const reiter = (n) => page.getByRole("tab", { name: n }).click();
const last = (p) => page.locator(`[data-last="${p}"] .psd-zeile-wert`).innerText();

describe("die Organisation", () => {
  it("fünf Reiter, 15 Profile, ein Klick öffnet das Profil", async () => {
    await malen("planb"); expect(await page.getByRole("tab").allInnerTexts()).toEqual(["Profile", "Funktionen", "Module", "Zeilen", "Last"]); expect(await zahl("[data-profil]")).toBe(15);
    expect(await page.locator('[data-profil="master"]').innerText()).toContain("nicht gelesen"); await page.click('[data-profil="lnb"]'); expect(await page.evaluate(() => window.ZOOM)).toEqual(["profil", "lnb"]);
  });
  it("eine Zeile anfassen: wer sie bekommt, nach welcher Regel, was sie berührt; Modul und zurück", async () => {
    await malen("planb"); await reiter("Zeilen"); expect(await page.getByRole("status").innerText()).toBe("1.535 Zeilen von 1.535");
    await page.getByRole("searchbox").fill("Plan senden"); await page.locator("[data-zeile-id]").first().click(); expect(await zahl("[data-empfaenger]")).toBeGreaterThan(1);
    const t = await text(); expect(t).toContain("Regel 1, Fachprofil"); expect(t).toContain("Was sie noch berührt"); expect(t).toMatch(/Stufe \d/);
    await page.getByRole("button", { name: "Modul ansehen" }).click(); expect(await zahl("[data-modul]")).toBe(1); await page.getByRole("button", { name: "Zeilen ansehen" }).click(); expect(await text()).toContain("aufheben");
  });
  it("Abwesenheit spielen: die Zeilen gehen zur Vertretung und kommen zurück, die Szene zeichnet neu", async () => {
    await malen("planb"); await reiter("Last"); const vorher = await last("teamleiter"); await page.click('[data-last="einsatzleiter"]'); expect(await last("einsatzleiter")).toBe("0"); expect(await last("teamleiter")).not.toBe(vorher);
    expect(await page.evaluate(() => [window.NEU, window.modell().linien.filter((l) => l.art === "vertretung").map((l) => `${l.von}>${l.nach}`)])).toEqual([1, ["prof.einsatzleiter>prof.teamleiter"]]);
    await page.click('[data-last="einsatzleiter"]'); expect(await last("teamleiter")).toBe(vorher);
  });
  it("73 Module in 9 Bereichen; 17 Funktionen mit Träger und Vertretung", async () => {
    await malen("planb"); await reiter("Module"); const b = page.locator(".p22b-wahl button"); expect(await b.count()).toBe(9); let sum = 0; for (let i = 0; i < 9; i += 1) { await b.nth(i).click(); sum += await zahl("[data-modul-zeile]"); } expect(sum).toBe(73);
    await reiter("Funktionen"); expect(await zahl("[data-funktion]")).toBe(17); expect(await text()).toContain("abwesend bis 30.12.2026");
  });
});

describe("Mein Zwilling", () => {
  it("höchstens drei Aktionen; ein fremdes Profil zeigt keine Aufgaben; ohne Lesung nie „Alles erledigt“", async () => {
    await malen("mein", { id: "lnb", profil: "lnb" }); const n = await zahl("[data-aktion]"); expect(n).toBeGreaterThan(0); expect(n).toBeLessThan(4);
    await malen("mein", { id: "lnb", profil: "lnb", fakten: false }); expect(await text()).toContain("Der Zwilling hat deine Liste noch nicht geladen.");
    for (const p of PROFILE) { await malen("mein", { id: p, leer: p === "qm" }); const t = await text(); expect(t).not.toMatch(/undefined|NaN|\[object/); expect(t).not.toContain("Alles erledigt"); }
    expect(await text()).toMatch(/Was ansteht, sieht und entscheidet .+ selbst\./);
  });
  it("jedes der 15 Profile hat seinen gezeichneten Kreis; die Lesung, die fehlt, steht einmal da", async () => {
    for (const p of PROFILE) { await malen("mein", { id: p, profil: p }); expect(await zahl(".p22k-schritt")).toBe(5); expect(await zahl(".p22k-schritt[data-psd-zustand]:not([data-schritt=stoerung])")).toBe(1); expect(await zahl("[data-aktion]")).toBeLessThan(4);
      await malen("mein", { id: p, profil: p, leer: true }); expect(((await page.locator(".p22b > :not(details)").allInnerTexts()).join(" ").match(/nicht gelesen/gi) || []).length, p).toBeLessThan(5); }
  });
  it("eine Maßnahme: Fall wählen, dann die Hand; sind alle Ziele erreicht, steht es da", async () => {
    await malen("mein", { id: "unterkunft", profil: "unterkunft" }); await page.getByRole("button", { name: "Aufgabe zuweisen" }).first().click(); await page.locator("[data-fall]").first().click();
    await page.waitForSelector("[data-hand-gesten]"); expect(await page.locator("[data-hand-gesten]").innerText()).toContain("Aufgabe zuweisen"); expect(page.fremd).toEqual([]);
    await malen("mein", { id: "fahrgemeinschaft", profil: "fahrgemeinschaft", fertig: true }); expect(await text()).toContain("Alles erledigt"); expect(await text()).toContain("Der Regelkreis ist geschlossen");
  });
});

describe("in der Stadt von heute", () => {
  const warte = () => page.waitForTimeout(60);
  it("„Mein Platz“: der Block kommt dazu, der Text der Stadt bleibt; ein Neuzeichnen nimmt weder Stelle noch Feld weg", async () => {
    await page.evaluate(() => window.stadt({ frage: "platz" }).className); await page.waitForSelector(".pl-frage .p22-stadt .p22b"); const t = await text(); expect(t).toContain("Satz der Stadt"); expect(t).toContain("Rest der Stadt"); expect(t).toContain("Mein Regelkreis"); expect(t).toContain("Organisation");
    await reiter("Zeilen"); await page.getByRole("searchbox").fill("Plan"); const vorher = await page.evaluate(() => { const e = document.querySelector(".pl-blatt-i"); return new Promise((r) => { e.scrollTop = 300; requestAnimationFrame(() => requestAnimationFrame(() => r(e.scrollTop))); }); }); expect(vorher).toBeGreaterThan(200);
    await page.evaluate(() => window.repeindre()); await warte(); expect(await zahl(".p22-stadt")).toBe(1); expect(await page.evaluate(() => [document.querySelector(".pl-blatt-i").scrollTop, document.activeElement.type, document.activeElement.value])).toEqual([vorher, "search", "Plan"]);
  });
  it("die Gebäude: Profil, Funktion, Fenster und Zeile bekommen ihren Block, ein anderer Reiter und ein Bahnhof nicht", async () => {
    for (const [st, erwartet] of [[{ karte: "prof.qm" }, "Sein Regelkreis"], [{ karte: "fn.qm" }, "Wer trägt sie heute"], [{ karte: "mod.ln" }, "Was der Zwilling hier tut"], [{ zeile: 0 }, "Regel 1, Fachprofil"], [{ karte: "g3" }, null]]) {
      await page.evaluate((x) => { window.stadt(x); }, st); await warte(); const t = await text(); expect(t).toContain("Satz der Stadt"); if (erwartet) expect(t).toContain(erwartet); else expect(await zahl(".p22-stadt")).toBe(0);
    }
    await page.evaluate(() => { window.stadt({ karte: "prof.qm" }); }); await warte(); await page.evaluate(() => { document.querySelector(".pl-reiter button").dataset.reiter = "stellen"; document.querySelector(".pl-blatt-i").innerHTML = "x"; }); await warte(); expect(await zahl(".p22-stadt")).toBe(0);
  });
});

describe("die Form", () => {
  it("360, 390 und 1440: nichts ragt heraus, jede Taste ist groß genug, kein Auswahlmenü, kein fremder Aufruf, kein Fehler", async () => {
    const schlecht = [];
    for (const breite of [360, 390, 1440]) { await page.setViewportSize({ width: breite, height: 900 });
      for (const [was, o] of [["planb", {}], ["planb", { leer: true, fakten: false }], ...["funktionen", "module", "zeilen", "last"].flatMap((r) => [["planb", { wahl: { reiter: r } }], ["planb", { leer: true, wahl: { reiter: r } }]]), ...PROFILE.map((p) => ["mein", { id: p, profil: p }]), ["mein", { id: "einsatzleiter" }], ["mein", { id: "lnb", profil: "lnb" }]]) {
        await malen(was, o);
        schlecht.push(...(await page.evaluate(() => { const r = []; if (document.documentElement.scrollWidth > innerWidth) r.push(`breit ${document.documentElement.scrollWidth}`); if (document.querySelector("select")) r.push("select"); const t = document.querySelector(".psd-reiter"); if (t && t.scrollWidth > t.clientWidth + 1 && innerWidth >= 390) r.push("Reiter abgeschnitten");
          for (const b of document.querySelectorAll("button,input")) { const x = b.getBoundingClientRect(); if (x.height < 43.5) r.push(`klein ${b.textContent.slice(0, 20)} ${x.height}`); if (b.scrollWidth > b.clientWidth + 1) r.push(`abgeschnitten ${b.textContent.slice(0, 20)}`); }
          if (/undefined|NaN|\[object/.test(document.body.innerText)) r.push("roher Wert"); return r; })).map((x) => `${breite} ${was} ${JSON.stringify(o)} ${x}`));
      } }
    expect(schlecht).toEqual([]); expect(page.fremd).toEqual([]); expect(page.fehler).toEqual([]);
  }, 120000);
});
