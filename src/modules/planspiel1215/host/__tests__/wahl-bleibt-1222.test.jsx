// AU-6.10 (C4, 22.12) : l'app change pendant « Wenn? ». Le choix suit la personne regardée ; si elle n'y est plus, l'écran le dit et « Übernehmen » attend un nouveau choix.
// Le vrai écran dans Chromium, le vrai moteur, une semaine inventée (_wennEinsWelt.js). Rien n'est écrit, rien ne sort de la page.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buendeln, chromiumOeffnen } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";
import { wahlWieder, ereignisseKey } from "../wennEinsOptionen1222.js";

const EINGANG = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { gesamtPruefen } from "src/modules/v2/szenario/gesamt.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import * as M from "src/modules/planspiel1215/host/wennEinsModell1222.js";
import { WennEinsOptionen } from "src/modules/planspiel1215/host/WennEinsOptionen1222.jsx";
import { weltStand, H, P, LESER } from "src/modules/planspiel1215/host/__tests__/_wennEinsWelt.js";
schalterLeserSetzen(() => ({ "plan.sperre_serveur": "ein" }));
const E = [M.ereignis("person", P.SA2)], merk = {}, Hand = { Angebot: () => h("i", { "data-hand": "" }, "Hand") };
// Carla (SA-3) et Dora sont libres ; "ohne" : celle qui vient de se dire absente ce soir-là
const stand = (ohne) => { const s = weltStand(); s.sd.mitarbeiter.push({ id: "p14", name: "Dora SA-4", kuerzel: "K-SA4", gesperrteFunktionen: ["100"] }); s.verf.p14 = { ...s.verf[P.SA3] }; s.qualis.push({ maId: "p14", name: "Prüfungsschein SAKRA", ablauf: "2027-06-30" });
  const id = { Carla: P.SA3, Dora: "p14" }[ohne]; if (id) s.verf[id] = { ...s.verf[id], "2026-12-15": "nein" }; return s; };
let wurzel = null;
window.zeigen = (ohne) => { if (wurzel) wurzel.unmount(); const el = document.getElementById("wurzel"); wurzel = createRoot(el); const b = M.basisLesen(stand(ohne), { heute: H, profil: "chefin", leser: LESER }), r = M.durchspielen(b, E);
  wurzel.render(h(WennEinsOptionen, { b, r, ereignisse: E, namen: new Map(), rechnen: async (w) => gesamtPruefen(w), merk, schluessel: "s", Zeile: () => null, Hand })); };
window.lage = () => ({ weg: (document.querySelector("[data-wo-weg]") || {}).textContent || "", hand: document.querySelectorAll("[data-hand]").length,
  an: [...document.querySelectorAll("[data-wo-option]")].filter((k) => k.getAttribute("aria-pressed") === "true").map((k) => (k.querySelector("[data-wo-wer-kurz]") || {}).textContent) });
`;
let C, skript;
beforeAll(async () => { C = await chromiumOeffnen(); if (!C.grund) skript = await buendeln(EINGANG); }, 180000);
afterAll(async () => { if (C && C.browser) await C.browser.close(); });

/** Choisit la possibilité qui n'est PAS recommandée, puis l'app relit (`ohne(nom choisi)` : qui n'est plus libre). */
async function spielen(ohne, danach = async () => null) {
  const p = await C.seite(skript); const fertig = () => p.waitForSelector("[data-hand],[data-wo-weg]");
  await p.evaluate(() => window.zeigen(null)); await p.waitForSelector('[data-wo-option][aria-pressed="false"]');
  const name = await p.textContent('[data-wo-option][aria-pressed="false"] [data-wo-wer-kurz]'); await p.click('[data-wo-option][aria-pressed="false"]');
  const vor = await p.evaluate(() => window.lage());
  await p.evaluate((x) => window.zeigen(x), ohne(name.replace("mit ", "").split(" ")[0])); await fertig();
  const nach = await p.evaluate(() => window.lage()), rest = await danach(p), fehler = p.fehler; await p.close(); return { name, vor, nach, rest, fehler };
}

describe("le choix après une relecture de l'app", () => {
  it("la personne choisie n'y est plus : c'est dit, rien n'est coché, pas d'« Übernehmen » ; un nouveau choix le rend", async (ctx) => {
    if (C.grund) return ctx.skip();
    const r = await spielen((n) => n, async (p) => { await p.click("[data-wo-weg] button, [data-wo-option]"); return p.evaluate(() => window.lage()); });
    expect(r.fehler).toEqual([]); expect(r.vor).toMatchObject({ weg: "", hand: 1, an: [r.name] });
    expect(r.nach.weg).toContain(r.name.replace("mit ", "")); expect(r.nach.weg).toContain("gibt es so nicht mehr"); expect(r.nach).toMatchObject({ hand: 0, an: [] });
    expect(r.rest).toMatchObject({ weg: "", hand: 1 });
  }, 60000);
  it("la même personne y est encore : elle reste choisie, sans message", async (ctx) => {
    if (C.grund) return ctx.skip();
    const r = await spielen(() => null);
    expect(r.fehler).toEqual([]); expect(r.nach).toEqual({ weg: "", hand: 1, an: [r.name] });
  }, 60000);
  it("sans clic : la personne recommandée n'est plus libre → c'est dit, rien de coché, pas d'« Übernehmen » ; encore libre → rien ne bouge", async (ctx) => {
    if (C.grund) return ctx.skip();
    const p = await C.seite(skript), fertig = () => p.waitForSelector("[data-hand],[data-wo-weg]");
    await p.evaluate(() => window.zeigen(null)); await fertig();
    const vor = await p.evaluate(() => window.lage()); expect(vor).toMatchObject({ weg: "", hand: 1 }); expect(vor.an).toHaveLength(1);
    await p.evaluate(() => window.zeigen(null)); await fertig(); expect(await p.evaluate(() => window.lage())).toEqual(vor);
    const name = vor.an[0].replace("mit ", "").split(" ")[0]; expect(["Carla", "Dora"]).toContain(name);
    await p.evaluate((x) => window.zeigen(x), name); await fertig(); const nach = await p.evaluate(() => window.lage());
    expect(nach.weg).toContain("Die Empfehlung"); expect(nach.weg).toContain(name); expect(nach).toMatchObject({ hand: 0, an: [] });
    await p.click("[data-wo-weg] button, [data-wo-option]"); expect(await p.evaluate(() => window.lage())).toMatchObject({ weg: "", hand: 1 });
    expect(p.fehler).toEqual([]); await p.close();
  }, 60000);
  it("une autre semaine : l'ancien choix ne compte pas", () => { expect(wahlWieder({ ev: ereignisseKey([], "KW1"), inhalt: "y", name: "A" }, [], [{}], "KW2")).toBeNull(); });
  it("d'autres événements : l'ancien choix ne compte pas", () => { expect(wahlWieder({ ev: "x", inhalt: "y", name: "A" }, [], [{}])).toBeNull(); });
});
