// ============================================================
//  css:v2_feinschliff_1219 · PORTÉE (K-REVUE-2 D-1 et D-2, 19.12.2026) — dans Chromium (:has réel), sur un DOM de coque
//  construit depuis la VRAIE source du menu :
//   · la règle `.on` du menu latéral est LUE dans src/legacy/App.jsx (lecture seule) : si elle change, ce banc rougit ;
//   · les entrées et leurs Zentralen viennent de `menueZentrale` / `ZENTRALEN` (modules/gemeinsam/zentralen.js), non d'une copie.
//  Pour chaque écran : le menu (latéral + barre du bas) marqué `.on` comme l'app le marque, puis ce que l'écran rend.
//  Attendu : règles de page (hors `.v2e…`) présentes sur Lage V2 et MZ V2 seulement (témoins) ; 0 sur Assistent,
//  Entscheidungen (Zentrale « assistenz »), Lage sans carte V2, MZ V1, Planspiel, hôtes V1, app MA. Titre D9 : MZ V2 seul.
//  Contre-épreuve : l'ancienne portée par le menu (`:has([data-view=lage].on)`) serait VRAIE sur Assistent → détectée.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { ZENTRALEN, menueZentrale } from "../../../gemeinsam/zentralen.js";
import { FEIN_REGELN } from "../feinschliff1219.js";

const APP = fs.readFileSync(path.resolve(__dirname, "../../../../legacy/App.jsx"), "utf8");
const ON_REGEL = 'className={view===id||(zk&&zk.glieder.includes(view))?"on":""}';

// NAV de l'app, au format de App.jsx ([groupe, [[id, libellé, icône]…]]) : toutes les Zentralen + Mein Zwilling.
const NAV = [...ZENTRALEN.map((z) => [z.titel, z.glieder.map((g) => [g.view, g.view, ""])]), ["ZWILLING", [["mein_zwilling", "Mein digitaler Zwilling", ""]]]];
const IDS = NAV.flatMap(([, it]) => it.map(([id]) => id));
function menu(view) {   // la règle de App.jsx l.5358-5359, appliquée avec le vrai menueZentrale
  const knopf = (id) => { const mz = menueZentrale(id, NAV); const zk = mz && mz.kopf ? mz : null; const on = view === id || (zk && zk.glieder.includes(view)); return `<button data-view="${id}" class="${on ? "on" : ""}">${id}</button>`; };
  return `<nav class="side-nav">${IDS.map(knopf).join("")}</nav><nav class="mobbar">${IDS.slice(0, 3).map(knopf).join("")}</nav>`;
}
const KARTE = '<div class="v2e"><div class="v2e-karte v2e-neu"><span class="v2e-marke">neu · V2</span></div></div>';
const SCHIRM = {
  lageV2: ["lage", `<div data-anker="lage.tor">${KARTE}</div>`],
  lageOhneV2: ["lage", '<div data-anker="lage.tor"><section>Lage</section></div>'],
  assistent: ["assistent", "<section>Josan-Assistent</section>"],
  entscheidungen: ["entscheidungen", "<section>Entscheidungen</section>"],
  mzV2: ["mein_zwilling", `<div class="v2e"><div class="v2e-karte v2e-neu"><div class="v2mz-kopf">MZ</div></div></div>`],
  mzV1: ["mein_zwilling", "<section class=\"tb-mz\">Mein digitaler Zwilling</section>"],
  planspiel: ["mein_zwilling", `<div class="ps1215-tor" data-ps-tor="planspiel">${KARTE}</div>`],
  hostV1: ["plan", KARTE],
  ma: ["heute", `<div class="maapp">${KARTE}</div>`],
};
const SEITENREGELN = [];
for (const r of FEIN_REGELN) {
  if (r.startsWith(".v2e") || r.startsWith("@container v2e")) continue;
  const innen = r.startsWith("@") ? r.slice(r.indexOf("{") + 1, r.lastIndexOf("}")) : r;
  for (const m of innen.matchAll(/([^{}]+)\{[^{}]*\}/g)) SEITENREGELN.push(m[1].trim().replace(/::before$/, ""));
}
const TITEL = SEITENREGELN.filter((s) => s.includes("schale-schirm-titel"));
const ALT = "body:has([data-view=lage].on) .content";   // contre-épreuve : la portée de D-1, par le menu

let browser = null; let page = null;
beforeAll(async () => {
  const { chromium } = await import("playwright");
  browser = await chromium.launch({ args: ["--headless", "--no-sandbox"] });
  const ctx = await browser.newContext(); await ctx.route(/^https?:\/\//, (r) => r.abort());
  page = await ctx.newPage(); await page.setContent("<!doctype html><html><body></body></html>");
}, 120000);
afterAll(async () => { if (browser) await browser.close(); });

async function messen(name) {
  const [view, inhalt] = SCHIRM[name];
  const html = `<div class="shell">${menu(view)}<div class="main"><header class="mainbar"><div class="mainbar-t" data-anker="schale-schirm-titel"></div></header><main class="content">${inhalt}</main></div><button class="jd-knopf"><i class="jd-zahl">99+</i></button></div>`;
  return page.evaluate(([html, sel, titel, alt]) => {
    document.body.innerHTML = html;
    return { seite: sel.filter((s) => document.querySelector(s)).length, titel: titel.filter((s) => document.querySelector(s)).length, alt: !!document.querySelector(alt), lageOn: !!document.querySelector("[data-view=lage].on") };
  }, [html, SEITENREGELN, TITEL, ALT]);
}

describe("portée des règles de page (Chromium, menu réel)", () => {
  it("la règle `.on` du menu est bien celle de App.jsx (lecture seule) ; la Zentrale assistenz réunit lage, assistent, entscheidungen", () => {
    expect(APP.split(ON_REGEL).length - 1).toBeGreaterThan(0);
    const z = ZENTRALEN.find((x) => x.id === "assistenz");
    expect(z.glieder.map((g) => g.view)).toEqual(expect.arrayContaining(["lage", "assistent", "entscheidungen"]));
    expect(SEITENREGELN.length).toBeGreaterThan(4);
    expect(TITEL.length).toBe(1);
    for (const s of SEITENREGELN) expect(s).not.toMatch(/data-view|\.on\b/);   // jamais le menu ni la barre du bas
  });
  for (const [name, soll] of [["lageV2", true], ["mzV2", true]]) {
    it(`témoin : ${name} → règles de page présentes`, async () => { const m = await messen(name); expect(m.seite > 0).toBe(soll); });
  }
  for (const name of ["assistent", "entscheidungen", "lageOhneV2", "mzV1", "planspiel", "hostV1", "ma"]) {
    it(`${name} → aucune règle de page, aucun titre D9`, async () => { const m = await messen(name); expect(m.seite).toBe(0); expect(m.titel).toBe(0); });
  }
  it("titre D9 : MZ V2 seulement", async () => { expect((await messen("mzV2")).titel).toBe(1); expect((await messen("lageV2")).titel).toBe(0); });
  it("contre-épreuve : sur Assistent et Entscheidungen, [data-view=lage].on est VRAI (menu de la Zentrale) — l'ancienne portée aurait touché", async () => {
    for (const n of ["assistent", "entscheidungen"]) { const m = await messen(n); expect(m.lageOn).toBe(true); expect(m.alt).toBe(true); }
  });
});
