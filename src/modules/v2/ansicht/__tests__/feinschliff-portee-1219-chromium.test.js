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
import { FEIN_REGELN, FEIN_CSS } from "../feinschliff1219.js";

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
  // hôtes V1 de l'inventaire J × barre (COORD3 20:56Z) : DOM SYNTHÉTIQUE, aucune donnée réelle, aucun mot de paie
  gfcockpit: ["gfcockpit", `<section class="gf-kopf">Cockpit</section>${KARTE}<section><button>Öffnen</button></section>`],
  tagesberichte_team: ["tagesberichte_team", `<section>Berichte</section>${KARTE}<section><button>Öffnen</button></section>`],
  plan: ["plan", `<section>Wochenplan</section>${KARTE}<section><button>Öffnen</button></section>`],
  fuel: ["fuel", `<section>Kraftstoff</section>${KARTE}<section><button>Öffnen</button></section>`],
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
  for (const name of ["assistent", "entscheidungen", "lageOhneV2", "mzV1", "planspiel", "hostV1", "gfcockpit", "tagesberichte_team", "plan", "fuel", "ma"]) {
    it(`${name} → aucune règle de page, aucun titre D9`, async () => { const m = await messen(name); expect(m.seite).toBe(0); expect(m.titel).toBe(0); });
  }
  it("titre D9 : MZ V2 seulement", async () => { expect((await messen("mzV2")).titel).toBe(1); expect((await messen("lageV2")).titel).toBe(0); });
  it("contre-épreuve : sur Assistent et Entscheidungen, [data-view=lage].on est VRAI (menu de la Zentrale) — l'ancienne portée aurait touché", async () => {
    for (const n of ["assistent", "entscheidungen"]) { const m = await messen(n); expect(m.lageOn).toBe(true); expect(m.alt).toBe(true); }
  });
});

// HOTFIX J (19.12, défaut vu après déploiement) : au téléphone en tel-premium, T3 met le J à z-index 39 « sous la barre (40) » ;
// D4 le descend DANS la barre → la barre le couvrait. Banc : la vraie feuille T3 (lue), la barre à z 40 (styles.js l.9830) et le J
// standard à z 41 (styles.js l.~17980) ; chaque écran de SCHIRM, à 390 et 620, en tel-premium ET sans : elementFromPoint au centre du J
// = le J (ou un enfant), jamais .mobbar. Contre-épreuve : FEIN_CSS sans le z-index du correctif → ROUGE en tel-premium.
const T3 = fs.readFileSync(path.resolve(__dirname, "../../../telPremium/t3-zentrale.css"), "utf8");
// 23.12.2026 : T3 pose lui-même le J DANS la barre (z 41) sur tous les écrans ; la contre-épreuve rejoue la feuille T3 d'avant.
const T3_VORHER = T3.replace(/html\[data-tel-premium\] body:not\(:has\(\.maapp\)\):has\(\.mobbar\) \.jd-knopf\.jd-knopf \{[^}]*\}/, "");
const LEISTE = ".mobbar{position:fixed;left:0;right:0;bottom:0;z-index:40;display:flex;height:3.75rem;background:#fff}.jd-knopf{position:fixed;right:1rem;bottom:.5rem;z-index:41}";
const KORREKTUR = ";z-index:41}";
const OHNE_KORREKTUR = FEIN_CSS.split(KORREKTUR).join("}");
async function jOben(name, breite, premium, css, t3 = T3) {
  await page.setViewportSize({ width: breite, height: 844 });
  const [view, inhalt] = SCHIRM[name];
  const html = `<style>${LEISTE}${t3}${css}</style><div class="shell">${menu(view)}<div class="main"><main class="content">${inhalt}</main></div><span class="jt-tor" style="display:contents"><button class="jd-knopf"><b>J</b><i class="jd-zahl">99+</i></button></span></div>`;
  const r = await page.evaluate(([html, premium]) => {
    if (premium) document.documentElement.setAttribute("data-tel-premium", ""); else document.documentElement.removeAttribute("data-tel-premium");
    document.body.innerHTML = html;
    const j = document.querySelector(".jd-knopf"); const q = j.getBoundingClientRect(); const t = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2);
    return { oben: !!(t && t.closest(".jd-knopf")), leiste: !!(t && t.closest(".mobbar")) };
  }, [html, premium]);
  await page.setViewportSize({ width: 1280, height: 720 });
  return r;
}
describe("HOTFIX J : le J n'est jamais couvert par la barre du bas (téléphone)", () => {
  it("le correctif est présent une seule fois dans FEIN_CSS (règle D4 du J)", () => {
    expect(FEIN_CSS.split(KORREKTUR).length - 1).toBe(1);
    expect(FEIN_REGELN.filter((r) => r.includes(KORREKTUR)).every((r) => r.includes(".jd-knopf.jd-knopf.jd-knopf"))).toBe(true);
  });
  for (const name of Object.keys(SCHIRM)) for (const breite of [390, 620]) for (const premium of [false, true]) {
    it(`${name} · ${breite} · ${premium ? "tel-premium" : "standard"} : clé AN → J visible ; clé AUS → J visible`, async () => {
      for (const css of [FEIN_CSS, ""]) { const r = await jOben(name, breite, premium, css); expect(r.leiste).toBe(false); expect(r.oben).toBe(true); }
    });
  }
  for (const name of ["lageV2", "mzV2"]) for (const breite of [390, 620]) {
    it(`contre-épreuve : ${name} · ${breite} · tel-premium, SANS le correctif → J couvert par .mobbar`, async () => {
      expect(T3_VORHER).not.toBe(T3); const r = await jOben(name, breite, true, OHNE_KORREKTUR, T3_VORHER); expect(r.leiste).toBe(true); expect(r.oben).toBe(false);
    });
  }
});

