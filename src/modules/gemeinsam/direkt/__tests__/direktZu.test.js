/* global d, neu, klicks */   // posés dans la page du banc
// « Direkt zu » : un clic refait le chemin (onglet puis panneau), ne touche jamais un geste, ne montre que ce que le profil a déjà. Vrai Chromium, page inventée.
import { describe, it, expect, beforeAll, beforeEach, afterAll } from "vitest";
import fs from "node:fs";
import { createRequire } from "node:module";
import { DIREKT_ZU, ZIELE, zieleFuer } from "../direktZu.js";

const { chromium } = createRequire(import.meta.url)("playwright"), CODE = fs.readFileSync(new URL("../direktZu.js", import.meta.url), "utf8");
let b, ctx, p; const fehler = [];
beforeAll(async () => { b = await chromium.launch(); ctx = await b.newContext();
  await ctx.route("**/*", (r) => r.fulfill(r.request().url().endsWith("/d.js") ? { contentType: "text/javascript", body: CODE } : { contentType: "text/html", body: "<!doctype html><body></body>" })); }, 60000);
afterAll(async () => { if (b) await b.close(); expect(fehler).toEqual([]); });
beforeEach(async () => {
  if (p) await p.close(); p = await ctx.newPage(); p.on("pageerror", (e) => fehler.push(String(e))); await p.goto("https://app.invalid/x");
  await p.addScriptTag({ type: "module", content: 'import * as d from "/d.js"; Object.assign(window, { d, klicks: [], neu: (h) => { const x = document.createElement("div"); x.innerHTML = h; document.body.append(x); const e = x.firstElementChild; e.addEventListener("click", () => window.klicks.push(e.id)); return e; } });' });
  await p.waitForFunction(() => !!window.d);
});
const g = (...v) => ({ glieder: v.map((view) => ({ view })) });

