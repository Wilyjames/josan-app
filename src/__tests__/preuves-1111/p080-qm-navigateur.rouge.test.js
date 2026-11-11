// ROUGE VOULU : cinq fautes du parcours QM (navigation, Verlauf, hors ligne) vues dans le vrai navigateur — à verdir par les corrections dans src/modules/verlauf/components/VerlaufView.jsx (l.321 et l.60-74), src/components/FaulerBildschirm.jsx (l.115-126) et src/legacy/App.jsx (l.4961 linkKopieren, décision du propriétaire ; l.17774 saveInfo)
// ============================================================
//  PARCOURS 080 — profil QM (« sieht ALLE Menüs, aber nur LESEND »),
//  zone : recherche, navigation, profil, réglages, hors ligne, Verlauf.
//  Modèle : src/__tests__/h2bis/h2bis-tour7.test.js (vite dev + Chromium,
//  harnais `?dev=dispo`, choix du profil « Qualitätsmanagement »). Local seul.
//
//  ① F-080-1 (écran) : Verlauf offre au QM « ✎ Diese Eintragung richtigstellen »
//     sur chaque ligne (101 boutons dans la démo) ; il tape, valide, et la porte
//     refuse. Cause : VerlaufView.jsx l.321 `darfKorrigieren = !erlaubt` ne
//     regarde que la borne de domaine, jamais le droit d'écrire `verlauf`.
//  ② F-080-2 : le filtre « Bereich » affiche des clés brutes (audit, dossier,
//     einsatzsteuerung, erfahrung, kette, projekte, smart, woerterbuch…) :
//     DOMAENE_LABEL (VerlaufView.jsx l.60) ne connaît pas ces domaines.
//  ③ F-080-4 : hors ligne, un écran jamais ouvert en ligne (Audit-Mappe,
//     QM-Übersicht, Verlauf…) affiche « Neue Version verfügbar — … Die App
//     wurde soeben aktualisiert » : faux, il n'y a pas de version neuve, il
//     n'y a pas de réseau. FaulerBildschirm.jsx l.119-125 ne lit pas onLine.
//  ④ F-080-5 : « 🔗 Link kopieren » copie /verlauf ; ce lien, ouvert, mène à
//     la Lage (startAnsicht.js, décision du 05.11 « toujours l'accueil »).
//  ⑤ F-080-6 : Mein Konto › Mein Zugang enregistre sans contrôle une date de
//     naissance FUTURE (2030) et un téléphone sans chiffre (« abc ») et dit
//     « Gespeichert » : App.jsx l.17774-17776 (saveInfo) ne valide rien.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { existsSync } from "node:fs";
import process from "node:process";