// K-REVUE-2 (20:25Z) : le J (41) reste SOUS les couches ouvertes. Règles LUES dans src/styles.js (gelé, lecture seule) :
// dialogue .modal-bg (50), menu .side-ov (8500), voile .phc-voile (60, retouché à 90), toasts .toasts (100, pointer-events:none → rétabli ici
// pour que elementFromPoint mesure l'ordre de peinture). Un panneau de couche est posé sur la zone du J ; il doit être au-dessus.
const STYLES = fs.readFileSync(path.resolve(__dirname, "../../../../styles.js"), "utf8");
// la règle de BASE du sélecteur : position:fixed ET z-index dans le même bloc (les retouches de @media sans position sont ignorées)
const regel = (sel) => { const re = new RegExp("(?:^|[\\s}])(" + sel.replace(/[.]/g, "\\.") + "\\{[^}]*\\})", "gm"); for (const m of STYLES.matchAll(re)) if (/position:fixed/.test(m[1]) && /z-index:\d+/.test(m[1])) return m[1]; return null; };
const SCHICHTEN = { dialogue: [".modal-bg", '<div class="modal-bg"><div style="width:100%;height:100%"></div></div>'], menu: [".side-ov", '<div class="side-ov"></div>'], voile: [".phc-voile", '<div class="phc-voile"></div>'], toast: [".toasts", '<div class="toasts" style="pointer-events:auto;right:0;bottom:0;left:0;top:0"><div style="flex:1"></div></div>'] };
// INVENTAIRE PAR LA PORTÉE (COORD3 20:56Z) : la règle du J n'agit que sous SEITE (Lage V2, MZ V2). Sur tout autre écran où le J
// et la barre coexistent, la clé AN ne change RIEN au J : même boîte, même z-index, même élément au centre que clé AUS.
async function jZustand(name, breite, premium, css) {
  await page.setViewportSize({ width: breite, height: 844 });
  const [view, inhalt] = SCHIRM[name];
  const html = `<style>${LEISTE}${T3}${css}</style><div class="shell">${menu(view)}<div class="main"><main class="content">${inhalt}</main></div><span class="jt-tor" style="display:contents"><button class="jd-knopf"><b>J</b><i class="jd-zahl">99+</i></button></span></div>`;
  const r = await page.evaluate(([html, premium]) => {
    if (premium) document.documentElement.setAttribute("data-tel-premium", ""); else document.documentElement.removeAttribute("data-tel-premium");
    document.body.innerHTML = html;
    const j = document.querySelector(".jd-knopf"); const q = j.getBoundingClientRect(); const s = getComputedStyle(j); const t = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2);
    return JSON.stringify({ box: [q.left, q.top, q.width, q.height].map(Math.round), z: s.zIndex, oben: !!(t && t.closest(".jd-knopf")), leiste: !!(t && t.closest(".mobbar")) });
  }, [html, premium]);
  await page.setViewportSize({ width: 1280, height: 720 });
  return r;
}
describe("HOTFIX J · inventaire par la portée : hors Lage V2 / MZ V2, clé AN = clé AUS pour le J (390/620, premium et standard)", () => {
  for (const name of ["gfcockpit", "tagesberichte_team", "plan", "fuel", "hostV1", "assistent", "entscheidungen", "lageOhneV2", "mzV1", "planspiel", "ma"]) for (const breite of [390, 620]) for (const premium of [false, true]) {
    it(`${name} · ${breite} · ${premium ? "tel-premium" : "standard"} : J identique AN/AUS, visible, jamais sous .mobbar`, async () => {
      const an = await jZustand(name, breite, premium, FEIN_CSS); const aus = await jZustand(name, breite, premium, "");
      expect(an).toBe(aus); const o = JSON.parse(an); expect(o.oben).toBe(true); expect(o.leiste).toBe(false);
    });
  }
  for (const name of ["lageV2", "mzV2"]) it(`témoin : ${name} · 390 · tel-premium → la clé AN CHANGE le J (règle D4 active)`, async () => {
    expect(await jZustand(name, 390, true, FEIN_CSS)).not.toBe(await jZustand(name, 390, true, ""));
  });
});

