// ============================================================
//  M9 · 04.12.2026 — LA BANDE DU RESSORT, UNE SEULE FORME DANS TOUTE L'APP (revue M3 int15, défaut #3, points D et E).
//  L'APP RÉELLE (vite, monde local `?dev=dispo`, Geschäftsführung) sur la carte des clés de PROD (ui:entete_alle_1123,
//  ui:entete_modell_1123, ln:struktur_1203, ui:zentrale_kopf, ln:mail_ms_1203 = an), 390×844 tactile et 1280×800,
//  clair et sombre ; Disposition, Personal, Projekte, Leistungsnachweise, Material, Kraftstoff. Le banc ROUGIT si :
//   ① (#3) au téléphone, à l'ouverture d'un Ressort ou après un onglet choisi, l'onglet actif n'est pas ENTIÈREMENT dans
//      la partie visible de la bande ; ou la page défile en largeur, ou elle bouge verticalement pour le ramener ;
//   ② (#3) la bande cache des onglets à droite sans fondu au bord droit ;
//   ③ (D) un onglet actif est encore la pilule moutarde pleine, dans n'importe quelle bande ; ou un titre d'onglet (actif
//      ou non) passe sous le contraste AA (4,5:1) contre son fond ;
//   ⑤ (#3, chemin de la revue) choisi à 1280 puis la fenêtre passe à 390 : l'onglet ouvert hors de la bande visible ;
//   ④ (E) deux compteurs n'ont pas la même hauteur, un compteur à 1 ou 2 chiffres n'est pas rond (largeur ≠ hauteur),
//      ou son texte n'est pas --t-mikro tabulaire.
//  BANC_BILDER=<dossier> : la bande de chaque Ressort, par contexte (clés de prod). Aucune requête hors 127.0.0.1.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const BILDER = process.env.BANC_BILDER || "";
let server, browser, basis;
const fremd = [];
for (const k of ["VITE_SUPABASE_URL_PRODUKTION", "VITE_SUPABASE_URL_STAGING", "VITE_SUPABASE_URL"]) process.env[k] = "http://127.0.0.1:9";
for (const k of ["VITE_SUPABASE_KEY_PRODUKTION", "VITE_SUPABASE_KEY_STAGING", "VITE_SUPABASE_ANON_KEY"]) process.env[k] = "bidon";
const PROD = { "ui:entete_alle_1123": "an", "ui:entete_modell_1123": "an", "ln:struktur_1203": "an", "ui:zentrale_kopf": "an", "ln:mail_ms_1203": "an" };
const VIEWS = { plan: "disposition", dokumente: "personal", projekte: "projekte", ln: "ln", material: "material", fuel: "kraftstoff" };
const KONTEXTE = [[390, false], [390, true], [1280, false], [1280, true]];
const R = {};

