// HOTFIX LN-PAPIER (A.chef-lib …otrd, 12.11) : preuve MOBILE dans l'app GEBAUTE (p057-_welt.mjs), Chromium émulant
// iPhone 13 et Pixel 7 (viewport, DPR, toucher, UA), thème SOMBRE et CLAIR par le vrai bouton, profils lnb et chefin.
// Interrupteur ln:vorbereitet_nur_auf_wunsch posé à "an" dans app_config.read_from du monde local AVANT la connexion
// (RNF_LN_AUS=1 : on ne le pose pas — témoin AUS : ni sélecteur ni bouton).
// Écran 07 « BAUSTELLEN OHNE LN/RE » : ouvert par la tuile « Ohne LN » (title « Liste ohne LN/RE öffnen »).
// Relevé : sélecteurs [data-anker=ln.schicht.ln-art.wahl] et boutons [data-anker=ln.schicht.ln-hochladen] (nombre,
// visibles, taille ≥ 44 px au toucher, contraste du texte sur fond composé). En SOMBRE, une fois par appareil et profil :
// le geste « Papier » (choix de l'option Papier, message lu) puis « 📎 LN hochladen » avec une PHOTO PNG (WhatsApp) :
// relevé des téléversements vers le stockage factice (méthode, chemin, content-type) — attendu : un PDF, jamais une image.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { PNG } from "pngjs";
import { devices } from "playwright";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltStarten } from "./p057-_welt.mjs";

const AUS = process.env.RNF_AUS || path.join(os.tmpdir(), "rnf-ln-papier");
const LN_AN = !process.env.RNF_LN_AUS;
let W;
beforeAll(async () => {
  fs.mkdirSync(AUS, { recursive: true }); W = await weltStarten();
  if (LN_AN) await W.db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify({ "ln:vorbereitet_nur_auf_wunsch": "an" })]);
}, 600000);
afterAll(async () => { if (W) await W.stoppen(); });
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
// 17:5xZ : le dépôt ne passe PAS par storage/v1 (saveFile + lnManagementRepository.lnHochladen écrivent dans app_state,
// state:ln) : la preuve se lit dans la base du monde local — lignes app_state touchées après le geste.
async function dbJetzt() { return (await W.db.query("select clock_timestamp() as t")).rows[0].t; }
async function dbSeit(t0, suche) {
  const r = await W.db.query("select key, value from public.app_state where updated_at >= $1 or (cast($2 as text) is not null and value like '%' || $2 || '%')", [t0, suche || null]);
  return r.rows.map((x) => { const v = String(x.value || ""); const i = suche ? v.indexOf(suche) : -1;
    return { key: x.key, laenge: v.length, pdfDaten: (v.match(/data:application\/pdf/g) || []).length, bildDaten: (v.match(/data:image\//g) || []).length,
      fundstelle: i >= 0 ? v.slice(Math.max(0, i - 160), i + 200) : null, lnart: (v.match(/"[^"]*\|lnart"\s*:\s*"[^"]*"/g) || []).slice(0, 6) }; });
}

function foto() {
  const p = new PNG({ width: 120, height: 160 });
  for (let i = 0; i < p.data.length; i += 4) { p.data[i] = (i / 4) % 120 * 2; p.data[i + 1] = 90; p.data[i + 2] = 160; p.data[i + 3] = 255; }
  return PNG.sync.write(p);
}
async function thema(page, ziel) {
  for (let n = 0; n < 2; n++) {
    const t = await page.evaluate(() => document.documentElement.dataset.theme || "light");
    if ((ziel === "dark") === (t === "dark")) return t;
    await page.evaluate(() => { const b = document.querySelector('button[title="Hell / Dunkel"]'); if (b) b.click(); }); await warten(800);
  }
  return page.evaluate(() => document.documentElement.dataset.theme || "light");
}
async function schirm07(page) {
  await page.evaluate(() => { const p = "/ln"; history.pushState({ josanOrt: p }, "", p); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: p } })); });
  await warten(2000);
  // 17:3xZ : au téléphone la tuile KPI n'est pas à l'écran ; l'onglet « Nach Tag » (button[data-gruppe=eingang], setSeg("offen")) ouvre le même écran 07.
  const kpi = await page.evaluate(() => { const k = [...document.querySelectorAll('[title="Liste ohne LN/RE öffnen"]')].find((e) => e.getBoundingClientRect().width > 0)
    || [...document.querySelectorAll("button")].find((e) => (e.innerText || "").trim() === "Nach Tag"); if (k) k.click(); return k ? (k.getAttribute("title") ? "kpi" : "Nach Tag") : false; });
  await warten(1500);
  return { kpi, pfad: await page.evaluate(() => location.pathname), sec07: await page.evaluate(() => [...document.querySelectorAll("*")].some((e) => e.children.length === 0 && /BAUSTELLEN OHNE LN\/RE/.test(e.textContent || ""))) };
}
function lesen() {
  const farbe = (s) => { const m = s.match(/^rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)$/); return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null; };
  const ueber = (o, u) => { const a = o[3] + u[3] * (1 - o[3]); if (!a) return [0, 0, 0, 0]; return [0, 1, 2].map((i) => (o[i] * o[3] + u[i] * u[3] * (1 - o[3])) / a).concat(a); };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const fond = (e) => { const s = []; for (let x = e; x; x = x.parentElement) { const cs = getComputedStyle(x); if (cs.backgroundImage !== "none") return null; const f = farbe(cs.backgroundColor); if (!f) return null; if (f[3] > 0) s.push(f); if (f[3] >= 1) break; } let c = [255, 255, 255, 1]; for (let i = s.length - 1; i >= 0; i--) c = ueber(s[i], c); return c; };
  const mess = (e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); const t = farbe(cs.color); const f = fond(e);
    const q = t && f ? (() => { const a = lum(ueber(t, f)), b = lum(f); return Math.round((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) * 100) / 100; })() : null;
    return { text: (e.innerText || e.value || "").trim().slice(0, 30), w: Math.round(r.width), h: Math.round(r.height), sichtbar: r.width > 0 && r.height > 0, color: cs.color, fond: f ? "rgb(" + f.slice(0, 3).map(Math.round).join(", ") + ")" : "non mesuré", fondL: f ? Math.round(lum(f) * 100) / 100 : null, ratio: q }; };
  const wahl = [...document.querySelectorAll('[data-anker="ln.schicht.ln-art.wahl"]')];
  const knopf = [...document.querySelectorAll('[data-anker="ln.schicht.ln-hochladen"]')];
  return { wahl: wahl.map((e) => ({ ...mess(e), optionen: [...e.options].map((o) => o.value + "=" + o.text) })), knopf: knopf.map(mess) };
}