const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && existsSync(p));
let server = null, browser = null, basis = "", grund = "";
beforeAll(async () => {
  try {
    const { createServer } = await import("vite");
    server = await createServer({ logLevel: "silent", server: { port: 0, strictPort: false, hmr: false } });
    await server.listen();
    basis = server.resolvedUrls.local[0].replace(/\/$/, "");
    const { chromium } = await import("playwright");
    browser = await chromium.launch({ ...(PFAD ? { executablePath: PFAD } : {}), args: ["--headless", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"] });
  } catch (e) { grund = String((e && e.message) || e).split("\n")[0]; }
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

/** Un contexte neuf, connecté en QM par le harnais, réseau limité à la machine. */
async function alsQm({ viewport = { width: 1366, height: 800 }, pfad = "/?dev=dispo" } = {}) {
  expect(browser, "Chromium et vite doivent démarrer : " + grund).toBeTruthy();
  const ctx = await browser.newContext({ viewport });
  await ctx.route("**/*", (r) => (r.request().url().startsWith(basis) ? r.continue() : r.abort()));
  const p = await ctx.newPage();
  await p.goto(basis + pfad, { waitUntil: "networkidle" });
  await p.getByText("Qualitätsmanagement", { exact: true }).first().click({ timeout: 30000 });
  await p.waitForFunction(() => document.querySelector("aside button[data-view]"), null, { timeout: 60000 });
  await p.waitForTimeout(1500);
  return { ctx, p };
}
const oeffnen = (p, v) => p.evaluate((x) => document.querySelector(`aside button[data-view="${x}"]`).click(), v);

describe("P080 · QM au navigateur", () => {
  it("① F-080-1 : Verlauf n'offre au QM aucun « richtigstellen » (il n'a pas schreiben.verlauf)", async () => {
    const { ctx, p } = await alsQm();
    await oeffnen(p, "verlauf");
    await p.waitForSelector('[data-anker="verlauf.suche"]', { timeout: 30000 });
    await p.waitForFunction(() => /\d+\+?\s*Einträge/i.test(document.querySelector("main").innerText), null, { timeout: 60000 })
      .catch(async (e) => { throw new Error(e.message + " — lu : " + (await p.evaluate(() => document.querySelector("main").innerText)).replace(/\s+/g, " ").slice(0, 600)); });
    const knoepfe = await p.locator('[data-anker="teamleiter-verlauf-richtigstellen"]').count();
    await ctx.close();
    expect(knoepfe, "boutons « Diese Eintragung richtigstellen » offerts au QM").toBe(0);
  }, 180000);

  it("② F-080-2 : le filtre « Bereich » ne montre aucune clé technique brute", async () => {
    const { ctx, p } = await alsQm();
    await oeffnen(p, "verlauf");
    await p.waitForSelector('[data-anker="verlauf.filter-bereich"]', { timeout: 30000 });
    await p.waitForFunction(() => /\d+\+?\s*Einträge/i.test(document.querySelector("main").innerText), null, { timeout: 60000 })
      .catch(async (e) => { throw new Error(e.message + " — lu : " + (await p.evaluate(() => document.querySelector("main").innerText)).replace(/\s+/g, " ").slice(0, 600)); });
    await p.click('[data-anker="verlauf.filter-bereich"]');
    await p.waitForTimeout(500);
    const optionen = await p.evaluate(() => [...document.querySelectorAll("[role=option]")].map((e) => e.innerText.replace(/[✓\n]/g, " ").trim()).filter(Boolean));
    await ctx.close();
    expect(optionen.length, "le filtre doit lister des domaines").toBeGreaterThan(3);
    // « • smart », « • kette » : l'icône de repli + la clé en minuscules = un domaine sans libellé.
    const roh = optionen.filter((o) => /^(•\s*)?[a-z][a-z_]*$/.test(o));
    expect(roh, "domaines sans libellé allemand : " + roh.join(", ")).toEqual([]);
  }, 180000);

  it("③ F-080-4 : hors ligne, un écran jamais ouvert ne prétend pas « Neue Version verfügbar »", async () => {
    const { ctx, p } = await alsQm({ viewport: { width: 390, height: 844 } });
    await ctx.setOffline(true);
    await p.waitForTimeout(1000);
    await oeffnen(p, "auditmappe");
    await p.waitForFunction(() => /Neu laden|Kein Netz|offline|nicht geladen/i.test(document.querySelector("main").innerText), null, { timeout: 30000 }).catch(() => {});
    const text = await p.evaluate(() => document.querySelector("main").innerText);
    await ctx.setOffline(false);
    await ctx.close();
    expect(text).not.toMatch(/Neue Version verfügbar/);
    expect(text).not.toMatch(/soeben aktualisiert/);
    expect(text).toMatch(/Kein Netz|offline|keine Verbindung|ohne Netz/i);
  }, 180000);

  it("④ F-080-5 : le lien de « 🔗 Link kopieren » rouvre l'écran qu'il nomme", async () => {
    const { ctx, p } = await alsQm();
    await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: basis });
    await oeffnen(p, "verlauf");
    await p.waitForSelector('[data-anker="verlauf.suche"]', { timeout: 30000 });
    await p.click('[data-anker="nav.link-kopieren"]');
    await p.waitForTimeout(500);
    const link = await p.evaluate(() => navigator.clipboard.readText());
    expect(link).toMatch(/\/verlauf/);
    // La même personne ouvre le lien (harnais : `dev=dispo` ajouté, profil QM).
    const u = new URL(link); u.searchParams.set("dev", "dispo");
    const neu = await ctx.newPage();
    await neu.goto(u.toString(), { waitUntil: "networkidle" });
    await neu.getByText("Qualitätsmanagement", { exact: true }).first().click({ timeout: 30000 }).catch(() => {});
    await neu.waitForFunction(() => document.querySelector("aside button[data-view]"), null, { timeout: 60000 });
    await neu.waitForTimeout(2500);
    const wo = await neu.evaluate(() => ({ pfad: location.pathname, verlauf: !!document.querySelector('[data-anker="verlauf.suche"]') }));
    await ctx.close();
    expect(wo.pfad, "le lien copié mène ailleurs").toBe("/verlauf");
    expect(wo.verlauf).toBe(true);
  }, 180000);

  it("⑤ F-080-6 : Mein Zugang refuse une date de naissance future et un téléphone sans chiffre", async () => {
    const { ctx, p } = await alsQm();
    await oeffnen(p, "konto");
    await p.waitForSelector('input[placeholder="+49 …"]', { timeout: 30000 });
    const toasts = () => p.evaluate(() => [...document.querySelectorAll(".toast, [role=status], [role=alert]")].map((t) => t.innerText).join(" / "));
    await p.locator("main input[type=date]").first().fill("2030-01-01");
    await p.getByRole("button", { name: "Speichern" }).first().click();
    await p.waitForTimeout(800);
    const nachGeb = await toasts();
    await p.locator("main input[type=date]").first().fill("");
    await p.locator('input[placeholder="+49 …"]').fill("abc");
    await p.getByRole("button", { name: "Speichern" }).first().click();
    await p.waitForTimeout(800);
    const nachTel = await toasts();
    await ctx.close();
    expect(nachGeb, "Geburtstag 2030 accepté").not.toMatch(/Gespeichert/);
    expect(nachTel.split("/").filter((t) => /Gespeichert/.test(t)).length, "Telefon « abc » accepté").toBeLessThanOrEqual((nachGeb.match(/Gespeichert/g) || []).length);
  }, 180000);
});