const MESSEN = () => {
  const s = document.querySelector("section.zentrale"); if (!s) return null;
  const sr = s.getBoundingClientRect();
  const probe = document.createElement("span"); probe.style.color = getComputedStyle(document.documentElement).getPropertyValue("--nacht-gold").trim(); document.body.appendChild(probe);
  const gold = [getComputedStyle(probe).color]; probe.style.color = "var(--rf-gold)"; gold.push(getComputedStyle(probe).color);   // les deux ors de la pilule pleine
  probe.style.fontSize = "var(--t-mikro)"; const mikro = getComputedStyle(probe).fontSize; probe.remove();
  const hinten = (e) => { let f = "rgba(0, 0, 0, 0)"; while (e && /rgba\(0, 0, 0, 0\)|transparent/.test(f)) { f = getComputedStyle(e).backgroundColor; e = e.parentElement; } return f; };
  const glieder = [...s.querySelectorAll(".zentrale-glied")].map((g) => {
    const r = g.getBoundingClientRect(), t = g.querySelector(".zentrale-glied-t"), b = g.querySelector(".seg-badge"), br = b && b.getBoundingClientRect(), bs = b && getComputedStyle(b);
    return { an: g.classList.contains("an"), name: (t ? t.textContent : g.textContent).trim().slice(0, 24), links: Math.round(r.left), rechts: Math.round(r.right),
      fond: getComputedStyle(g).backgroundColor, text: getComputedStyle(t || g).color, hinten: hinten(g),
      badge: b ? { w: br.width, h: br.height, ziffern: b.textContent.trim().length, gr: bs.fontSize, num: bs.fontVariantNumeric } : null };
  });
  const a = glieder.find((g) => g.an);
  return { gold, mikro, glieder, an: a ? a.name : null, sichtbar: !!a && a.links >= sr.left - 0.5 && a.rechts <= sr.right + 0.5, band: [Math.round(sr.left), Math.round(sr.right)],
    breite: s.scrollWidth, sicht: s.clientWidth, ueberlauf: s.dataset.ueberlauf || "", seiteBreit: document.documentElement.scrollWidth > window.innerWidth + 0.5, y: window.scrollY,
    fondu: [getComputedStyle(s).webkitMaskImage, getComputedStyle(s).maskImage, getComputedStyle(s, "::after").backgroundImage].filter((x) => x && x !== "none").join(" | ") || "none" };
};

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
  for (const [breite, dunkel] of KONTEXTE) {
    const k = `${breite}-${dunkel ? "dunkel" : "hell"}`; R[k] = {};
    const T = breite < 640;
    const ctx = await browser.newContext({ viewport: { width: breite, height: T ? 844 : 800 }, hasTouch: T, isMobile: T, locale: "de-DE", timezoneId: "Europe/Berlin", colorScheme: dunkel ? "dark" : "light" });
    await ctx.route(/.*/, (r) => { const u = r.request().url(); if (/^(data|blob):/.test(u) || u.startsWith(basis)) return r.continue(); fremd.push(u.slice(0, 80)); return r.abort(); });
    const p = await ctx.newPage();
    await p.goto(basis + "/?dev=dispo");
    await p.getByText("Geschäftsführung", { exact: true }).first().click();
    await p.waitForSelector("[data-view]", { state: "attached", timeout: 120000 });
    // en chaîne : vitest réécrirait un import() écrit dans une fonction ; ici c'est le module de l'APP (même URL vite)
    await p.evaluate(`import("/src/data/backendFlag.js").then((m) => { m._readFromFuerBank(${JSON.stringify(PROD)}); document.documentElement.setAttribute("data-theme", "${dunkel ? "dark" : "light"}"); })`);
    for (const [view, name] of Object.entries(VIEWS)) {
      const da = await p.evaluate((v) => { const el = document.querySelector(`[data-view="${v}"]`); if (el) el.click(); return !!el; }, view);
      if (!da) continue;
      await p.waitForTimeout(2500);
      await p.evaluate((d) => document.documentElement.setAttribute("data-theme", d ? "dark" : "light"), dunkel);
      const m0 = await p.evaluate(MESSEN); if (!m0) continue;
      const liste = R[k][name] = [{ schritt: "öffnen", ...m0 }];
      if (BILDER) { fs.mkdirSync(BILDER, { recursive: true }); const s = await p.$("section.zentrale"); if (s) await s.screenshot({ path: path.join(BILDER, `band-${name}-${k}.png`) }); }
      if (!T) continue;
      for (let i = 0; i < m0.glieder.length; i++) {
        const y0 = await p.evaluate(() => window.scrollY);
        await p.evaluate((i) => { const g = document.querySelectorAll("section.zentrale .zentrale-glied")[i]; if (g) g.click(); }, i);
        await p.waitForTimeout(1800);
        const m = await p.evaluate(MESSEN); if (!m) break;
        liste.push({ schritt: "glied " + i, y0, ...m });
        if (BILDER && !m.sichtbar) await p.screenshot({ path: path.join(BILDER, `rot-${name}-${k}-${i}.png`) });
      }
    }
    if (k === "1280-hell") {   // ⑤ le chemin de la revue M3 : choisi à 1280, puis la fenêtre passe à 390
      await p.evaluate(() => { const el = document.querySelector('[data-view="projekte"]'); if (el) el.click(); }); await p.waitForTimeout(2000);
      await p.evaluate(() => { const g = [...document.querySelectorAll("section.zentrale .zentrale-glied")].pop(); if (g) g.click(); }); await p.waitForTimeout(1500);
      await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(800);
      R.resize = await p.evaluate(MESSEN);
    }
    await ctx.close();
  }
  if (BILDER) fs.writeFileSync(path.join(BILDER, "band-messung.json"), JSON.stringify(R, null, 1));
}, 1200000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]); });

