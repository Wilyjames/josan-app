// ============================================================
//  M12 · audit 05.12, lot 2 (décisions M3 08:47Z) — écrans FUHRPARK (liste, Wartung, ADAC, formulaire véhicule,
//  formulaire ADAC), 390 ET 1280, clair ET sombre. Scène : browser/fuhrpark-audit.html (VRAI FuhrparkBereich, VRAIE
//  feuille, données INVENTÉES, aucun réseau).
//   F1 : toute cible (bouton, champ, choix, case et son libellé) fait ≥ 44 px — aussi au-dessus de 640 px.
//   F2 : une pastille cliquable (.kf-chip[data-hinweis], TÜV/ADAC) répond au doigt sur 44 px de haut (zone tactile),
//        sa peinture reste une pilule de 24 px.
//   F4 : aucun emoji sur les boutons, pastilles, libellés et lignes (icônes au trait de la maison). Hors portée : le
//        « Verbunden » commun (.vb-leiste, smart/VerbundenKnopf.jsx), signalé à part.
//   F5 : la pastille ADAC de la liste dit l'échéance (« bis JJ.MM.AAAA ») et distingue gültig / bald / abgelaufen.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEITE = "/src/__tests__/m12-audit-glocke-1205/browser/fuhrpark-audit.html";
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { await browser?.close(); await server?.close(); });

const SZENEN = [["fzliste", "fzliste", null], ["fzwartung", "fzwartung", null], ["fzadac", "fzadac", null],
  ["fz-form", "fzliste", (p) => p.locator("[data-anker='fp.fahrzeug-bearbeiten']").first().click()],
  ["adac-form", "fzadac", (p) => p.locator("[data-anker='fuhrpark-adac-bearbeiten']").first().click()]];

const messen = () => {
  const root = document.querySelector(".content");
  const sichtbar = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden"; };
  const fs = (e) => `${e.tagName.toLowerCase()}«${(e.innerText || e.value || e.getAttribute("aria-label") || "").trim().slice(0, 30)}» ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`;
  const ziele = [...root.querySelectorAll(".rf-fuhrpark :is(button,select,textarea,input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=file]),[role=button]:not(.kf-chip),label:has(>input[type=checkbox]))")]
    .filter((e) => sichtbar(e) && !e.closest(".vb-leiste"));
  const klein = ziele.filter((e) => { const r = e.getBoundingClientRect(); return r.height < 44 || r.width < 44; }).map(fs);
  const chips = [...root.querySelectorAll(".rf-fuhrpark .kf-chip[data-hinweis]")].filter(sichtbar);
  // la zone : ::after posé (hauteur de la pilule + débords ≥ 44) ; et, pour la pastille amenée dans la fenêtre, le doigt à ±21 px la touche
  const zone = (c) => { const a = getComputedStyle(c, "::after"); const h = c.getBoundingClientRect().height - (parseFloat(a.top) || 0) - (parseFloat(a.bottom) || 0);
    return getComputedStyle(c).position !== "static" && a.position === "absolute" && a.content !== "none" && h >= 44; };
  const chipKlein = chips.filter((c) => { if (!zone(c)) return true; c.scrollIntoView({ block: "center" }); const r = c.getBoundingClientRect(); const x = r.left + Math.min(r.width / 2, 20);
    const ys = [r.top + r.height / 2 - 21, r.top + r.height / 2 + 21]; if (ys.some((y) => y < 0 || y >= innerHeight)) return false;
    return ys.some((y) => { const t = document.elementFromPoint(x, y); return !t || t.closest(".kf-chip[data-hinweis]") !== c; }); }).map(fs);
  const chipHoehe = chips.map((c) => Math.round(c.getBoundingClientRect().height));
  const EMO = /[\p{Extended_Pictographic}➕＋✎]/u;
  const emo = [...root.querySelectorAll(".rf-fuhrpark :is(button,.kf-chip,[role=button],label,.kf-item-t,.kf-item-z>span,.kf-item-g,td,.hint,.sec-t,b)")]
    .filter((e) => sichtbar(e) && !e.closest(".vb-leiste") && EMO.test(e.innerText || "")).map((e) => (e.innerText || "").trim().slice(0, 40));
  const adac = [...root.querySelectorAll(".rf-fuhrpark-liste [data-fuhrpark-key] .kf-chip")].filter((c) => /ADAC/.test(c.innerText))
    .map((c) => ({ key: c.closest("[data-fuhrpark-key]").dataset.fuhrparkKey, text: c.innerText.trim(), farbe: ["gruen", "orange", "rot"].find((k) => c.classList.contains(k)) }));
  return { ziele: ziele.length, klein, chips: chips.length, chipKlein, chipHoehe, emo: [...new Set(emo)], adac, ueberlauf: document.documentElement.scrollWidth - innerWidth };
};

// M13 (06.12) décision 139 : la scène date ses véhicules par rapport à l'horloge du navigateur (tag(n) : setDate + toISOString),
// rouge entre 00:00 et 01:00 Berlin (« in 19 » au lieu de « in 20 Tagen »). L'horloge de la page est FIGÉE au 05.12 12:00 Berlin.
const JETZT = "2026-12-05T11:00:00.000Z";   // M13 décision 139
const oeffnen = async (view, tun, breite, theme) => {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
  await page.clock.setFixedTime(new Date(JETZT));   // M13 décision 139 : horloge de la page figée
  const fehler = []; page.on("pageerror", (e) => fehler.push(String(e)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?view=${view}&theme=${theme}`);
  await page.waitForFunction(() => window.__fertig, null, { timeout: 90000 });
  expect(await page.evaluate(() => new Date().toISOString()), "horloge de la page figée au 05.12 (garde, décision 139)").toBe(JETZT);
  await page.waitForSelector(".rf-fuhrpark", { timeout: 30000 }); await page.waitForTimeout(500);
  if (tun) { await tun(page); await page.waitForTimeout(400); }
  const m = await page.evaluate(messen); await page.close();
  expect(fehler).toEqual([]);
  return m;
};

describe("Fuhrpark : cibles 44 px, pastilles au doigt, icônes au trait (lot 2 M12)", () => {
  for (const [name, view, tun] of SZENEN) for (const breite of [390, 1280]) for (const theme of ["light", "dark"]) it(`${name} · ${breite} · ${theme}`, async () => {
    const m = await oeffnen(view, tun, breite, theme);
    expect(m.ziele).toBeGreaterThan(0);
    expect(m.klein, "F1 : cibles < 44 px").toEqual([]);
    expect(m.chipKlein, "F2 : pastille cliquable sans zone de 44 px").toEqual([]);
    expect(m.chipHoehe.every((h) => h <= 26), "F2 : la pastille reste une pilule").toBe(true);
    expect(m.emo, "F4 : emoji").toEqual([]);
    expect(m.ueberlauf).toBe(0);
  }, 180000);
  for (const breite of [390, 1280]) it(`F5 · la pastille ADAC dit l'échéance · ${breite}`, async () => {
    const m = await oeffnen("fzliste", null, breite, "light");
    const fz1 = m.adac.find((a) => a.key === "fz-1"), fz3 = m.adac.find((a) => a.key === "fz-3");
    expect(fz1 && fz1.text).toMatch(/bis \d{2}\.\d{2}\.\d{4}/);
    expect(fz1.text).toMatch(/in 20 Tagen/);
    expect(fz1.farbe, "bald (≤ 30 Tage)").toBe("orange");
    expect(fz3 && fz3.text).toMatch(/bis \d{2}\.\d{2}\.\d{4} · abgelaufen/);
    expect(fz3.farbe).toBe("rot");
  }, 180000);
});