describe("Direkt zu", () => {
  it("la table : des mots simples, sans doublon, des chemins lisibles ; seulement les onglets que le profil a", async () => {
    expect(DIREKT_ZU).toBe("ui:direkt_zu_1223");
    for (const l of Object.values(ZIELE)) { expect(new Set(l.map((x) => x.id)).size).toBe(l.length); for (const x of l) { expect(x.wort).not.toMatch(/Netz|;|—/); expect(x.weg.length).toBeGreaterThan(1); } }
    expect(await p.evaluate((w) => w.every((x) => { try { document.querySelector(x); return true; } catch { return false; } }), Object.values(ZIELE).flat().flatMap((x) => x.weg))).toBe(true);
    expect(zieleFuer({ id: "tagesbericht", ...g("ziele", "cockpit") }).map((x) => x.id)).toEqual(["ziel", "entwicklung"]);
    for (const z of [{ id: "qualitaet", ...g("abweichungen") }, { id: "unbekannt", ...g("lohn") }, null]) expect(zieleFuer(z)).toEqual([]);
  });
  it("LN-Versand : les onglets visés par leur place sont toujours les bons", () => {
    const q = fs.readFileSync(new URL("../../../projekte/lnVersand/LnVersandSchirm.jsx", import.meta.url), "utf8"), r = [.../const REITER = (\[\[.*?\]\]);/.exec(q)[1].matchAll(/\["(\w+)"/g)].map((m) => m[1]);
    for (const x of ZIELE.projekt.slice(1)) expect(r[Number(/nth-of-type\((\d)\)/.exec(x.weg[1])[1]) - 1]).toBe(x.id);
  });
  it("onglet, puis panneau qui arrive plus tard ; chaque pas une seule fois ; un pas absent est sauté", async () => {
    const r = await p.evaluate(async () => { const a = neu('<button role="tab" id="a" aria-selected="false">A</button>');
      a.addEventListener("click", () => { a.setAttribute("aria-selected", "true"); setTimeout(() => { const x = neu('<button id="b" aria-expanded="false">B</button>'); x.addEventListener("click", () => x.setAttribute("aria-expanded", "true")); }, 150); });
      return [await d.springe(["#a", "#fehlt", "#b"], { takt: 10 }), klicks, document.activeElement.id]; });
    expect(r).toEqual([true, ["a", "b"], "b"]);
  });
  it("ressourcen:platz_1223 : le but dans une ligne fermée s'ouvre (la première seulement) ; un autre dépliant ou une ligne cachée ne bouge pas", async () => {
    expect(await p.evaluate(async () => { const z = neu('<div><details class="pz"><summary>1</summary><p class="z">a</p></details><details class="pz"><summary>2</summary><p class="z">b</p></details></div>');
      return [await d.springe([".z"], { takt: 10 }), ...[...z.children].map((x) => x.open)]; })).toEqual([true, true, false]);
    expect(await p.evaluate(async () => { const z = neu('<div><details><summary>1</summary><p class="y">a</p></details><div hidden><details class="pz"><summary>2</summary><p class="y">b</p></details></div></div>');
      return [await d.springe([".y"], { takt: 10, frist: 60 }), ...[...z.querySelectorAll("details")].map((x) => x.open)]; })).toEqual([false, false, false]);
  });
  it("déjà ouvert : rien n'est refermé, seulement montré ; <details> aussi", async () => {
    expect(await p.evaluate(async () => { neu('<button id="b" aria-expanded="true">B</button>'); return [await d.springe(["#a", "#b"], { takt: 10 }), klicks.length]; })).toEqual([true, 0]);
    expect(await p.evaluate(async () => { const x = neu('<details><summary id="s">S</summary><p>da</p></details>'); return [await d.springe(["#s"], { takt: 10 }), x.open, await d.springe(["#s"], { takt: 10 }), x.open]; })).toEqual([true, true, true, true]);
  });
  it("la ligne ouverte laisse sa place à sa liste : l'endroit est quand même montré", async () => {
    expect(await p.evaluate(async () => { document.body.style.height = "9000px"; const x = document.createElement("div"); x.style.cssText = "position:absolute;top:4000px"; x.innerHTML = '<button id="z" aria-expanded="false">Zeile</button>'; document.body.append(x); x.firstElementChild.addEventListener("click", () => { x.innerHTML = "<ul><li>Liste</li></ul>"; }); return [await d.springe(["#z"], { takt: 10 }), scrollY > 3000]; })).toEqual([true, true]);
  });
  it("A4 · un volet du Material (ancre + classe « on ») est un onglet ; un endroit de la page est montré, jamais touché", async () => {
    expect(await p.evaluate(async () => { const v = neu('<button id="v" data-anker="mat-volet-abgleich">Lager-Abgleich</button>'); v.addEventListener("click", () => { v.className = "on"; });
      neu('<section id="s" data-anker="fuhrpark-zuordnen-sofort">Fahrer</section>'); const a = await d.springe(["#v"], { takt: 10 }), b = await d.springe(["#v"], { takt: 10 }), c = await d.springe(["#v", "#s"], { takt: 10 }); return [a, b, c, klicks]; })).toEqual([true, true, true, ["v"]]);
    expect(await p.evaluate(async () => { document.body.style.height = "9000px"; const s = document.querySelector("#s"); s.style.cssText = "position:absolute;top:3000px"; setTimeout(() => scrollTo(0, 0), 60); setTimeout(() => { s.style.top = "4000px"; }, 120);
      const da = await d.springe(["#s"], { takt: 30 }); return [da, Math.abs(s.getBoundingClientRect().top - innerHeight / 6) < 9]; })).toEqual([true, true]);   // la page remonte, la carte descend : l'endroit reste montré
    expect(await p.evaluate(async () => { setTimeout(() => { document.dispatchEvent(new Event("wheel")); scrollTo(0, 0); }, 60); await d.springe(["#s"], { takt: 30 }); return scrollY; })).toBe(0);   // la personne a pris la main
    expect(await p.evaluate(async () => { scrollTo(0, 0); const k = document.createElement("div"); k.style.cssText = "position:absolute;top:2000px;height:50px;overflow:auto"; k.innerHTML = '<section id="i">in der Karte</section><div style="height:40px"></div>'; document.body.append(k);
      await d.springe(["#i"], { takt: 10 }); return Math.abs(document.querySelector("#i").getBoundingClientRect().top - innerHeight / 6) < 60; })).toBe(true);   // une boîte qui déborde d'un rien n'arrête pas le chemin
    expect(zieleFuer({ id: "kraftstoff", ...g("eingang") }).map((x) => x.id)).toEqual(["anfragen", "ausgabe"]);
    expect(zieleFuer({ id: "fuhrpark", ...g("fzliste") })).toEqual([]);
  });
  it("jamais un geste ; introuvable ou personne partie : faux, sans rien toucher", async () => {
    expect(await p.evaluate(async () => { neu('<button id="b">Speichern</button>'); return [await d.springe(["#a", "#b"], { takt: 10 }), await d.springe(["#x"], { takt: 5, frist: 40 }), await d.springe(["#b"], { ab: () => true }), klicks.length]; })).toEqual([false, false, false, 0]);
  });
});
