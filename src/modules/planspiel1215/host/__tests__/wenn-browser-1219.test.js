// ============================================================
//  CORRECTIF 19.12 « Was wäre, wenn? » (PLANSPIEL-2, capture du Chef en prod à 390) — banc Chromium.
//  Le panneau de la question « Wenn? » (p1b-app.js#wennListe, ville générée) avec des entrées RÉELLES du lecteur
//  lesen/wasWaere.js (importé dans la page, même code de l'app que son banc) :
//   A · comme en prod : aucune Vertretung réglée → une proposition par profil (« keine → Geschäftsführung » …) ;
//   B · des essais : Soll, Frist, Vertretung, Selbstständigkeit (les libellés les plus longs).
//  À 360, 390, 414 et 1280, clair et sombre :
//   ① aucun défilement horizontal : le panneau, la liste et CHAQUE pastille (scrollWidth ≤ clientWidth) ;
//   ② aucun titre ni mot tronqué (pas d'ellipse : scrollWidth ≤ clientWidth pour chaque titre et chaque ligne) ;
//   ③ la pastille est SOUS le texte de sa ligne, pleine largeur ; « vorher » barré (<s>), « nachher » en gras (<b>) ;
//      une pastille de Vertretung tient sur une ligne dès 360 ;
//   ④ la phrase ne répète pas le changement (pas de « → » dans la phrase) ;
//   ⑤ aucune erreur de page.
//  RELEVES=<dossier> : les captures (le panneau, échelle 2).  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../..");
const SEITE = "/src/modules/planspiel1215/host/__tests__/browser/planspiel.html";
const RELEVES = process.env.RELEVES || "";
let server, browser, basis;
beforeAll(async () => {
  const { paieAttrappe } = await import(path.join(WURZEL, "scripts/paie-attrappe/vite-plugin.mjs"));   // C3 K-BANCS-ATTRAPE 19.12 : la paie servie par son NOM, jamais lue (comme c3/rebase-planspiel-relais-boden)
  server = await createServer({ root: WURZEL, plugins: [paieAttrappe()], configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port; browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const PROFILE = ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"];

// les entrées du VRAI lecteur, calculées dans la page (modules servis par vite)
async function eintraege(page, szenario) {
  // en chaîne : vitest réécrirait un import() écrit dans une fonction passée à la page
  const src = `(async () => {
    const szenario = ${JSON.stringify(szenario)}, PROFILE = ${JSON.stringify(PROFILE)};
    const imp = (p) => import(p);
    const [W, SK, SE, KE, FR, ZI] = await Promise.all([imp("/src/modules/planspiel1215/lesen/wasWaere.js"), imp("/src/modules/zwillingRegler/stundenKette.js"),
      imp("/src/modules/zwillingRegler/selbst/selbst.js"), imp("/src/modules/zwillingRegler/leitstand/kette.js"), imp("/src/modules/zwillingRegler/leitstand/fristenWirken.js"),
      imp("/src/modules/zwillingRegler/leitstand/ziele.js")]);
    const code = { sollJeGliederVoll: KE.sollJeGliederVoll, anteileAusHistorie: KE.anteileAusHistorie, GLIEDER: SK.GLIEDER, fristGefunden: FR.fristGefunden,
      SELBST_BEREICHE: SE.SELBST_BEREICHE, SELBST_STUFEN: SE.SELBST_STUFEN, vorschauSatz: SE.vorschauSatz, HEBEL: ZI.HEBEL, zieleDefinition: ZI.zieleDefinition };
    const matrix = PROFILE.map((profil) => ({ profil, vertretung: null, abwesend: profil === "fuhrpark" }));
    const historie = { zeilen: ["2026-11-30", "2026-12-07"].flatMap((montag) => [1, 2, 3, 4, 5, 6, 7].map((glied) => ({ montag, glied, stunden: 100 - glied * 3 }))) };
    const q = szenario === "A" ? { code, regler: { matrix } } : { code, regler: { matrix: [{ profil: "qm", vertretung: null, abwesend: false }], fristen: [] }, leitstand: { soll: { soll: [] }, historie },
      selbst: { global: 2, bereiche: [{ bereich: "planung", stufe: 3 }], vorschau: [] },
      versuche: [{ art: "soll", eingabe: { ziel: "gesamt", geste: "ersetzen", wert: 0.9 } },
        { art: "fristen", eingabe: { art: "schritt", element: "nachtrag#2", portee: "profil", ref: "projektmanager", wert: 2, einheit: "werktage" } },
        { art: "vertretung", eingabe: { profil: "qm", vertretung: "verwaltung" } },
        { art: "selbst", eingabe: { stufe: 5, bereich: "planung" } }] };
    return W.lesenWasWaere(q, { profil: "chefin", heute: "2026-12-19" });
  })()`;
  return page.evaluate(src);
}

async function oeffnen({ breite, dark, szenario }) {
  const context = await browser.newContext({ viewport: { width: breite, height: breite < 600 ? 844 : 900 }, deviceScaleFactor: RELEVES ? 2 : 1 });
  const page = await context.newPage();
  const fehler = []; page.on("pageerror", (e) => fehler.push(e.message));
  await page.route("**/*", (r) => (new URL(r.request().url()).hostname === "127.0.0.1" ? r.continue() : r.abort()));
  await page.goto(`${basis}${SEITE}?p=chefin&an=1&design=1${dark ? "&dark=1" : ""}`, { timeout: 120000 });
  await page.waitForSelector('[data-anker="mein-zwilling"]', { timeout: 90000 });
  await page.click('[data-geste="planspiel-reiter-planspiel"]');
  await page.waitForFunction(() => window.PL_BEREIT === true && !!window.PL_APP, null, { timeout: 90000 });
  await page.waitForTimeout(800);
  const r = await eintraege(page, szenario);
  await page.evaluate((r) => { window.PL_APP.lesen = Object.assign({}, window.PL_APP.lesen, { wasWaere: r }); }, r);
  await page.click('.ps1215 [data-frage="wenn"]');
  await page.waitForSelector(".ps1215 .pl-frage .pl-wenn-k", { timeout: 20000 });
  await page.waitForTimeout(400);
  return { context, page, fehler, r };
}

const messen = (page) => page.evaluate(() => {
  const f = document.querySelector(".ps1215 .pl-frage"), innen = f.querySelector(".pl-blatt-i") || f;
  const ueber = (e) => e.scrollWidth > e.clientWidth + 1;
  const name = (e) => `${e.className}:${(e.textContent || "").trim().slice(0, 50)}`;
  const k = [...f.querySelectorAll(".pl-wenn-k")], listen = [...f.querySelectorAll(".pl-wenn-k .pl-liste")], z = [...f.querySelectorAll(".pl-wenn-z")], w = [...f.querySelectorAll(".pl-wenn-w")];
  const titel = k.map((x) => x.querySelector(":scope > b")).filter(Boolean);
  const unter = z.filter((x) => x.querySelector(".pl-wenn-w")).map((x) => { const s = x.querySelector(":scope > span").getBoundingClientRect(), p = x.querySelector(".pl-wenn-w").getBoundingClientRect(), zb = x.getBoundingClientRect();
    return { name: name(x), drunter: p.top >= s.bottom - 1, voll: p.width >= zb.width - 2 * parseFloat(getComputedStyle(x).paddingLeft) - 2, hoehe: p.height, zeile: parseFloat(getComputedStyle(x.querySelector(".pl-wenn-w")).lineHeight) }; });
  return {
    seite: [document.documentElement.scrollWidth, document.documentElement.clientWidth], panel: ueber(f) || ueber(innen),
    ueber: [...listen, ...z, ...w, ...titel].filter(ueber).map(name),
    ellipse: titel.filter((b) => getComputedStyle(b).textOverflow === "ellipsis" && getComputedStyle(b).whiteSpace === "nowrap").map(name),
    unter, n: { k: k.length, z: z.length, w: w.length }, markup: w.every((x) => x.querySelector("s") && x.querySelector("b")),
    saetze: k.map((x) => { const p = x.querySelector(":scope > p:not(.pl-schutz)"); return p ? p.textContent : ""; }),
  };
});

describe("« Was wäre, wenn? » — la pastille sous la phrase, rien ne déborde", () => {
  for (const szenario of ["A", "B"]) for (const breite of [360, 390, 414, 1280]) for (const dark of [false, true]) {
    it(`${szenario} · ${breite} · ${dark ? "dunkel" : "hell"}`, async () => {
      const { context, page, fehler, r } = await oeffnen({ breite, dark, szenario });
      try {
        const m = await messen(page);
        expect(m.n.w).toBeGreaterThan(szenario === "A" ? 10 : 3);
        expect(m.seite[0]).toBeLessThanOrEqual(m.seite[1]);
        expect(m.panel).toBe(false);
        expect(m.ueber).toEqual([]);
        expect(m.ellipse).toEqual([]);
        expect(m.markup).toBe(true);
        for (const u of m.unter) { expect(u.drunter, u.name).toBe(true); expect(u.voll, u.name).toBe(true); }
        if (szenario === "A") for (const u of m.unter) expect(u.hoehe, u.name).toBeLessThan(u.zeile * 1.9 + 14);   // une ligne (+ padding et bordure)
        for (const s of m.saetze) expect(s).not.toMatch(/→/);
        expect(r.eintraege.filter((e) => /→/.test(e.satz || "")).map((e) => e.id)).toEqual([]);
        expect(fehler).toEqual([]);
        if (RELEVES) { fs.mkdirSync(RELEVES, { recursive: true }); await page.locator(".ps1215 .pl-frage").screenshot({ path: path.join(RELEVES, `wenn-${szenario}-${breite}-${dark ? "dunkel" : "hell"}.png`) }); }
      } finally { await context.close(); }
    }, 180000);
  }
});
