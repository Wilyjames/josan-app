// ============================================================
//  M13 · 04.12.2026 · HOTFIX « où est le zuordnung des LN ? » (M3 16:40Z, plan validé 16:48Z).
//  Banc : TOUT bouton de Zuordnung des écrans LN est VISIBLE sans dépliage et CLIQUABLE, sous la carte des clés de PROD
//  (ui:entete_alle_1123, ui:entete_modell_1123, ln:struktur_1203, ui:zentrale_kopf = an), à 1280 et à 390.
//  Écrans : Zu prüfen (la première ligne ouverte : ouvrir la ligne, c'est choisir le LN, pas déplier un geste), Fehlend,
//  Abrechnung › Rechnungen, Archiv.
//   · « bouton de Zuordnung » : un <button> dont le libellé contient « zuordn » (Zuordnen, Manuell zuordnen, Aus Datencenter
//     zuordnen, Rechnung zuordnen…).
//   · visible : element.checkVisibility() (faux dans un <details> fermé, contrairement à getClientRects).
//   · cliquable : après scrollIntoView, elementFromPoint au centre du bouton est le bouton (ou un de ses enfants), et il n'est pas
//     masqué par pointer-events.
//  Exception expliquée : « ✓ Erledigt (n) · diese Woche » (.ln-struktur-erledigt) — l'historique des LN DÉJÀ zugeordnet ; son
//  « Anderer Baustelle zuordnen » est une RE-affectation, repliée exprès avec l'historique (M9, C-2). Hors de ce repli, rien.
//  Rouge sur la base b0470d0c47 (relevé) : Fehlend 1280 et 390, « Manuell zuordnen » et « Aus Datencenter zuordnen » de chaque
//  box « invisible (dans <details> fermé .ln-struktur-zuordnen) ». (« Zeitraum auf alle Baustellen » et « Nach A-Nummer », repliés
//  avec eux sur la base, n'ont pas « zuordn » dans leur libellé : ln-struktur-c C-2 vérifie qu'aucun repli ne les contient plus.)
//  DONNÉES INVENTÉES (monde komm).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
let server, browser, basis;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 240000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

