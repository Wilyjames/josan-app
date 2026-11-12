// HOTFIX LN-PAPIER PHASE 2 (A.chef-lib …6xl5, M2 18:15Z) : preuve MOBILE dans l'app GEBAUTE (p057-_welt.mjs), Chromium
// émulant iPhone 13 et Pixel 7, profils lnb et chefin (+ témoin teamleiter : refus), sombre (gestes) et clair (capture).
// Interrupteur ln:vorbereitet_nur_auf_wunsch posé "an" dans app_config.read_from du monde local (RNF_LN_AUS=1 : non posé).
// Écran : /postfach (Baustellen-Postfach, chantier proposé par défaut), panneau d'actions, type LN.
//  ① période SANS jour au plan (2027-03-01 → 2027-03-05) + photo PNG : AN → Papier-LN rangé (state:dokumente, PDF, 0 image),
//     message « Papier-LN erfasst — Baustelle ohne Plantag im Zeitraum » ; AUS (et teamleiter) → refus d'aujourd'hui, rien d'écrit.
//  ④ période par défaut (avec jours au plan) + photo PNG : AN → le LN rangé est un PDF ; AUS → comme c502 (relevé seul).
// Preuve lue dans app_state du monde local (pas de stockage objet ici) ; un nom de photo par cas (le monde est partagé).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { PNG } from "pngjs";
import { devices } from "playwright";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltStarten } from "./p057-_welt.mjs";

const AUS = process.env.RNF_AUS || path.join(os.tmpdir(), "rnf-ln-papier-2");
const LN_AN = !process.env.RNF_LN_AUS;
let W;
beforeAll(async () => {
  fs.mkdirSync(AUS, { recursive: true }); W = await weltStarten();
  if (LN_AN) await W.db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify({ "ln:vorbereitet_nur_auf_wunsch": "an" })]);
}, 600000);
afterAll(async () => { if (W) await W.stoppen(); });
const warten = (ms) => new Promise((r) => setTimeout(r, ms));

function foto(seed) {
  const p = new PNG({ width: 120, height: 160 });
  for (let i = 0; i < p.data.length; i += 4) { p.data[i] = ((i / 4) + seed * 7) % 250; p.data[i + 1] = 90 + seed; p.data[i + 2] = 160; p.data[i + 3] = 255; }
  return PNG.sync.write(p);
}
async function dbSuche(name) {
  const r = await W.db.query("select key, value from public.app_state where value like '%' || $1 || '%'", [name]);
  return r.rows.map((x) => { const v = String(x.value || ""); const i = v.indexOf(name);
    return { key: x.key, pdfDaten: (v.match(/data:application\/pdf/g) || []).length, bildDaten: (v.match(/data:image\//g) || []).length,
      fundstelle: v.slice(Math.max(0, i - 200), i + 260).replace(/data:[a-z/]+;base64,[A-Za-z0-9+/=]{40,}/g, "<data>") }; });
}
async function thema(page, ziel) {
  for (let n = 0; n < 2; n++) {
    const t = await page.evaluate(() => document.documentElement.dataset.theme || "light");
    if ((ziel === "dark") === (t === "dark")) return t;
    await page.evaluate(() => { const b = document.querySelector('button[title="Hell / Dunkel"]'); if (b) b.click(); }); await warten(800);
  }
  return page.evaluate(() => document.documentElement.dataset.theme || "light");
}
async function postfach(page) {
  await page.evaluate(() => { const p = "/postfach"; history.pushState({ josanOrt: p }, "", p); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: p } })); });
  await warten(2500);
  return page.evaluate(() => ({ pfad: location.pathname, da: !!document.querySelector('[data-anker="postfach"]'),
    kasten: ((document.querySelector('[data-anker="postfach"] .ln-card-t') || {}).innerText || "").trim().slice(0, 60),
    lnKnopf: [...document.querySelectorAll('[data-anker="postfach"] button')].filter((b) => /LN hochladen/.test(b.innerText || "") && b.getBoundingClientRect().width > 0).length }));
}
async function zeitraum(page, von, bis) {
  const felder = page.locator('[data-anker="postfach"] input[type="date"]');
  const n = await felder.count();
  if (n < 2) return { n };
  if (von) { await felder.nth(0).fill(von); await warten(300); await felder.nth(1).fill(bis); await warten(800); }
  const chip = await page.evaluate(() => { const c = [...document.querySelectorAll('[data-anker="postfach"] .wchip')].find((e) => /🎯/.test(e.innerText || "")); return c ? c.innerText.trim() : null; });
  return { n, von: await felder.nth(0).inputValue(), bis: await felder.nth(1).inputValue(), chip };
}
async function hochladen(page, name, seed) {
  const vorText = await page.evaluate(() => document.body.innerText);
  const fc = page.waitForEvent("filechooser", { timeout: 8000 }).catch(() => null);
  const knopf = page.locator('[data-anker="postfach"] button', { hasText: "LN hochladen" }).first();
  await knopf.tap().catch(async () => { await knopf.click(); });
  const chooser = await fc;
  const r = { chooser: !!chooser, accept: chooser ? await chooser.element().getAttribute("accept") : null };
  if (chooser) { await chooser.setFiles({ name: name + ".png", mimeType: "image/png", buffer: foto(seed) }); await warten(2500);
    r.modal = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /^Ja,/.test((x.innerText || "").trim()) && x.getBoundingClientRect().width > 0); if (!b) return null; const t = b.innerText.trim(); b.click(); return t; });
    await warten(4500); }
  const nachText = await page.evaluate(() => document.body.innerText);
  r.neueSaetze = [...new Set(nachText.split("\n").map((l) => l.trim()).filter((l) => l && !vorText.includes(l)))].slice(0, 8);
  r.db = await dbSuche(name);
  return r;
}

