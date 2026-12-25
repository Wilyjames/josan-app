// ZWILLING-SMART-4 · 24.12 — T4 lot 2 : la page « Ein Ziel, drei Pläne » MESURÉE dans Chromium, 1440 et 390, clair et sombre.
// DONNÉES INVENTÉES (welt4Wochen : « Testperson 001 », « Baustelle 01 »). Aucun réseau. Captures seulement si SV_CAPTURES=<dossier>.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { welt4Wochen } from "src/modules/v2/ziel/__tests__/_welt4wochen.js";
import { DreiPlaene } from "src/modules/zielPlan1224/DreiPlaene1224.jsx";
const W = welt4Wochen({ wochen: 2 });
const STAND = { weeks: W.wochen, sd: W.stammdaten, verf: null };
import { zielPlanTueren, kastenAus } from "src/modules/zielPlan1224/uebernehmenTuer.js";
import { mitSenden } from "src/modules/zielPlan1224/nachJa.js";
import { wocheEntpacken } from "src/modules/v2/ziel/lesen/wocheEntpacken.js";
// le plan en mémoire : la porte écrit ici, puis la page reçoit le plan relu (comme l'app après une écriture)
window.__mitTueren = (karte, rolle, ziel, schon = null, ohneZiel = false) => {
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte);
  const lager = { weeks: W.wochen.map((w) => JSON.parse(JSON.stringify(wocheEntpacken(w)))), schreibungen: 0 };
  window.__lager = lager;
  //  le chantier a déjà son entrée ce jour-là à la même heure (schon : une ligne par poste, avec ou sans nom)
  if (schon) lager.weeks[1].blocks.push(kastenAus({ baustelle: ziel.baustelle, uhrzeit: "06:00-14:00", tage: [0, 1, 2, 3, 4], zeilen: schon.map((z) => ({ funktion: z[0], perDay: Object.fromEntries([0, 1, 2, 3, 4].map((d) => [d, { name: z[1] || "", maId: z[1] ? "ma-999" : "" }])) })) }));
  const zeichnen = () => window.__root.render(h(DreiPlaene, { dossierHand: window.__hand || null, onNeuLesen: async () => { zeichnen(); return { ok: true }; }, stand: { weeks: lager.weeks, sd: W.stammdaten, verf: null }, heute: W.von, rolle, ziel: ohneZiel ? null : ziel, tueren, wer: "Testleitung", bettenVon: window.__betten || null }));
  const repo = async () => ({
    readWeek: async (tag) => JSON.parse(JSON.stringify(lager.weeks.find((w) => w.tag === tag))),
    writeWeekZusammengefuehrt: async (tag, _, { ausServer }) => { const i = lager.weeks.findIndex((w) => w.tag === tag); const x = ausServer(JSON.parse(JSON.stringify(lager.weeks[i]))); if (!x) return { gespeichert: false };
      lager.weeks = lager.weeks.map((w, j) => (j === i ? x : w)); lager.schreibungen += 1; setTimeout(zeichnen, 50); return { gespeichert: true, woche: JSON.parse(JSON.stringify(x)) }; },
  });
  const tueren = zielPlanTueren({ repo, verlauf: async () => {}, monatZu: async () => null, nachlesen: () => {}, bettHaus: async () => ({ tueren: {}, sehen: async () => null }), personenHaus: async () => ({ zugesagt: async () => () => false, sagen: async () => {} }),
    sendenHaus: async () => { let dran = false; const ohne = window.__ohneKonto || []; return { lage: async (t, nur) => { const alle = nur.viele.map((p) => p.name), mitFiche = alle.filter((n, i) => !ohne.includes(i)); return { lage: { alle, mitFiche, zuSenden: dran ? [] : mitFiche }, abwesend: [], stempel: "s" }; }, senden: async () => { dran = true; return { ok: true }; } }; } });
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(document.getElementById("wurzel"));
  zeichnen();
};
import { DreiPlaeneBlatt } from "src/modules/zielPlan1224/stadt/DreiPlaeneEmpfang.jsx";
window.__inStadt = (karte, rolle, ziel) => {
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte); if (window.__root) window.__root.unmount();
  window.__root = createRoot(document.getElementById("wurzel")); window.__root.render(h(DreiPlaeneBlatt, { onZu: () => {}, inhalt: h(DreiPlaene, { stand: STAND, heute: W.von, rolle, ziel }) }));
};
import { dossierHand } from "src/modules/zielPlan1224/dossierHand.js";
import { dossierMerken } from "src/lib/zwilling/dossierSpeicher1225.js";
import { dossierOeffnen, dossierWahl } from "src/lib/zwilling/dossier1225.js";
import { akteurLeserSetzen } from "src/lib/akteurKarte.js";
import { _erfahrungPorten } from "src/modules/zielPlan1224/planErfahrung1225.js";
//  le dernier plan de « Baustelle 01 » a été pris par « Ja » : 5 Tage zu je 2 Personen promis ; une personne par Schicht a tourné
window.__jaSpur = (offen) => { const w = JSON.parse(JSON.stringify(wocheEntpacken(W.wochen[0]))), block = w.blocks.findIndex((b) => b.titles.includes("Baustelle 01")), b = w.blocks[block], tage = [0, 1, 2, 3, 4, 5, 6].filter((d) => b.titles[d] === "Baustelle 01"), uhrzeit = b.days[tage[0]].uhrzeit, geplant = {};
  for (const d of tage) { geplant[d] = ["p1", "p2"]; let n = 0; for (const r of b.pers) { const z = r.perDay[d]; if (!z || !z.gemeldet) continue; if (!n) z.abgerechnet = z.gemeldet; else if (!offen) r.perDay[d] = { funktion: z.funktion }; n++; } }
  _erfahrungPorten({ wer: () => "u", verlauf: async () => [{ id: 1, ts: "2026-11-20T10:00:00Z", aktion: "schichten_angelegt", nachher: "Baustelle 01", details: { woche: "2026-11-23", block, neu: [block], zielPlan: "B", ueber: "zwilling", uhrzeit, tage, geplant } }], woche: async () => w }); };
