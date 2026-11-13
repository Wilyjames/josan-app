#!/usr/bin/env node
// ============================================================
//  r363.6 · K1-UNTERKUNFT-NAVI — DIE UNTERKUNFT AM ECHTEN BILDSCHIRM.
//
//  Auftrag K1-UNTERKUNFT-NAVI, korrigiert 31.10. ~09:25Z : die Arbeitssicht
//  « Unterkunft-Bedarf » für den Unterkunft-Manager (alle Angaben je Person,
//  KW-Navigation, Werkzeuge zum schnellen Finden, Adress-Links).
//
//  Nur localhost und nur der Vite-Entwicklungsserver (`?dev=dispo`, hinter
//  `import.meta.env.DEV` verriegelt). Keine Staging- und keine Prod-Adresse.
//
//    node scripts/r363/unterkunft-navi-fotos.mjs --marke vorher|nachher
//        [--pruefen] [--port 5183] [--aus <dir>]
//
//  Ohne --pruefen : nur Fotos (Unterkunft › Bedarf/Woche/Baustellen/
//  Unterkünfte, und der Wochenplan), bei 1440 und 390 px.
//  Mit --pruefen : oben steht « Neue Anfragen von Mitarbeitern (N) » ; der
//  Reiter « Bedarf » MUSS da sein ; er nennt die KW in der Hausschrift
//  (« KW 44 · 26.10.–01.11.2026 »), ▶/◀ wechselt sie, je Baustelle eine
//  Adresszeile, Personen mit Status aus Zeichen UND Wort (nie nur Farbe),
//  Legende, Adressbuch, externe Geodienste Standard AUS, und bei 390 px
//  läuft nichts waagerecht aus dem Bild.
//  (Korrektur des Inhabers 31.10. ~09:25Z : KEIN Namensrahmen im Plan.)
//  Ausgang 0 = grün, 1 = rot, 2 = Bank kaputt.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { spawn } from "node:child_process";
import { chromium } from "../lib/playwright-garde.mjs";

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
  server = spawn("node", ["node_modules/vite/bin/vite.js", "--port", String(PORT), "--strictPort", "--host", "127.0.0.1"],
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

      // ---- Block « Neue Anfragen von Mitarbeitern (N) » oben im Modul ----
      if (PRUEFEN) {
        const block = page.locator('[data-anker="unterkunft.neue-anfragen"]').first();
        const da = await block.count() > 0;
        const txt = da ? (await block.innerText()).replace(/\s+/g, " ") : "";
        pruefe(`${name}:neue-anfragen`, da && /Neue Anfragen von Mitarbeitern \(\d+\)/.test(txt), `« ${txt.slice(0, 120)} »`);
        // DELTA (Koordinator, Foto 390) : der Knopf « Alle … öffnen » darf keine Karte überdecken —
        // er steht im Fluss UNTER der letzten Karte, und jede Karte zeigt ihre volle Höhe.
        if (da) {
          const lage = await block.evaluate((el) => {
            const knopf = el.querySelector('[data-anker="unterkunft.neue-anfragen.oeffnen"]');
            const karten = [...el.querySelectorAll(".ukb-anfrage-gruppe")];
            if (!knopf || !karten.length) return { ok: !knopf, text: "kein Knopf oder keine Karte" };
            const k = knopf.getBoundingClientRect();
            const unten = Math.max(...karten.map((c) => c.getBoundingClientRect().bottom));
            const abgeschnitten = karten.filter((c) => c.scrollHeight > c.clientHeight + 1 || (c.parentElement && c.parentElement.scrollHeight > c.parentElement.clientHeight + 1)).length;
            const ueber = karten.filter((c) => { const r = c.getBoundingClientRect(); return k.top < r.bottom - 1 && k.bottom > r.top + 1 && k.left < r.right && k.right > r.left; }).length;
            return { ok: k.top >= unten - 1 && ueber === 0 && abgeschnitten === 0, text: `Knopf oben ${Math.round(k.top)} · Karten unten ${Math.round(unten)} · überdeckt ${ueber} · abgeschnitten ${abgeschnitten}` };
          });
          pruefe(`${name}:anfragen-knopf-unter-karten`, lage.ok, lage.text);
          // DELTA K1-BAU-UKN2 : lange Namen brechen um, statt abgeschnitten zu werden (Telefon).
          if (breite === 390) {
            const ab = await block.locator(".ukb-anfrage .ukb-name").evaluateAll((els) => els.filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent));
            pruefe("390:anfragen-namen-ganz", ab.length === 0, ab.length ? `abgeschnitten: ${ab.slice(0, 3).join(", ")}` : "kein Name abgeschnitten");
          }
        }
      }
      const daBed = await reiter("unterkunft.seg-bedarf");
      if (PRUEFEN) pruefe(`${name}:reiter-bedarf`, daBed, "der Reiter « Bedarf » ist da");
      if (daBed) {
        const wurzel = page.locator('[data-anker="unterkunft.bedarf"]').first();
        await wurzel.waitFor({ state: "visible", timeout: 30000 }).catch(() => null);
        await page.screenshot({ path: path.join(AUS, `${MARKE}-${name}-bedarf.png`), fullPage: true });
        if (PRUEFEN) {
          const kwText = async () => (await page.locator('[data-anker="unterkunft.bedarf.kw"]').first().innerText().catch(() => "")).replace(/\s+/g, " ").trim();
          const k0 = await kwText();
          pruefe(`${name}:kw-hausschrift`, /^KW \d{1,2} · \d{2}\.\d{2}\.(\d{4})?–\d{2}\.\d{2}\.\d{4}$/.test(k0), `« ${k0} »`);
          const zeilen = await page.locator('[data-anker="unterkunft.bedarf"] [data-person]').count();
          pruefe(`${name}:personen-da`, zeilen > 0, `${zeilen} Personen in « ${k0} »`);
          const mitAdresse = await page.locator('[data-anker="unterkunft.bedarf"] .ukb-bau-adr').count();
          pruefe(`${name}:baustelle-mit-adresse`, mitAdresse > 0, `${mitAdresse} Baustellen-Köpfe mit Adresszeile`);
          const status = await page.locator('[data-anker="unterkunft.bedarf"] [data-person] .wchip[data-status]').first().innerText().catch(() => "");
          pruefe(`${name}:status-nicht-nur-farbe`, /^[⚠?✓–] \S/.test(status.trim()), `« ${status.trim()} »`);
          pruefe(`${name}:legende`, await page.locator('[data-anker="unterkunft.bedarf.legende"]').count() > 0, "Legende da");
          pruefe(`${name}:adressbuch`, await page.locator('[data-anker="unterkunft.bedarf.adressbuch"]').count() > 0, "Adressbuch da");
          pruefe(`${name}:schnittstellen-aus`, await page.locator('[data-anker="unterkunft.bedarf.geo-schalter"]').isChecked().catch(() => null) === false, "externe Geodienste Standard AUS");
          const gruppenArt = async () => page.locator('[data-anker="unterkunft.bedarf"] [data-gruppe-art]').evaluateAll((els) => els.map((e) => e.getAttribute("data-gruppe-art")));
          const gB = await gruppenArt();
          pruefe(`${name}:ordnung-baustelle`, gB.length > 0 && gB.every((g) => g === "baustelle"), `${gB.length} Gruppen je Baustelle`);
          // ▶ wechselt die KW (am Telefon hinter « Filter »).
          const schalter = page.locator('[data-anker="unterkunft.bedarf"] [data-modnav="kw"]').first();
          const vor = schalter.locator("button", { hasText: "▶" }).first();
          const zurueck = schalter.locator("button", { hasText: "◀" }).first();
          let k1 = "";
          if (await vor.count()) {
            await vor.scrollIntoViewIfNeeded().catch(() => null);
            await vor.click(); await page.waitForTimeout(600);
            k1 = await kwText();
            await page.screenshot({ path: path.join(AUS, `${MARKE}-${name}-bedarf-naechste-kw.png`), fullPage: true });
            await zurueck.click(); await page.waitForTimeout(600);
          }
          pruefe(`${name}:kw-wechselt`, !!k1 && k1 !== k0, `« ${k0} » → ▶ « ${k1} »`);
          const k2 = await kwText();
          pruefe(`${name}:kw-zurueck`, k2 === k0, `◀ « ${k2} »`);
          if (breite === 390) { const u = await querlauf(page); pruefe("390:kein-querlauf", u <= 2, `${u} px über die Breite`); }
          // DELTA K1-BAU-UKN2 (ROT K4-PRÜFER-48) : das Ziel des Hakens am Telefon ≥ 44 px,
          // und das Sammel-Zuweisen SAGT die Überbelegung als « warn » neben « n zugewiesen ✓ ».
          const ziele = await page.locator('[data-anker="unterkunft.bedarf"] .ukb-wahl').evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }));
          if (breite === 390) pruefe("390:haken-ziel-44", ziele.length > 0 && ziele.every(([w, h]) => w >= 44 && h >= 44), `${ziele.length} Haken, kleinstes ${ziele.length ? ziele.reduce((m, z) => (z[0] * z[1] < m[0] * m[1] ? z : m)).join("×") : "—"} px`);
          const wahl = await page.locator('[data-anker="unterkunft.bedarf"] .ukb-gruppe').evaluateAll((gs) => {
            for (let i = 0; i < gs.length; i++) {
              const n = gs[i].querySelectorAll(".ukb-wahl").length;
              const haeuser = [...gs[i].querySelectorAll(".ukb-haus[data-haus]")].map((h, j) => ({ j, frei: +h.querySelector("[data-frei]").getAttribute("data-frei") }));
              const h = haeuser.filter((x) => x.frei < n).sort((a, b) => b.frei - a.frei)[0];
              if (h) return { g: i, j: h.j, frei: h.frei, n: Math.min(n, h.frei + 1) };
            }
            return null;
          });
          if (wahl) {
            const g = page.locator('[data-anker="unterkunft.bedarf"] .ukb-gruppe').nth(wahl.g);
            for (let i = 0; i < wahl.n; i++) { const l = g.locator(".ukb-wahl").nth(i); await l.scrollIntoViewIfNeeded().catch(() => null); await l.click(); }
            const knopf = g.locator(".ukb-haus[data-haus]").nth(wahl.j).locator('[data-anker="unterkunft.bedarf.zuweisen"]');
            await knopf.scrollIntoViewIfNeeded().catch(() => null);
            await page.screenshot({ path: path.join(AUS, `${MARKE}-${name}-sammel-angekreuzt.png`), fullPage: false });
            await knopf.click(); await page.waitForTimeout(900);
            const toasts = await page.locator('[data-testid="toast"]').evaluateAll((els) => els.map((e) => [e.getAttribute("data-typ"), e.innerText.replace(/\s+/g, " ").trim()]));
            await page.screenshot({ path: path.join(AUS, `${MARKE}-${name}-sammel-warnung.png`), fullPage: false });
            const ok = toasts.find(([t, x]) => t === "ok" && /zugewiesen ✓/.test(x));
            const warn = toasts.find(([t, x]) => t === "warn" && /überbelegt/.test(x));
            pruefe(`${name}:sammel-warnung`, !!ok && !!warn, `${wahl.n} Köpfe, ${wahl.frei} frei → ${toasts.map(([t, x]) => `[${t}] ${x}`).join(" | ").slice(0, 260)}`);
          } else pruefe(`${name}:sammel-warnung`, false, "keine Gruppe mit mehr Haken als freien Betten in den Demodaten");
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