const GERAETE = { iphone: devices["iPhone 13"], android: devices["Pixel 7"] };
const FAELLE = [["lnb", "iphone"], ["lnb", "android"], ["chefin", "iphone"], ["chefin", "android"], ["teamleiter", "iphone"]];
describe(`HOTFIX LN-PAPIER phase 2 · Baustellen-Postfach au téléphone (${LN_AN ? "AN" : "AUS"})`, () => {
  for (const [drole, gname] of FAELLE) {
    it(`${drole} · ${gname}`, async () => {
      const { viewport, deviceScaleFactor, isMobile, hasTouch, userAgent } = GERAETE[gname];
      const page = await W.anmelden(drole, viewport, { deviceScaleFactor, isMobile, hasTouch, userAgent });
      const fehlerLog = []; page.on("console", (m) => { if (m.type() === "error") fehlerLog.push(m.text().slice(0, 160)); }); page.on("pageerror", (e) => fehlerLog.push("pageerror " + String(e).slice(0, 160)));
      page.on("dialog", async (d) => { fehlerLog.push("dialog " + d.message().slice(0, 120)); await d.accept().catch(() => {}); });
      await warten(3000);
      const z = { drole, gname, an: LN_AN };
      expect(await thema(page, "dark"), "témoin : sombre").toBe("dark");
      z.postfach = await postfach(page);
      const seed = FAELLE.findIndex((f) => f[0] === drole && f[1] === gname) + 1;
      if (z.postfach.lnKnopf) {
        z.ohne = { zeitraum: await zeitraum(page, "2027-03-01", "2027-03-05") };
        Object.assign(z.ohne, await hochladen(page, `LN-OHNE-PLANTAG-${LN_AN ? "an" : "aus"}-${drole}-${gname}`, seed));
        await postfach(page);
        // 18:3xZ : la période ne revient pas au défaut en rouvrant le Postfach (état gardé) : ④ pose EXPLICITEMENT une
        // semaine avec jours au plan (KW46 2026), et exige le chip « 🎯 ≥1 Baustelle ».
        z.mit = { zeitraum: await zeitraum(page, process.env.RNF_MIT_VON || "2026-11-09", process.env.RNF_MIT_BIS || "2026-11-15") };
        Object.assign(z.mit, await hochladen(page, `LN-MIT-PLANTAG-${LN_AN ? "an" : "aus"}-${drole}-${gname}`, seed + 20));
      }
      z.konsole = fehlerLog.slice(-6);
      await page.screenshot({ path: path.join(AUS, `pf-${drole}-${gname}-dark.png`) });
      expect(await thema(page, "light"), "témoin : clair").toBe("light");
      await postfach(page); await page.screenshot({ path: path.join(AUS, `pf-${drole}-${gname}-light.png`) });
      fs.writeFileSync(path.join(AUS, `pf-${drole}-${gname}.json`), JSON.stringify(z, null, 1));
      console.log(`RNF-LN2 ${JSON.stringify(z).slice(0, 3000)}`);
      expect(W.fremd.filter((u) => !/nominatim|photon/.test(u)), "aucune requête hors machine (hors géocodage connu)").toEqual([]);
      expect(z.postfach.da, "témoin : Baustellen-Postfach ouvert").toBe(true);
      if (drole === "teamleiter") return;   // relevé seul (le droit d'écrire un LN dépend du profil)
      expect(z.postfach.lnKnopf, "témoin : bouton 📎 LN hochladen visible").toBeGreaterThan(0);
      expect(z.ohne.chooser, "① le sélecteur de fichier s'ouvre").toBe(true);
      const o = z.ohne.db;
      if (LN_AN) {
        expect(o.some((x) => x.fundstelle.includes(`LN-OHNE-PLANTAG-an-${drole}-${gname}.pdf`)), "① AN : Papier-LN rangé, nom en .pdf").toBe(true);
        expect(o.reduce((s, x) => s + x.bildDaten, 0), "① AN : aucune donnée image").toBe(0);
        expect(z.mit.zeitraum.chip || "", "④ témoin : la période a des jours au plan").not.toMatch(/🎯 0 /);
        expect(z.mit.db.some((x) => x.fundstelle.includes(`LN-MIT-PLANTAG-an-${drole}-${gname}.pdf`)), "④ AN : le LN du Postfach est rangé en .pdf").toBe(true);
        expect(z.mit.db.reduce((s, x) => s + x.bildDaten, 0), "④ AN : aucune donnée image au Postfach").toBe(0);
      } else {
        expect(o, "① AUS : rien n'est écrit").toEqual([]);
        expect(z.mit.zeitraum.chip || "", "④ témoin : la période a des jours au plan").not.toMatch(/🎯 0 /);   // AUS : relevé du rangement (comme c502)
      }
    }, 900000);
  }
});