const GERAETE = { iphone: devices["iPhone 13"], android: devices["Pixel 7"] };
describe(`HOTFIX LN-PAPIER · écran 07 au téléphone (${LN_AN ? "AN" : "AUS"})`, () => {
  for (const drole of ["lnb", "chefin"]) for (const [gname, g] of Object.entries(GERAETE)) {
    it(`${drole} · ${gname}`, async () => {
      const { viewport, deviceScaleFactor, isMobile, hasTouch, userAgent } = g;
      const page = await W.anmelden(drole, viewport, { deviceScaleFactor, isMobile, hasTouch, userAgent });
      const fehlerLog = []; page.on("console", (m) => { if (m.type() === "error") fehlerLog.push(m.text().slice(0, 160)); }); page.on("pageerror", (e) => fehlerLog.push("pageerror " + String(e).slice(0, 160)));
      const dialoge = []; page.on("dialog", async (d) => { dialoge.push(d.type() + ": " + d.message().slice(0, 160)); await d.accept().catch(() => {}); });   // « ersetzen ? » : accepté et relevé
      const hoch = []; page.on("request", (r) => { const u = r.url(); if (/\/storage\/v1\//.test(u) && r.method() !== "GET") hoch.push({ m: r.method(), pfad: decodeURIComponent(u.split("/storage/v1/object/")[1] || "").slice(0, 140), typ: r.headers()["content-type"] || "" }); });
      await warten(3000);
      const zeilen = [];
      for (const ziel of ["dark", "light"]) {
        const ist = await thema(page, ziel); expect(ist === "dark" ? "dark" : "light", `témoin : thème ${ziel}`).toBe(ziel);
        const s = await schirm07(page);
        const z = { thema: ziel, ...s, ...(await page.evaluate(lesen)) };
        if (ziel === "dark" && LN_AN && z.wahl.length) {
          try {
          const sel = page.locator('[data-anker="ln.schicht.ln-art.wahl"]').first();
          const papier = (await sel.evaluate((e) => [...e.options].find((o) => /papier/i.test(o.text) || /papier/i.test(o.value)))) ? await sel.evaluate((e) => [...e.options].find((o) => /papier/i.test(o.text) || /papier/i.test(o.value)).value) : null;
          const vorher = await sel.inputValue();
          const tP = await dbJetzt();
          if (papier && vorher === papier) { const v = await sel.evaluate((e) => [...e.options].find((o) => !/papier/i.test(o.text)).value); await sel.selectOption(v); await warten(1200); }
          if (papier) { await sel.selectOption(papier); await warten(1500); }
          z.papierDb = await dbSeit(tP, "lnart");
          z.papierGeste = { vorher, papier, nachher: await sel.inputValue(), meldung: await page.evaluate(() => [...document.querySelectorAll(".toast, [role=status], [role=alert]")].map((e) => (e.innerText || "").trim()).filter(Boolean).slice(-2)) };
          const vorN = hoch.length;
          const tU = await dbJetzt();
          const fc = page.waitForEvent("filechooser", { timeout: 8000 }).catch(() => null);
          await page.locator('[data-anker="ln.schicht.ln-hochladen"]').first().tap().catch(async () => { await page.locator('[data-anker="ln.schicht.ln-hochladen"]').first().click(); });
          const chooser = await fc;
          z.upload = { chooser: !!chooser, accept: chooser ? await chooser.element().getAttribute("accept") : null };
          if (chooser) { await chooser.setFiles({ name: `IMG-20261112-WA0007-${drole}-${gname}.png`, mimeType: "image/png", buffer: foto() }); await warten(2500);
            // 17:57Z : 2e dépôt sur la même Schicht → modale de l'app « Geprüften Leistungsnachweis ersetzen? » : relevée, puis « Ja, ersetzen ».
            z.ersetzenModal = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "Ja, ersetzen" && x.getBoundingClientRect().width > 0);
              if (!b) return null; const titel = (b.closest("[role=dialog], .modal, .sheet, div") || document.body).innerText.split("\n").find((l) => /ersetzen\?/.test(l)) || ""; b.click(); return titel.trim() || "Ja, ersetzen"; });
            await warten(5000); }
          z.upload.hoch = hoch.slice(vorN);
          z.uploadDb = await dbSeit(tU, `IMG-20261112-WA0007-${drole}-${gname}`);
          z.upload.meldung = await page.evaluate(() => [...document.querySelectorAll(".toast, [role=status], [role=alert]")].map((e) => (e.innerText || "").trim()).filter(Boolean).slice(-3));
          z.upload.liegtVor = await page.evaluate(() => /LN liegt vor/.test(document.body.innerText));
          } catch (x) { z.gestenFehler = String(x).slice(0, 200); }
          z.konsole = fehlerLog.slice(-5); z.dialoge = dialoge.slice();
        }
        await page.screenshot({ path: path.join(AUS, `ln07-${drole}-${gname}-${ziel}.png`) });
        zeilen.push(z);
      }
      fs.writeFileSync(path.join(AUS, `ln07-${drole}-${gname}.json`), JSON.stringify(zeilen, null, 1));
      for (const z of zeilen) console.log(`RNF-LN07 ${drole} ${gname} ${z.thema} kpi=${z.kpi} sec07=${z.sec07} wahl=${z.wahl.length} knopf=${z.knopf.length} | wahl[0] ${JSON.stringify(z.wahl[0] || null)} | knopf[0] ${JSON.stringify(z.knopf[0] || null)}${z.upload ? " | papier " + JSON.stringify(z.papierGeste) + " | upload " + JSON.stringify(z.upload) : ""}`);
      expect(W.fremd.filter((u) => !/nominatim|photon/.test(u)), "aucune requête hors machine (hors géocodage connu)").toEqual([]);
      expect(zeilen.every((z) => z.sec07), "témoin : écran 07 ouvert").toBe(true);
      if (!LN_AN) { expect(zeilen.map((z) => z.wahl.length + z.knopf.length), "AUS : ni sélecteur ni bouton").toEqual([0, 0]); return; }
      expect(zeilen.map((z) => z.wahl.length > 0 && z.knopf.length > 0), "AN : sélecteur et bouton sur l'écran 07").toEqual([true, true]);
      const d = zeilen[0];
      expect(d.papierGeste && d.papierGeste.nachher, "geste Papier : l'option Papier est retenue").toBe(d.papierGeste && d.papierGeste.papier);
      expect(d.upload && d.upload.chooser, "📎 ouvre le sélecteur de fichier").toBe(true);
      expect(d.upload.hoch.filter((h) => /image\//.test(h.typ)), "aucune image envoyée au stockage").toEqual([]);
      const fund = (d.uploadDb || []).filter((x) => x.fundstelle);
      expect(fund.length, "le dépôt est écrit dans app_state (nom du fichier retrouvé)").toBeGreaterThan(0);
      expect(fund.some((x) => x.fundstelle.includes(`IMG-20261112-WA0007-${drole}-${gname}.pdf`)), "le fichier rangé porte le nom .pdf (photo convertie)").toBe(true);
      expect(fund.some((x) => x.key.startsWith("file:") && /application\/pdf/.test(x.fundstelle)), "le fichier rangé est application/pdf").toBe(true);
      expect((d.uploadDb || []).reduce((s, x) => s + x.bildDaten, 0), "aucune donnée image écrite par le dépôt").toBe(0);
    }, 900000);
  }
});