// M3 (13:17Z) : la carte des clés de PROD — ui:entete_alle_1123, ui:entete_modell_1123, ln:struktur_1203, ui:zentrale_kopf = an —
// posée par-dessus la carte de la scène (même procédé que travail/M3/revue-int15-1204). Tous les bancs la prennent, sauf ⑤
// (la barre ModulBereiche n'existe que hors bande).
const PROD_KARTE = ["ui:entete_alle_1123", "ui:entete_modell_1123", "ln:struktur_1203", "ui:zentrale_kopf"];
async function ln(breite, dunkel, wege, prod = true) {
  const mobil = breite < 600;
  const ctx = await browser.newContext({ viewport: { width: breite, height: mobil ? 844 : 900 }, ...(mobil ? { hasTouch: true, isMobile: true } : {}),
    reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
  await ctx.addInitScript((d) => { try { if (d) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* stockage refusé */ } }, dunkel);
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo&welt=komm");
  for (let n = 0; n < 480 && !(await page.locator(".side [data-view=ln]").count()); n++) {
    const p = page.getByText("Administrator", { exact: true }).first();
    if (await p.count()) await p.click({ timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(250);
  }
  await page.waitForSelector(".side [data-view=ln]", { state: "attached", timeout: 10000 });
  await page.evaluate('import("/src/modules/ln/lnStruktur.js").then((m) => m.lnStrukturSetzen(true))');   // en chaîne : vitest réécrirait un import() écrit en fonction
  if (prod) {
    const karte = await page.evaluate(`import("/src/data/backendFlag.js").then((m) => { const k = ${JSON.stringify(PROD_KARTE)};
      m._readFromFuerBank({ ...(m.konfigZuletzt() || {}), ...Object.fromEntries(k.map((x) => [x, "an"])) }); return k.filter((x) => m.schalterAn(x) !== true); })`);
    expect(karte, "clés de prod non posées").toEqual([]);
  }
  await page.waitForTimeout(800);
  await page.evaluate(() => document.querySelector(".side [data-view=ln]").click());
  for (const re of wege) {
    await page.waitForFunction((q) => [...document.querySelectorAll("button")].some((e) => e.offsetParent && new RegExp(q).test(e.textContent.trim())), re, { timeout: 60000 });
    await page.evaluate((q) => [...document.querySelectorAll("button")].find((e) => e.offsetParent && new RegExp(q).test(e.textContent.trim())).click(), re);
    await page.waitForTimeout(1200);
  }
  return { ctx, page };
}


const SCHIRME = [["Zu prüfen", ["^Zu prüfen"]], ["Fehlend", ["^Fehlend"]], ["Rechnungen", ["^Abrechnung", "^Rechnungen"]], ["Archiv", ["^Archiv"]]];

describe("M13 · hotfix Zuordnung — chaque bouton de Zuordnung est visible sans dépliage et cliquable (clés de prod)", () => {
  for (const breite of [1280, 390]) {
    for (const [name, wege] of SCHIRME) {
      it(`${name}, ${breite}`, async () => {
        const { ctx, page } = await ln(breite, false, wege);
        await page.waitForTimeout(1500);
        if (name === "Zu prüfen") {
          await page.waitForSelector(".ln-struktur-zeile>summary", { timeout: 60000 });
          await page.evaluate(() => document.querySelector(".ln-struktur-zeile>summary").click());
          await page.waitForTimeout(1800);
        }
        const kandidaten = await page.evaluate(() => {
          const alle = [...document.querySelectorAll(".content button")].filter((b) => /zuordn/i.test(b.textContent));
          return alle.map((b, i) => { b.dataset.m13Zu = String(i); return {
            i, t: b.textContent.replace(/\s+/g, " ").trim().slice(0, 60),
            ausnahme: !!b.closest(".ln-struktur-erledigt"),
            // une AUTRE ligne de Zu prüfen / RE setzen, fermée : c'est un autre LN, pas un geste replié de celui qu'on regarde
            andereZeile: !!b.closest(".ln-struktur-zeile:not([open])"),
          }; });
        });
        const geprueft = kandidaten.filter((k) => !k.ausnahme && !k.andereZeile);
        const fehler = [];
        for (const k of geprueft) {
          const r = await page.evaluate((i) => {
            const b = document.querySelector(`[data-m13-zu="${i}"]`);
            if (!b.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) {
              const d = b.closest("details:not([open])");
              return "invisible" + (d ? " (dans <details> fermé ." + String(d.className).split(" ")[0] + ")" : "");
            }
            b.scrollIntoView({ block: "center", inline: "center" });
            const q = b.getBoundingClientRect();
            if (q.width < 1 || q.height < 1) return "sans taille";
            if (getComputedStyle(b).pointerEvents === "none") return "pointer-events:none";
            const e = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2);
            return e && (e === b || b.contains(e)) ? "" : "recouvert par " + (e ? e.tagName + "." + String(e.className).split(" ")[0] : "rien");
          }, k.i);
          if (r) fehler.push(`${k.t} : ${r}`);
        }
        await ctx.close();
        if (name === "Fehlend") expect(geprueft.map((k) => k.t), "Fehlend porte ses gestes de Zuordnung").toEqual(expect.arrayContaining(["Manuell zuordnen", "Aus Datencenter zuordnen"]));
        expect(geprueft.length, `${name} : au moins un bouton de Zuordnung`).toBeGreaterThan(0);
        expect(fehler, `${name} ${breite}`).toEqual([]);
      }, 300000);
    }
  }
  it("aucune requête hors 127.0.0.1", () => expect(fremd).toEqual([]));
});