const rgb = (c) => { const m = String(c).match(/[\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m.length > 3 ? m[3] : 1 }; };
const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const misch = (vorne, hinten) => { const v = rgb(vorne), h = rgb(hinten); return { r: v.r * v.a + h.r * (1 - v.a), g: v.g * v.a + h.g * (1 - v.a), b: v.b * v.a + h.b * (1 - v.a) }; };
const kontrast = (text, fond, hinten) => { const f = misch(fond, hinten), t = misch(text, `rgb(${f.r},${f.g},${f.b})`); const a = lum(t), b = lum(f); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); };

describe("bande du Ressort (clés de prod) : une forme, l'actif à l'écran", () => {
  it("⑤ choisi à 1280 (dernier onglet de Projekte), la fenêtre passe à 390 : l'onglet ouvert reste dans la bande visible", () => {
    expect(R.resize && R.resize.an, "mesure faite").toBeTruthy();
    expect(R.resize.sichtbar, `« ${R.resize.an} » hors de ${R.resize.band}`).toBe(true);
  });
  it("au moins quatre Ressorts mesurés dans chaque contexte", () => { for (const [b, d] of KONTEXTE) expect(Object.keys(R[`${b}-${d ? "dunkel" : "hell"}`] || {}).length).toBeGreaterThanOrEqual(4); });
  for (const [breite, dunkel] of KONTEXTE) {
    const k = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    for (const name of Object.values(VIEWS)) {
      it(`${k} ${name}`, () => {
        for (const m of (R[k] && R[k][name]) || []) {
          const wo = `${name} ${m.schritt}`;
          expect(m.seiteBreit, `${wo} : la page défile en largeur`).toBe(false);
          if (breite < 640 && m.an) {
            expect(m.sichtbar, `${wo} : « ${m.an} » hors de la bande visible ${m.band}`).toBe(true);
            if (m.y0 !== undefined) expect(m.y, `${wo} : la page a bougé`).toBe(m.y0);
            if (m.ueberlauf === "start" || m.ueberlauf === "mitte") expect(m.fondu, `${wo} : pas de fondu à droite`).not.toBe("none");
          }
          for (const g of m.glieder) {
            if (g.an) expect(m.gold, `${wo} : « ${g.name} » pilule moutarde pleine (${g.fond})`).not.toContain(g.fond);
            expect(kontrast(g.text, g.fond, g.hinten), `${wo} : « ${g.name} » ${g.text} sur ${g.fond}/${g.hinten}`).toBeGreaterThanOrEqual(4.5);
          }
          const b = m.glieder.filter((g) => g.badge).map((g) => g.badge);
          for (const x of b) {
            expect(Math.abs(x.h - b[0].h), `${wo} : hauteurs de compteurs`).toBeLessThanOrEqual(0.5);
            if (x.ziffern <= 2) expect(Math.abs(x.w - x.h), `${wo} : compteur ${x.ziffern} chiffres ${x.w}×${x.h} pas rond`).toBeLessThanOrEqual(0.5);
            expect(x.gr).toBe(m.mikro); expect(x.num).toContain("tabular-nums");
          }
        }
      });
    }
  }
});
