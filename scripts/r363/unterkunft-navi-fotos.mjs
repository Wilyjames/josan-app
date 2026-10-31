#!/usr/bin/env node
// ============================================================
//  r363.6 · K1-UNTERKUNFT-NAVI — DIE UNTERKUNFT AM ECHTEN BILDSCHIRM.
//
//  Inhaber 31.10. ~09:15Z (Auftrag K1-UNTERKUNFT-NAVI) : Unterkunft-
//  Zuweisungen geordnet (KW, dann Baustelle bzw. Unterkunft), und die
//  Namen der Mitarbeiter mit Unterkunft sichtbar markiert.
//
//  Nur localhost und nur der Vite-Entwicklungsserver (`?dev=dispo`, hinter
//  `import.meta.env.DEV` verriegelt). Keine Staging- und keine Prod-Adresse.
//
//    node scripts/r363/unterkunft-navi-fotos.mjs --marke vorher|nachher
//        [--pruefen] [--port 5183] [--aus <dir>]
//
//  Ohne --pruefen : nur Fotos (Unterkunft › Zuweisungen/Woche/Baustellen/
//  Unterkünfte, und der Wochenplan), bei 1440 und 390 px.
//  Mit --pruefen : der Reiter « Zuweisungen » MUSS da sein ; er nennt die
//  KW in der Hausschrift (« KW 44 · 26.10.–01.11. »), ◀/▶ wechselt sie,
//  die Auswahl oben ordnet nach Baustelle bzw. Unterkunft, jeder Name trägt
//  die Marke `.uk-name-marke` mit Zeichen (nicht nur Farbe), eine Legende
//  steht da, und bei 390 px läuft nichts waagerecht aus dem Bild.
//  Ausgang 0 = grün, 1 = rot, 2 = Bank kaputt.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { spawn } from "node:child_process";
import { chromium } from "playwright";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const MARKE = arg("marke", "foto");
const PRUEFEN = process.argv.includes("--pruefen");
const PORT = Number(arg("port", 5193));
const AUS = path.resolve(arg("aus", path.join(process.env.BANK_TMP || "/tmp", "unterkunft-navi-fotos")));
const BASIS = `http://localhost:${PORT}`;
const ZIEL = `${BASIS}/?dev=dispo`;
const PROFIL = arg("profil", "Administrator");
const CHROME = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));

if (!/^http:\/\/localhost:\d+$/.test(BASIS)) { console.error("NUR localhost: " + BASIS); process.exit(2); }

fs.mkdirSync(AUS, { recursive: true });
const BEFUNDE = [];
const pruefe = (name, ok, text) => { BEFUNDE.push({ name, ok: !!ok, text: text || "" }); };

let server = null;
// Die ganze Prozessgruppe (npx → vite) : sonst bleibt vite auf dem Port stehen.
const stop = () => { if (server && server.pid) { try { process.kill(-server.pid, "SIGTERM"); } catch { /* schon beendet */ } server = null; } };
process.on("exit", stop);