describe("HOTFIX J : dialogue, menu, voile, toast ouverts restent AU-DESSUS du J (390, tel-premium et standard)", () => {
  for (const [art, [sel, html]] of Object.entries(SCHICHTEN)) {
    it(`règle ${sel} lue dans styles.js, z-index > 41`, () => { const r = regel(sel); expect(r).toBeTruthy(); expect(Number(r.match(/z-index:(\d+)/)[1])).toBeGreaterThan(41); });
    for (const name of ["lageV2", "mzV2"]) for (const premium of [true, false]) {
      it(`${art} ouvert · ${name} · 390 · ${premium ? "tel-premium" : "standard"} · clé AN : la couche couvre le J`, async () => {
        await page.setViewportSize({ width: 390, height: 844 });
        const [view, inhalt] = SCHIRM[name];
        const doc = `<style>${LEISTE}${T3}${FEIN_CSS}${regel(sel)}</style><div class="shell">${menu(view)}<div class="main"><main class="content">${inhalt}</main></div><span class="jt-tor" style="display:contents"><button class="jd-knopf"><b>J</b><i class="jd-zahl">99+</i></button></span></div>${html}`;
        const r = await page.evaluate(([doc, premium, sel]) => {
          if (premium) document.documentElement.setAttribute("data-tel-premium", ""); else document.documentElement.removeAttribute("data-tel-premium");
          document.body.innerHTML = doc;
          const j = document.querySelector(".jd-knopf"); const q = j.getBoundingClientRect(); const t = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2);
          return { schicht: !!(t && t.closest(sel)), j: !!(t && t.closest(".jd-knopf")), jz: getComputedStyle(j).zIndex };
        }, [doc, premium, sel]);
        await page.setViewportSize({ width: 1280, height: 720 });
        expect(r.jz).toBe("41"); expect(r.j).toBe(false); expect(r.schicht).toBe(true);
      });
    }
  }
  it("contre-épreuve : un J à z-index 9999 (trop haut) passerait AU-DESSUS du dialogue → le banc le voit", async () => {
    await page.setViewportSize({ width: 390, height: 844 });
    const [view, inhalt] = SCHIRM.lageV2; const zuHoch = FEIN_CSS.split(KORREKTUR).join(";z-index:9999}");
    const doc = `<style>${LEISTE}${T3}${zuHoch}${regel(".modal-bg")}</style><div class="shell">${menu(view)}<div class="main"><main class="content">${inhalt}</main></div><span class="jt-tor" style="display:contents"><button class="jd-knopf"><b>J</b></button></span></div>${SCHICHTEN.dialogue[1]}`;
    const j = await page.evaluate((doc) => { document.documentElement.setAttribute("data-tel-premium", ""); document.body.innerHTML = doc; const q = document.querySelector(".jd-knopf").getBoundingClientRect(); const t = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return !!(t && t.closest(".jd-knopf")); }, doc);
    await page.setViewportSize({ width: 1280, height: 720 });
    expect(j).toBe(true);
  });
});