const WER = { drole: "chefin", id: "u-test" };
//  le dossier est ouvert ailleurs (Smart, la ville) : des Schichten du chantier X, cochées ou non
window.__dossier = (tage, { aus = [], modus = "jetzt", variante = null } = {}) => { akteurLeserSetzen(() => ({ ...WER, name: "Testleitung" })); window.__hand = dossierHand; const b = wocheEntpacken(W.wochen[1]).blocks.length, id = (d) => "schicht:2026-11-30:" + b + "-" + d;
  return dossierMerken(dossierWahl(dossierOeffnen({ art: "person", titel: "Es fehlen Personen", dinge: tage.map((d) => ({ id: id(d) })), modus, variante }), { ding: Object.fromEntries(aus.map((d) => [id(d), false])) }), WER); };
window.__dossierLesen = () => dossierHand.lesen();
window.__mitNachJa = () => { window.__betten = async (a, s) => mitSenden({ ...a, nachJa: { ...a.nachJa, unterkunft: { stand: "offen", text: "Für 2 Personen ist in der Nähe kein freies Bett eingetragen." }, fahrten: { stand: "nichts", text: "Je Tag höchstens eine Person: kein gemeinsames Auto nötig" } } }, s); };
const ANFAHRT = () => (id) => { const n = [...String(id)].reduce((x, c) => x + c.charCodeAt(0), 0); return n % 7 === 0 ? { km: null, grund: "Diese Strecke ist noch nicht berechnet." } : { km: 12 + (n % 80) }; };
// T6 : la première semaine a vraiment tourné (UNE personne abgerechnet par Schicht sur « Baustelle 01 ») ; on est la semaine d'après
window.__gelernt = (karte, rolle) => {
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte);
  const weeks = W.wochen.map((w) => JSON.parse(JSON.stringify(wocheEntpacken(w))));
  for (const b of weeks[0].blocks) for (let d = 0; d < 7; d++) { if (b.titles[d] !== "Baustelle 01") continue; const r = b.pers.find((p) => p.perDay[d] && p.perDay[d].gemeldet); if (r) r.perDay[d].abgerechnet = r.perDay[d].gemeldet; }
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(document.getElementById("wurzel"));
  window.__root.render(h(DreiPlaene, { stand: { weeks, sd: W.stammdaten, verf: null }, heute: "2026-11-30", rolle, ziel: { baustelle: "Baustelle 01", montag: "2026-11-30", zusaetzlich: true }, anfahrtVon: ANFAHRT }));
};
window.__zeigen = (karte, rolle, ziel) => {
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte);
  if (window.__root) window.__root.unmount();
  window.__gewaehlt = null;
  window.__root = createRoot(document.getElementById("wurzel"));
  window.__root.render(h(DreiPlaene, { stand: STAND, heute: W.von, rolle, ziel, anfahrtVon: ANFAHRT, onUebernehmen: (p) => { window.__gewaehlt = p.buchstabe; }, onWocheLaden: async (m) => { window.__laden = (window.__laden || []).concat(m); return { ok: false, fehlt: true, text: "Diese Woche ist im Wochenplan noch nicht angelegt. Lege sie dort an, dann rechne ich die drei Pläne." }; } }));
};
`;
const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:120rem;margin:0 auto}";
const KARTE = fs.readFileSync(path.resolve("src/modules/zielPlan1224/dreiPlaene1224.css"), "utf8");   // la feuille que le build charge avec la carte
const STADT = fs.readFileSync(path.resolve("src/modules/zielPlan1224/stadt/dreiPlaeneStadt.css"), "utf8");
const ZIEL = process.env.SV_CAPTURES ? path.resolve(process.env.SV_CAPTURES) : null;
const AN = { "zwilling:ziel_drei_plaene_1224": "an" };
const BUT = { baustelle: "Baustelle X", anzahl: 3, montag: "2026-11-30" };
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 240000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite({ breite, dunkel, karte = AN, rolle = "chefin", ziel = BUT, dsf = 1 }) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: breite < 600 ? 844 : 900 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: dsf, timezoneId: "Europe/Berlin", reducedMotion: "reduce" });
  const anfragen = [], fehler = [];
  await ctx.route(/^(https?|wss?):\/\//, (r) => { anfragen.push(r.request().url()); return r.abort(); });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => fehler.push(String(e && e.message).slice(0, 200)));
  await page.setContent(`<!doctype html><html lang="de" data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style><style>${KARTE}</style><style>${STADT}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: skript });
  await page.evaluate(([k, r, z]) => window.__zeigen(k, r, z), [karte, rolle, ziel]);
  return { page, ctx, anfragen, fehler };
}
const bild = async (page, name) => { if (!ZIEL) return; fs.mkdirSync(ZIEL, { recursive: true }); await page.screenshot({ path: path.join(ZIEL, `${name}.png`), fullPage: true }); };