async function warte(url, ms = 90000) {
  const bis = Date.now() + ms;
  while (Date.now() < bis) {
    try { const r = await fetch(url, { redirect: "manual" }); if (r.status < 500) return true; } catch { /* noch nicht da */ }
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

async function oeffne(page, view) {
  const menue = page.locator(`[data-anker="menue-eintrag-${view}"]`).first();
  await menue.waitFor({ state: "attached", timeout: 90000 });
  // Am Telefon liegt der Eintrag in der eingeklappten Leiste : dann der
  // Klick des Elements selbst (dieselbe Hand der App, kein Zustand von außen).
  if (await menue.isVisible().catch(() => false)) { await menue.scrollIntoViewIfNeeded().catch(() => null); await menue.click({ timeout: 5000 }).catch(() => menue.evaluate((el) => el.click())); }
  else await menue.evaluate((el) => el.click());
  await page.waitForTimeout(2500);
}

const querlauf = (page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

async function lauf() {
  console.error(`vite dev → ${BASIS}`);
  server = spawn("npx", ["vite", "--port", String(PORT), "--strictPort", "--host", "127.0.0.1"],
    { stdio: ["ignore", "ignore", "inherit"], detached: true, env: { ...process.env, TZ: "Europe/Berlin" } });
  if (!await warte(BASIS + "/")) { console.error("Vite antwortet nicht."); return 2; }

  const browser = await chromium.launch({ executablePath: CHROME, args: ["--no-sandbox"] });
  try {
    for (const [breite, hoehe, name] of [[1440, 900, "1440"], [390, 844, "390"]]) {
      const ctx = await browser.newContext({ viewport: { width: breite, height: hoehe },
        locale: "de-DE", timezoneId: "Europe/Berlin", deviceScaleFactor: 1 });
      const page = await ctx.newPage();
      const kaputt = [];
      page.on("pageerror", (e) => kaputt.push(String(e && e.message)));
      await page.goto(ZIEL, { waitUntil: "domcontentloaded" });
      const profil = page.getByRole("button").filter({ hasText: PROFIL }).first();
      await Promise.race([
        profil.waitFor({ state: "visible", timeout: 90000 }).catch(() => null),
        page.locator('[data-anker="menue-eintrag-unterkunft"]').first().waitFor({ state: "attached", timeout: 90000 }).catch(() => null),
      ]);
      if (await profil.count() > 0 && await profil.isVisible().catch(() => false)) { await profil.click(); await page.waitForTimeout(2500); }

      // ---- der Wochenplan, wie er heute ist (Einhängepunkt der Marke) ----
      await oeffne(page, "plan");
      await page.screenshot({ path: path.join(AUS, `${MARKE}-${name}-wochenplan.png`), fullPage: false });

      // ---- die Unterkunft ----
      await oeffne(page, "unterkunft");
      const reiter = async (anker) => {
        const r = page.locator(`[data-anker="${anker}"]`).first();
        if (!(await r.count())) return false;
        await r.scrollIntoViewIfNeeded().catch(() => null);
        await r.click(); await page.waitForTimeout(1200); return true;
      };
      for (const [anker, teil] of [["unterkunft.seg-zuordnungen", "baustellen"], ["unterkunft.seg-haeuser", "haeuser"], ["unterkunft.seg-woche", "woche"]]) {
        if (await reiter(anker)) await page.screenshot({ path: path.join(AUS, `${MARKE}-${name}-${teil}.png`), fullPage: true });
      }

      const daZuw = await reiter("unterkunft.seg-zuweisungen");
      if (PRUEFEN) pruefe(`${name}:reiter-zuweisungen`, daZuw, "der Reiter « Zuweisungen » ist da");
      if (daZuw) {
        const wurzel = page.locator('[data-anker="unterkunft.zuweisungen"]').first();
        await wurzel.waitFor({ state: "visible", timeout: 30000 }).catch(() => null);
        await page.screenshot({ path: path.join(AUS, `${MARKE}-${name}-zuweisungen.png`), fullPage: true });
        if (PRUEFEN) {
          const kwText = async () => (await page.locator('[data-anker="unterkunft.zuweisungen.kw"]').first().innerText().catch(() => "")).replace(/\s+/g, " ").trim();
          const k0 = await kwText();
          pruefe(`${name}:kw-hausschrift`, /KW \d{1,2} · \d{2}\.\d{2}\.(\d{4})?–\d{2}\.\d{2}\.\d{4}/.test(k0), `« ${k0} »`);
          const zeilen = () => page.locator('[data-anker="unterkunft.zuweisungen"] [data-zuweisung]').count();
          const n0 = await zeilen();
          pruefe(`${name}:zuweisungen-da`, n0 > 0, `${n0} Zuweisungen in « ${k0} »`);
          // Marke : Zeichen + Rahmen, nicht nur Farbe.
          const marken = await page.locator('[data-anker="unterkunft.zuweisungen"] .uk-name-marke').count();
          pruefe(`${name}:marke-am-namen`, n0 > 0 && marken >= n0, `${marken} Marken auf ${n0} Zeilen`);
          const markeStil = await page.locator('[data-anker="unterkunft.zuweisungen"] .uk-name-marke').first()
            .evaluate((el) => { const s = getComputedStyle(el); return { rand: s.borderTopStyle, breite: parseFloat(s.borderTopWidth), text: el.textContent }; }).catch(() => null);
          pruefe(`${name}:marke-rahmen-und-zeichen`, !!markeStil && markeStil.rand !== "none" && markeStil.breite >= 1 && /🏠/.test(markeStil.text),
            JSON.stringify(markeStil));
          pruefe(`${name}:legende`, await page.locator('[data-anker="unterkunft.zuweisungen"] [data-anker="uk-marke-legende"]').count() > 0, "Legende da");
          // Auswahl oben : nach Baustelle / nach Unterkunft.
          const gruppenKoepfe = async () => (await page.locator('[data-anker="unterkunft.zuweisungen"] [data-gruppe-art]').evaluateAll((els) => els.map((e) => e.getAttribute("data-gruppe-art"))));
          const nachBau = page.locator('[data-anker="unterkunft.zuweisungen.ordnung-baustelle"]').first();
          const nachHaus = page.locator('[data-anker="unterkunft.zuweisungen.ordnung-unterkunft"]').first();
          pruefe(`${name}:auswahl-oben`, (await nachBau.count()) > 0 && (await nachHaus.count()) > 0, "Auswahl Baustelle/Unterkunft da");
          if (await nachHaus.count()) { await nachHaus.click(); await page.waitForTimeout(500); }
          const gH = await gruppenKoepfe();
          if (await nachBau.count()) { await nachBau.click(); await page.waitForTimeout(500); }
          const gB = await gruppenKoepfe();
          pruefe(`${name}:ordnung-wechselt`, gH.length > 0 && gB.length > 0 && gH.every((g) => g === "unterkunft") && gB.every((g) => g === "baustelle"),
            `nach Unterkunft ${gH.length} Gruppen · nach Baustelle ${gB.length} Gruppen`);
          // ◀ / ▶ wechselt die KW.
          const schalter = page.locator('[data-anker="unterkunft.zuweisungen"] [data-modnav="kw"]').first();
          if (!(await schalter.isVisible().catch(() => false))) {
            const zahn = page.locator('[data-anker="unterkunft.zuweisungen"] button.fsearch-fbtn').first();
            if (await zahn.count()) { await zahn.click(); await page.waitForTimeout(400); }
          }
          const vor = schalter.locator("button", { hasText: "▶" }).first();
          const zurueck = schalter.locator("button", { hasText: "◀" }).first();
          let k1 = "";
          if (await vor.count()) {
            await vor.click(); await page.waitForTimeout(500);
            const dialog = page.locator('[role="dialog"] button', { hasText: /Fertig|Schließen|Übernehmen/ }).first();
            if (await dialog.isVisible().catch(() => false)) { await dialog.click(); await page.waitForTimeout(300); }
            k1 = await kwText();
            if (await zurueck.isVisible().catch(() => false)) { await zurueck.click(); await page.waitForTimeout(500); }
          }
          pruefe(`${name}:kw-wechselt`, !!k1 && k1 !== k0, `« ${k0} » → ▶ « ${k1} »`);
          await page.keyboard.press("Escape").catch(() => null);
          await page.screenshot({ path: path.join(AUS, `${MARKE}-${name}-zuweisungen-ende.png`), fullPage: true });
          if (breite === 390) { const u = await querlauf(page); pruefe("390:kein-querlauf", u <= 2, `${u} px über die Breite`); }
        }
      }
      if (PRUEFEN) pruefe(`${name}:ohne-fehler`, kaputt.length === 0, kaputt.slice(0, 2).join(" | "));
      await ctx.close();
    }
  } finally { await browser.close(); }

  const rot = BEFUNDE.filter((b) => !b.ok);
  for (const b of BEFUNDE) console.error(`${b.ok ? "GRÜN" : "ROT "} ${b.name}${b.text ? " — " + b.text : ""}`);
  console.error("Fotos: " + AUS);
  return rot.length ? 1 : 0;
}

lauf().then((c) => { stop(); process.exit(c); },
  (e) => { console.error(String((e && e.stack) || e)); stop(); process.exit(2); });