describe("zwilling:ziel_drei_plaene_1224 · la page · Chromium", () => {
  it("clé éteinte : rien n'est rendu", async (t) => {
    if (!c.browser) return t.skip(c.grund);
    const { page, ctx } = await seite({ breite: 1440, dunkel: false, karte: {} });
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => document.getElementById("wurzel").innerHTML)).toBe("");
    await ctx.close();
  }, 120000);

  for (const breite of [1440, 390]) for (const dunkel of [false, true]) {
    it(`trois plans · ${breite} · ${dunkel ? "sombre" : "clair"}`, async (t) => {
      if (!c.browser) return t.skip(c.grund);
      const { page, ctx, anfragen, fehler } = await seite({ breite, dunkel, dsf: ZIEL ? 2 : 1 });
      await page.waitForSelector('[data-plan="C"]', { timeout: 60000 });
      await page.waitForSelector(".v2e-karte[aria-busy=false]", { timeout: 60000 });
      const m = await page.evaluate(() => {
        const q = (s) => [...document.querySelectorAll(s)], box = (e) => e.getBoundingClientRect();
        const plaene = q(".zp-plan").map(box);
        return { quer: document.documentElement.scrollWidth - document.documentElement.clientWidth, n: plaene.length,
          nebeneinander: plaene.length === 3 && Math.abs(plaene[0].top - plaene[2].top) < 2, untereinander: plaene.length === 3 && plaene[1].top >= plaene[0].bottom,
          titel: document.querySelector("[data-ziel-titel]").textContent, satz: document.querySelector("[data-ziel-satz]").textContent,
          knoepfeKlein: q(".zp button").filter((b) => b.getClientRects().length && (box(b).height < 36)).length, voll: q(".zp .v2e-knopf[data-haupt]").filter((b) => b.getClientRects().length).length,
          kosten: q("[data-kosten]").length, namen: q(".zp-leute").length, hoehe: document.documentElement.scrollHeight };
      });
      expect(fehler).toEqual([]); expect(anfragen).toEqual([]);
      expect(m.quer, "aucun défilement en largeur").toBeLessThanOrEqual(0);
      expect(m.n).toBe(3);
      expect(breite >= 1000 ? m.nebeneinander : m.untereinander, "A, B, C côte à côte au bureau, l'un sous l'autre au téléphone").toBe(true);
      expect(m.titel).toBe("Baustelle X · KW 49 · 3 Personen je Schicht");
      expect(m.satz).toBe("Drei Pläne für Baustelle X, KW 49: 3 Personen je Schicht, 5 Schichten.");
      expect(m.knoepfeKlein, "cibles d'au moins 36 px").toBe(0);
      if (breite < 600) expect(await page.evaluate(() => Math.min(...[...document.querySelectorAll("[data-plan-wahl]")].map((b) => b.getBoundingClientRect().height))), "au doigt : 44 px").toBeGreaterThanOrEqual(44);
      expect(m.voll, "aucun bouton plein avant le choix").toBe(0);
      expect(m.kosten, "chefin : la ligne Kosten sur chaque plan").toBe(3);
      expect(await page.evaluate(() => [...document.querySelectorAll("[data-anfahrt] dd")].map((d) => /^\d[\d.]*\u00a0km in der Woche weiteste \d+\u00a0km/.test([...d.childNodes].map((x) => x.textContent).join(" ")))), "la ligne Anfahrt sur chaque plan").toEqual([true, true, true]);
      const anders = await page.evaluate(() => [...document.querySelectorAll("[data-unterschied]")].filter((e) => e.getClientRects().length).map((e) => e.textContent));
      expect(anders.length, "chaque plan dit SA différence").toBe(3); expect(new Set(anders).size).toBe(3);
      expect(anders.slice(1).every((x) => /^Anders als Plan [AB]: /.test(x)), anders.join(" / ")).toBe(true); expect(anders.join(" ")).not.toMatch(/€/);
      await bild(page, `drei-plaene-${breite}-${dunkel ? "dunkel" : "hell"}`);
      //  un choix : un seul bouton plein, et il remet le plan choisi
      await page.click('[data-plan-wahl="B"]');
      expect(await page.evaluate(() => [...document.querySelectorAll(".zp .v2e-knopf[data-haupt]")].length)).toBe(1);
      expect(await page.getAttribute('[data-plan="B"]', "data-gewaehlt")).toBe("");
      await page.click('[data-plan="B"] [data-plan-tage] summary');
      const leute = await page.evaluate(() => [...document.querySelectorAll('[data-plan="B"] .zp-tag')].map((x) => x.textContent));
      expect(leute).toHaveLength(5); expect(leute[0]).toMatch(/Testperson \d{3}/);
      await bild(page, `drei-plaene-${breite}-${dunkel ? "dunkel" : "hell"}-gewaehlt`);
      await page.click("[data-plan-uebernehmen]");
      expect(await page.evaluate(() => window.__gewaehlt)).toBe("B");
      await ctx.close();
    }, 180000);
  }

  for (const [breite, dunkel] of [[1440, false], [390, true]]) {
    it(`un Ja, un Rückgängig · ${breite} · ${dunkel ? "sombre" : "clair"}`, async (t) => {
      if (!c.browser) return t.skip(c.grund);
      const { page, ctx, fehler } = await seite({ breite, dunkel, dsf: ZIEL ? 2 : 1, karte: {} });
      await page.evaluate(([k, z]) => window.__mitTueren(k, "chefin", z), [AN, BUT]);
      await page.waitForSelector(".v2e-karte[aria-busy=false]", { timeout: 60000 });
      const vorher = await page.evaluate(() => JSON.stringify(window.__lager.weeks));
      await page.click('[data-plan-wahl="B"]');
      await page.click("[data-plan-uebernehmen]");
      //  avant le oui : ce qui sera écrit, rien n'est encore écrit, un seul bouton plein
      await page.waitForSelector("[data-vor]");
      expect(await page.textContent("[data-vor] b")).toBe("Baustelle X in KW 49 mit dem Team von Plan B in den Wochenplan eintragen");
      expect(await page.evaluate(() => window.__lager.schreibungen)).toBe(0);
      expect(await page.evaluate(() => [...document.querySelectorAll(".zp .v2e-knopf[data-haupt]")].filter((b) => b.getClientRects().length).length)).toBe(1);
      await bild(page, `ja-${breite}-${dunkel ? "dunkel" : "hell"}-1-vor`);
      await page.click("[data-ja]");
      await page.waitForSelector('[data-getan="eingetragen"]');
      await page.waitForTimeout(300);   // le plan relu arrive : le panneau reste, rien n'est recalculé
      expect(await page.evaluate(() => window.__lager.schreibungen)).toBe(1);
      expect(await page.evaluate(() => window.__lager.weeks[1].blocks.at(-1).titles[0])).toBe("Baustelle X");
      expect(await page.evaluate(() => document.querySelectorAll(".zp-plan").length)).toBe(0);
      expect(await page.textContent('[data-getan] .v2e-satz')).toBe("Eingetragen: Baustelle X, Plan B.");
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
      await bild(page, `ja-${breite}-${dunkel ? "dunkel" : "hell"}-2-eingetragen`);
      await page.click("[data-zurueck]");
      await page.waitForSelector('[data-getan="zurueck"]');
      expect(await page.evaluate(() => window.__lager.schreibungen)).toBe(2);
      expect(await page.evaluate(() => JSON.stringify(window.__lager.weeks))).toBe(vorher);
      await bild(page, `ja-${breite}-${dunkel ? "dunkel" : "hell"}-3-zurueck`);
      await page.click("[data-neu-rechnen]");
      await page.waitForSelector('[data-plan="C"]', { timeout: 60000 });
      expect(fehler).toEqual([]);
      await ctx.close();
    }, 240000);
  }

  for (const [breite, dunkel] of [[1440, false], [1440, true], [390, false], [390, true]]) it(`avant le oui, lits et trajets se préparent, puis se lisent · ${breite} · ${dunkel ? "sombre" : "clair"}`, async (t) => {
    if (!c.browser) return t.skip(c.grund);
    const { page, ctx, fehler } = await seite({ breite, dunkel, karte: {}, dsf: ZIEL ? 2 : 1 });
    await page.evaluate(() => { window.__betten = (a) => new Promise((f) => { window.__fertig = () => f({ ...a, zeilen: [...a.zeilen, ["Unterkunft", "Haus Eins (2 Personen, 30.11. bis 04.12.)"], ["Fahrten", "5 Vorschläge, noch nicht bestätigt"]], offen: ["Die Personen erfahren es erst mit „Plan senden“. Die Fahrten bestätigst du in der Fahrgemeinschaft."] }); }); });
    await page.evaluate(([k, z]) => window.__mitTueren(k, "chefin", z), [AN, BUT]);
    await page.waitForSelector(".v2e-karte[aria-busy=false]", { timeout: 60000 });
    await page.click('[data-plan-wahl="B"]'); await page.click("[data-plan-uebernehmen]");
    expect(await page.evaluate(() => [document.querySelector("[data-plan-uebernehmen]").disabled, document.querySelectorAll("[data-ja]").length]), "pendant la préparation : pas de deuxième clic, pas encore de oui").toEqual([true, 0]);
    await page.evaluate(() => window.__fertig()); await page.waitForSelector("[data-ja]");
    expect(await page.textContent("[data-vor] dl")).toMatch(/UnterkunftHaus Eins \(2 Personen.*Fahrten5 Vorschläge, noch nicht bestätigt/);
    expect(await page.evaluate(() => [window.__lager.schreibungen, document.documentElement.scrollWidth - document.documentElement.clientWidth])).toEqual([0, 0]); expect(fehler).toEqual([]);
    await bild(page, `ja-${breite}-${dunkel ? "dunkel" : "hell"}-1-mit-betten-und-fahrten`); await ctx.close();
  }, 120000);

  for (const breite of [1440, 390]) it(`au-dessus de la ville : la feuille est sombre, même si l'app est claire · ${breite}`, async (t) => {
    if (!c.browser) return t.skip(c.grund);
    const { page, ctx, fehler } = await seite({ breite, dunkel: false, dsf: ZIEL ? 2 : 1 }); await page.evaluate(([k, z]) => window.__inStadt(k, "chefin", z), [AN, BUT]);
    await page.waitForSelector(".v2e-karte[aria-busy=false]", { timeout: 60000 }); await page.click('[data-plan-wahl="B"]');
    const m = await page.evaluate(() => {
      const f = document.createElement("canvas").getContext("2d", { willReadFrequently: true }), hell = (x) => { f.clearRect(0, 0, 1, 1); f.fillStyle = x; f.fillRect(0, 0, 1, 1); const [r, g, b, a] = f.getImageData(0, 0, 1, 1).data; return a < 200 ? null : (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; };
      const d = document.querySelector(".zps-dialog"), alle = [...d.querySelectorAll("*")].filter((e) => e.getClientRects().length), eigen = (e) => [...e.childNodes].some((k) => k.nodeType === 3 && k.textContent.trim());
      const grund = (e) => { for (let x = e; x; x = x.parentElement) { const v = hell(getComputedStyle(x).backgroundColor); if (v != null) return v; } return 1; };
      return { blatt: grund(d), schlecht: alle.filter(eigen).filter((e) => { const g = grund(e), s = hell(getComputedStyle(e).color); return s != null && Math.abs(g - s) < 0.25; }).map((e) => e.textContent.slice(0, 40)), hellGross: alle.filter((e) => { const b = e.getBoundingClientRect(); return b.width * b.height > 20000 && grund(e) > 0.5; }).length, quer: d.scrollWidth - d.clientWidth };
    });
    expect(m).toMatchObject({ schlecht: [], hellGross: 0, quer: 0 }); expect(m.blatt).toBeLessThan(0.2); expect(fehler).toEqual([]);
    if (ZIEL) await page.screenshot({ path: path.join(ZIEL, `stadt-blatt-${breite}.png`) }); await ctx.close();
  }, 120000);

  for (const [breite, dunkel] of [[1440, false], [1440, true], [390, false], [390, true]]) it(`la Baustelle a déjà son entrée : les places ouvertes d'abord · ${breite} · ${dunkel ? "sombre" : "clair"}`, async (t) => {
    if (!c.browser) return t.skip(c.grund);
    const { page, ctx, fehler } = await seite({ breite, dunkel, karte: {}, dsf: ZIEL ? 2 : 1 });
    await page.evaluate(([k, z]) => window.__mitTueren(k, "chefin", z, [["100 SI"], ["150 SA"], ["300 SAS", "Testperson 999"]]), [AN, { ...BUT, von: "06:00", bis: "14:00" }]);
    await page.waitForSelector("[data-schon-da]", { timeout: 60000 }); expect(await page.textContent("[data-schon-da]")).toBe("1 ist schon da, 2 werden gesucht. Stattdessen 3 zusätzliche einplanen"); await bild(page, `da-${breite}-${dunkel ? "dunkel" : "hell"}`); await page.click("[data-zusaetzlich]"); await page.waitForFunction(() => /kommt dazu/.test((document.querySelector("[data-schon-da]") || {}).textContent || ""));
    await page.waitForSelector(".v2e-karte[aria-busy=false]", { timeout: 60000 }); const vorher = await page.evaluate(() => [JSON.stringify(window.__lager.weeks), window.__lager.weeks[1].blocks.length]);
    await page.click('[data-plan-wahl="A"]'); await page.click("[data-plan-uebernehmen]"); await page.waitForSelector("[data-vor]");
    expect(await page.textContent("[data-vor] dl")).toContain("Im Planfüllt 10 offene Posten in Baustelle X (Mo, Di, Mi, Do, Fr); neuer Eintrag für 5 weitere Posten (Mo, Di, Mi, Do, Fr)");
    await bild(page, `platz-${breite}-${dunkel ? "dunkel" : "hell"}-1-vor`);
    await page.evaluate(() => { const b = document.querySelector("[data-ja]"); b.click(); b.click(); });   // deux appuis : une inscription
    await page.waitForSelector('[data-getan="eingetragen"]'); await page.waitForTimeout(300);
    expect(await page.evaluate(() => [window.__lager.schreibungen, window.__lager.weeks[1].blocks.length, window.__lager.weeks[1].blocks.at(-1).pers.length])).toEqual([1, vorher[1] + 1, 1]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0); expect(await page.locator("[data-fehler]").count(), "le deuxième appui ne laisse pas de faux message").toBe(0); await bild(page, `platz-${breite}-${dunkel ? "dunkel" : "hell"}-2-eingetragen`);
    await page.evaluate(() => { const b = document.querySelector("[data-zurueck]"); b.click(); b.click(); }); await page.waitForSelector('[data-getan="zurueck"]'); await page.waitForTimeout(200); expect(await page.locator("[data-fehler]").count()).toBe(0); expect(await page.evaluate(() => JSON.stringify(window.__lager.weeks))).toBe(vorher[0]); expect(fehler).toEqual([]); await ctx.close();
  }, 240000);

  for (const [breite, dunkel] of [[1440, false], [1440, true], [390, false], [390, true]]) it(`« Was passiert nach dem Ja? » · ${breite} · ${dunkel ? "sombre" : "clair"}`, async (t) => {
    if (!c.browser) return t.skip(c.grund);
    const { page, ctx, fehler } = await seite({ breite, dunkel, karte: {}, dsf: ZIEL ? 2 : 1 }), name = `nachja-${breite}-${dunkel ? "dunkel" : "hell"}`;
    await page.evaluate(([k, z]) => { window.__ohneKonto = [0]; window.__mitNachJa(); window.__mitTueren(k, "chefin", z); }, [{ ...AN, "zwilling:dossier_1225": "an" }, BUT]);
    await page.waitForSelector(".v2e-karte[aria-busy=false]", { timeout: 60000 }); const vorher = await page.evaluate(() => JSON.stringify(window.__lager.weeks));
    await page.click('[data-plan-wahl="B"]'); await page.click("[data-plan-uebernehmen]"); await page.waitForSelector("[data-nach-ja]");
    const lesen = () => page.evaluate(() => [...document.querySelectorAll("[data-schritt]")].map((x) => x.dataset.schritt + ":" + x.dataset.stand)); expect(await lesen()).toEqual(["plan:macht", "material:offen", "unterkunft:offen", "fahrten:nichts", "team:macht"]);
    expect(await page.textContent("[data-ja]")).toBe("Einsetzen und alles mitregeln"); expect(await page.evaluate(() => document.querySelectorAll(".zp .v2e-knopf[data-haupt]").length)).toBe(1);
    const eng = () => page.evaluate(() => [document.documentElement.scrollWidth - document.documentElement.clientWidth, [...document.querySelectorAll("[data-nach-ja] *")].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline").length]); expect(await eng()).toEqual([0, 0]); await bild(page, `${name}-1-vor`);
    await page.click("[data-ja]"); await page.waitForSelector('[data-getan="eingetragen"]'); expect(await lesen()).toEqual(["plan:fertig", "material:offen", "unterkunft:offen", "fahrten:nichts", "team:teil"]); expect(await eng()).toEqual([0, 0]); await bild(page, `${name}-2-danach`);
    await page.click("[data-zurueck]"); await page.waitForSelector('[data-getan="zurueck"]'); expect(await page.evaluate(() => JSON.stringify(window.__lager.weeks))).toBe(vorher); expect(fehler).toEqual([]); await ctx.close();
  }, 240000);

  it("clé du dossier : le plan a changé entre-temps, rien n'est écrit, les trois plans se refont d'eux-mêmes", async (t) => {
    if (!c.browser) return t.skip(c.grund);
    const { page, ctx, fehler } = await seite({ breite: 1440, dunkel: false, karte: {} }); await page.evaluate(([k, z]) => { window.__mitNachJa(); window.__mitTueren(k, "chefin", z); }, [{ ...AN, "zwilling:dossier_1225": "an" }, BUT]);
    await page.waitForSelector(".v2e-karte[aria-busy=false]", { timeout: 60000 }); await page.click('[data-plan-wahl="A"]'); await page.click("[data-plan-uebernehmen]"); await page.waitForSelector("[data-ja]");
    await page.evaluate(() => { window.__lager.weeks = window.__lager.weeks.map((w, i) => (i === 1 ? { ...w, blocks: w.blocks.map((b, j) => (j === 0 ? { ...b, days: b.days.map((d, n) => (n === 0 ? { ...d, uhrzeit: "07:00-15:00" } : d)) } : b)) } : w)); });
    await page.click("[data-ja]"); await page.waitForSelector("[data-neu-gerechnet]"); await page.waitForSelector(".v2e-karte[aria-busy=false]", { timeout: 60000 }); expect(await page.evaluate(() => [window.__lager.schreibungen, document.querySelectorAll(".zp-plan").length, document.querySelectorAll("[data-ja],[data-fehler]").length])).toEqual([0, 3, 0]);
    await page.click('[data-plan-wahl="A"]'); await page.click("[data-plan-uebernehmen]"); await page.waitForSelector("[data-ja]"); await page.click("[data-ja]"); await page.waitForSelector('[data-getan="eingetragen"]'); expect(await page.evaluate(() => window.__lager.schreibungen)).toBe(1); expect(fehler).toEqual([]); await ctx.close();
  }, 240000);

  for (const [breite, dunkel] of [[1440, false], [1440, true], [390, false], [390, true]]) it(`le dossier en main est le but : cochés, variante, preuve, retour · ${breite} · ${dunkel ? "sombre" : "clair"}`, async (t) => {
    if (!c.browser) return t.skip();
    const { page, ctx, fehler } = await seite({ breite, dunkel, karte: {}, dsf: ZIEL ? 2 : 1 }), name = `dossier-${breite}-${dunkel ? "dunkel" : "hell"}`;
    await page.evaluate(([k, z]) => { window.__dossier([0, 1, 2, 3, 4], { aus: [1] }); window.__mitNachJa(); const zeichne = window.__mitTueren; zeichne(k, "chefin", z, [["100 SI", ""], ["150 SA", ""], ["300 SAS", "Testperson 999"]], true); }, [{ ...AN, "zwilling:dossier_1225": "an" }, BUT]);
    await page.waitForSelector("[data-dossier]", { timeout: 60000 }); await page.waitForSelector("[data-wartet]", { state: "detached", timeout: 60000 });
    expect(await page.textContent("[data-dossier]")).toBe("1 ist schon da, 2 werden gesucht."); expect(await page.textContent("[data-ziel-titel]")).toContain("Baustelle X · KW 49 · 2 Personen je Schicht"); expect(await page.textContent(".zp-kopf .v2e-leise")).toContain("Mo, Mi, Do, Fr");
    expect(await page.locator("[data-zusaetzlich]").count()).toBe(0);
    if (ZIEL) await page.screenshot({ path: path.join(ZIEL, `${name}-ziel.png`), fullPage: true });
    await page.click("[data-plan-wahl=B]"); expect((await page.evaluate(() => window.__dossierLesen())).variante).toBe("B");
    await page.click("[data-plan-uebernehmen]"); await page.waitForSelector("[data-ja]"); await page.click("[data-ja]"); await page.waitForSelector("[data-getan=eingetragen]");
    const d = await page.evaluate(() => window.__dossierLesen()); expect(d.beweis.filter((b) => b.stand === "eingetragen")).toHaveLength(4); expect(d.beweis.filter((b) => b.stand === "gesendet")).toHaveLength(4); expect(d.beweis.some((b) => b.stand === "geprueft")).toBe(false);
    if (ZIEL) await page.screenshot({ path: path.join(ZIEL, `${name}-getan.png`), fullPage: true });
    //  un autre dossier s'ouvre pendant que le « Rückgängig » attend : la carte ne bouge pas ; après le retour, le but suit
    await page.evaluate(() => { window.__alt = window.__dossierLesen(); window.__dossier([1]); }); await page.waitForTimeout(150); expect(await page.locator("[data-getan=eingetragen]").count()).toBe(1);
    await page.click("[data-zurueck]"); await page.waitForSelector("[data-getan=zurueck]"); await page.click("[data-neu-rechnen]"); expect(await page.locator("[data-ja], [data-plan][data-gewaehlt]").count(), "« Neu rechnen » repart à neuf : ni l'ancienne carte préparée, ni l'ancien choix").toBe(0); await page.waitForFunction(() => /· Di ·/.test((document.querySelector(".zp-kopf .v2e-leise") || {}).textContent || ""), null, { timeout: 60000 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true); expect(fehler).toEqual([]); await ctx.close();
  }, 180000);
  it("le dossier : la variante déjà choisie est marquée au retour ; une Probe n'a pas de bouton pour écrire ; le but changé à la main redevient ordinaire", async (t) => {
    if (!c.browser) return t.skip();
    const { page, ctx, fehler } = await seite({ breite: 390, dunkel: false, karte: {} }); const auf = (o) => page.evaluate(([k, z, x]) => { window.__dossier([0, 1], x); window.__mitTueren(k, "chefin", z, [["100 SI", ""], ["300 SAS", "Testperson 999"]], true); }, [{ ...AN, "zwilling:dossier_1225": "an" }, BUT, o]);
    await auf({ variante: "B", modus: "simulation" }); await page.waitForSelector("[data-plan=B][data-gewaehlt]", { timeout: 60000 }); expect(await page.locator("[data-probe]").count()).toBe(1); expect(await page.locator("[data-plan-uebernehmen]").count()).toBe(0);
    await auf({}); await page.waitForSelector("[data-dossier]", { timeout: 60000 }); await page.waitForSelector("[data-wartet]", { state: "detached", timeout: 60000 }); await page.click("[data-ziel-aendern] summary"); await page.click('[data-ziel-tag="2"]');
    await page.waitForFunction(() => /Mo, Di, Mi/.test((document.querySelector(".zp-kopf .v2e-leise") || {}).textContent || ""), null, { timeout: 60000 }); expect(await page.locator("[data-dossier]").count()).toBe(0); expect(await page.textContent("[data-ziel-titel]")).toContain("Baustelle X"); expect(fehler).toEqual([]); await ctx.close();
  }, 180000);
  it("le plan a changé entre le calcul et le oui : rien n'est écrit, la raison se lit", async (t) => {
    if (!c.browser) return t.skip(c.grund);
    const { page, ctx } = await seite({ breite: 1440, dunkel: false, karte: {} });
    await page.evaluate(([k, z]) => window.__mitTueren(k, "chefin", z), [AN, BUT]);
    await page.waitForSelector(".v2e-karte[aria-busy=false]", { timeout: 60000 });
    await page.click('[data-plan-wahl="A"]'); await page.click("[data-plan-uebernehmen]");
    await page.evaluate(() => { window.__lager.weeks = window.__lager.weeks.map((w, i) => (i === 1 ? { ...w, blocks: w.blocks.map((b, j) => (j === 0 ? { ...b, days: b.days.map((d, n) => (n === 0 ? { ...d, uhrzeit: "07:00-15:00" } : d)) } : b)) } : w)); });
    await page.click("[data-ja]");
    await page.waitForSelector("[data-fehler]");
    expect(await page.textContent("[data-fehler]")).toBe("Im Plan wurde inzwischen etwas geändert. Es wird nichts überschrieben. Rechne die Pläne bitte neu.");
    expect(await page.evaluate(() => window.__lager.schreibungen)).toBe(0);
    await ctx.close();
  }, 180000);

  for (const [breite, dunkel] of [[1440, true], [390, false]]) it(`une étape ne passe pas : rien ne reste, elle est nommée, un appui la laisse de côté · ${breite}`, async (t) => {
    if (!c.browser) return t.skip(c.grund);
    const { page, ctx, fehler } = await seite({ breite, dunkel, dsf: ZIEL ? 2 : 1 });
    await page.evaluate(() => { window.__betten = async (a) => ({ ...a, args: { ...a.args, betten: [{ unterkunftId: "u1", bild: "vorher" }] }, zeilen: [...a.zeilen, ["Unterkunft", "Haus Eins (2 Personen, 30.11. bis 04.12.)"]] }); });
    await page.evaluate(([k, z]) => window.__mitTueren(k, "chefin", z), [AN, BUT]);
    await page.waitForSelector(".v2e-karte[aria-busy=false]", { timeout: 60000 }); await page.click('[data-plan-wahl="A"]'); await page.click("[data-plan-uebernehmen]"); await page.waitForSelector("[data-ja]"); await page.click("[data-ja]"); await page.waitForSelector("[data-ohne]");
    expect(await page.textContent("[data-fehler]")).toMatch(/^Unterkunft: .*Nichts bleibt eingetragen: Die Baustelle ist wieder aus dem Plan genommen\.$/); expect([await page.textContent("[data-ohne]"), await page.textContent("[data-ja]")]).toEqual(["Ohne Unterkunft eintragen", "Noch einmal versuchen"]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0); await bild(page, `ohne-${breite}-${dunkel ? "dunkel" : "hell"}-1`);
    await page.click("[data-ohne]"); await page.waitForSelector('[data-getan="eingetragen"]'); expect(await page.evaluate(() => window.__lager.weeks[1].blocks.at(-1).titles[0])).toBe("Baustelle X"); expect(await page.locator('[data-getan-zeile="Unterkunft"]').count()).toBe(0); expect(fehler).toEqual([]); await ctx.close();
  }, 180000);

  for (const breite of [1440, 390]) it(`le volet « Ziel ändern » reste ouvert pendant le calcul, le champ suivant garde la main, deux clics rapides comptent deux fois · ${breite}`, async (t) => {
    if (!c.browser) return t.skip(c.grund);
    const { page, ctx, fehler } = await seite({ breite, dunkel: false });
    await page.waitForSelector(".v2e-karte[aria-busy=false]", { timeout: 60000 }); await page.click("[data-ziel-aendern] summary");
    await page.fill("[data-ziel-baustelle]", "Baustelle Y"); await page.press("[data-ziel-baustelle]", "Tab");
    expect(await page.evaluate(() => [document.querySelector("[data-ziel-aendern]").open, document.activeElement !== document.body && !!document.activeElement.closest("[data-ziel-aendern]")]), "ouvert, la main reste dedans").toEqual([true, true]);
    await page.waitForFunction(() => /Baustelle Y/.test((document.querySelector("[data-ziel-satz]") || {}).textContent) && document.querySelector(".v2e-karte[aria-busy=false]"), null, { timeout: 60000 });
    expect(await page.evaluate(() => { const g = document.querySelector("[data-ziel-funktion]"), n = () => Number(g.querySelector("b").textContent), mehr = [...g.querySelectorAll("button")].at(-1), a = n(); mehr.click(); mehr.click(); return new Promise((f) => setTimeout(() => f(n() - a), 50)); })).toBe(2);
    await page.waitForFunction(() => /5 Personen je Schicht/.test((document.querySelector("[data-ziel-satz]") || {}).textContent) && document.querySelector(".v2e-karte[aria-busy=false]"), null, { timeout: 60000 });
    expect(await page.evaluate(() => [document.querySelector("[data-ziel-aendern]").open, document.documentElement.scrollWidth - document.documentElement.clientWidth])).toEqual([true, 0]); expect(fehler).toEqual([]);
    await ctx.close();
  }, 180000);

  it("sans le droit des montants : aucune ligne Kosten", async (t) => {
    if (!c.browser) return t.skip(c.grund);
    const { page, ctx } = await seite({ breite: 1440, dunkel: false, rolle: "einsatzleiter", ziel: { ...BUT, anzahl: 6 } });
    await page.waitForSelector(".v2e-karte[aria-busy=false]", { timeout: 60000 });
    expect(await page.evaluate(() => document.querySelectorAll(".zp-plan").length)).toBeGreaterThan(0);
    expect(await page.evaluate(() => document.querySelectorAll("[data-kosten]").length)).toBe(0);
    expect(await page.evaluate(() => document.body.textContent.includes("€"))).toBe(false);
    await ctx.close();
  }, 180000);

  for (const [breite, dunkel] of [[1440, false], [390, true]]) it(`mémoire allumée : la ligne « Gelernt » sur la page · ${breite} · ${dunkel ? "sombre" : "clair"}`, async (t) => {
    if (!c.browser) return t.skip(c.grund);
    const { page, ctx, fehler } = await seite({ breite, dunkel, dsf: ZIEL ? 2 : 1 });
    await page.evaluate((k) => window.__gelernt(k, "chefin"), { ...AN, "zwilling:ein_gedaechtnis_1224": "an" });
    await page.waitForSelector(".v2e-karte[aria-busy=false]", { timeout: 60000 });
    const g = await page.evaluate(() => { const e = document.querySelector('[data-gelernt-zeile="team"]'), b = e && e.getBoundingClientRect(); return e ? [e.textContent, b.height > 0 && !e.closest("details"), document.querySelectorAll('[data-annahme$="_gelernt"]').length] : null; });
    expect(g && g[0]).toMatch(/^Gelernt: 1 statt \d+ Leute je Schicht, wie zuletzt gebraucht \(KW 48\)\.$/);
    expect(g[1], "la ligne se lit sans rien ouvrir").toBe(true); expect(g[2], "dite une seule fois").toBe(0);
    expect(await page.textContent("[data-ziel-satz]")).toBe("Drei Pläne für Baustelle 01, KW 49: 1 Person je Schicht, 5 Schichten.");
    expect(await page.textContent("[data-ziel-titel]")).toBe("Baustelle 01 · KW 49 · 1 Person je Schicht");
    expect(fehler).toEqual([]);
    await bild(page, `gelernt-zeile-${breite}-${dunkel ? "dunkel" : "hell"}`);
    await ctx.close();
  }, 180000);

  for (const [breite, dunkel, offen] of [[1440, false, false], [1440, true, true], [390, false, true], [390, true, false]]) it(`geplant et gelaufen : la ligne du dernier plan · ${breite} · ${dunkel ? "sombre" : "clair"} · ${offen ? "pas tout abgerechnet" : "tout abgerechnet"}`, async (t) => {
    if (!c.browser) return t.skip(c.grund);
    const { page, ctx, fehler, anfragen } = await seite({ breite, dunkel, dsf: ZIEL ? 2 : 1 });
    await page.evaluate(([k, o]) => { window.__jaSpur(o); window.__gelernt(k, "chefin"); }, [{ ...AN, "zwilling:ein_gedaechtnis_1224": "an" }, offen]);
    await page.waitForSelector('[data-gelernt-zeile="stunden"]', { timeout: 60000 }); await page.waitForSelector(".v2e-karte[aria-busy=false]", { timeout: 60000 });
    const g = await page.evaluate(() => { const e = document.querySelector('[data-gelernt-zeile="stunden"]'); return { t: e.textContent, team: !!document.querySelector('[data-gelernt-zeile="team"]'), quer: document.documentElement.scrollWidth > innerWidth }; });
    expect(g.t).toMatch(offen ? /^Letzter Plan \(KW 48\): [\d,]+ Std\. geplant, [\d,]+ gelaufen, [\d,]+ noch nicht abgerechnet\. Daraus lernt der Vorschlag erst, wenn alles abgerechnet ist\.$/ : /^Letzter Plan \(KW 48\): [\d,]+ Std\. geplant, [\d,]+ gelaufen\.$/);
    expect(g.team).toBe(!offen); expect(g.quer).toBe(false); expect([fehler, anfragen]).toEqual([[], []]);
    await bild(page, `stunden-${breite}-${dunkel ? "dunkel" : "hell"}-${offen ? "offen" : "fertig"}`);
    await ctx.close();
  }, 180000);

  it("le but se change par boutons : un jour de moins, le calcul repart ; une semaine non chargée est demandée toute seule", async (t) => {
    if (!c.browser) return t.skip(c.grund);
    const { page, ctx } = await seite({ breite: 390, dunkel: false });
    await page.waitForSelector(".v2e-karte[aria-busy=false]", { timeout: 60000 });
    await page.click("[data-ziel-aendern] summary");
    await bild(page, "drei-plaene-390-hell-ziel");
    await page.click('[data-ziel-tag="4"]');
    await page.waitForFunction(() => { const s = document.querySelector("[data-ziel-satz]"); return s && /4 Schichten/.test(s.textContent) && document.querySelector(".v2e-karte[aria-busy=false]"); }, null, { timeout: 60000 });
    await page.click('[data-ziel-woche="+"]');
    //  la semaine du but n'est pas en mémoire : la page la demande elle-même, une seule fois, sans bouton
    await page.waitForSelector('[data-nicht-geladen][data-laden="fehlt"]', { timeout: 60000 });
    expect(await page.textContent("[data-nicht-geladen] p")).toBe("Diese Woche ist im Wochenplan noch nicht angelegt. Lege sie dort an, dann rechne ich die drei Pläne.");
    expect(await page.evaluate(() => [window.__laden, document.querySelectorAll("[data-woche-laden]").length])).toEqual([["2026-12-07"], 0]);
    //  une semaine sans plan n'enferme pas : le volet est là, une semaine plus tôt et les plans reviennent
    await page.click('[data-ziel-woche="-"]'); await page.waitForSelector('[data-plan="C"]', { timeout: 60000 });
    await ctx.close();
  }, 180000);
});
