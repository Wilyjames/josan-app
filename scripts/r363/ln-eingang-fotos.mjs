#!/usr/bin/env node
// ============================================================
//  r363.5 · K3-LN-NAVI — DIE EINGANGSTAFEL AM ECHTEN BILDSCHIRM.
//  (Inhaber-Auftrag #43 6534206218, Punkt 5 : Fotos vorher/nachher bei
//   1440 und 390 px, LOKAL, mit Demodaten, OHNE Anmeldung.)
//
//  Nur localhost und nur der Vite-Entwicklungsserver : `?dev=dispo` ist
//  hinter `import.meta.env.DEV` verriegelt (`lib/dev-harnisch.js`, Defekt
//  n°155), und genau das soll so bleiben. Keine Staging- und keine
//  Prod-Adresse wird hier geöffnet; eine andere Adresse bricht ab.
//
//  Weg: /ln/kw<KW>-<Jahr>?dev=dispo → Reiter « Postfach » → Reiter
//  « Eingang ». Die Demodaten kommen aus der App selbst (demoData.js).
//
//    node scripts/r363/ln-eingang-fotos.mjs --marke nachher [--eingang]
//        [--kw 44] [--jahr 2026] [--port 5181] [--aus <dir>]
//
//  --eingang : der Reiter « Eingang » MUSS da sein, wird geklickt, und die
//  Tafel muss ihre Quellen-Zähler und ihre Zustandslisten zeigen. Ohne das
//  Flag wird nur der Postfach-Bildschirm fotografiert (der Zustand VORHER).
//  Ausgang 0 = grün, 1 = rot, 2 = Bank kaputt.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { spawn } from "node:child_process";
import { chromium } from "playwright";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const MARKE = arg("marke", "foto");
const MIT_EINGANG = process.argv.includes("--eingang");
const KW = Number(arg("kw", 44));
const JAHR = Number(arg("jahr", 2026));
const PORT = Number(arg("port", 5181));
const AUS = path.resolve(arg("aus", path.join(process.env.BANK_TMP || "/tmp", "ln-eingang-fotos")));
const BASIS = `http://localhost:${PORT}`;
const ZIEL = `${BASIS}/ln/kw${KW}-${JAHR}?dev=dispo`;
const CHROME = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));

// LA GARDE : nur localhost. Eine Anmeldung an Staging oder Prod ist in
// diesem Auftrag verboten, und eine Bank, die sie versehentlich öffnen
// könnte, ist eine Bank, die sie eines Tages öffnet.
if (!/^http:\/\/localhost:\d+$/.test(BASIS)) { console.error("NUR localhost: " + BASIS); process.exit(2); }

fs.mkdirSync(AUS, { recursive: true });
const BEFUNDE = [];
const pruefe = (name, ok, text) => { BEFUNDE.push({ name, ok: !!ok, text: text || "" }); };

let server = null;
const stop = () => { if (server && !server.killed) { try { server.kill("SIGTERM"); } catch { /* schon beendet */ } } };
process.on("exit", stop);

async function warte(url, ms = 90000) {
  const bis = Date.now() + ms;
  while (Date.now() < bis) {
    try { const r = await fetch(url, { redirect: "manual" }); if (r.status < 500) return true; } catch { /* noch nicht da */ }
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

async function lauf() {
  console.error(`vite dev → ${BASIS}`);
  server = spawn("npx", ["vite", "--port", String(PORT), "--strictPort", "--host", "127.0.0.1"],
    { stdio: ["ignore", "ignore", "inherit"], env: { ...process.env, TZ: "Europe/Berlin" } });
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

      // Der Reiter « Postfach » des LN-Managements.
      const postfach = page.getByRole("tab", { name: "Postfach", exact: true })
        .or(page.getByRole("button", { name: "Postfach", exact: true })).first();
      await postfach.waitFor({ state: "visible", timeout: 60000 });
      await postfach.click();
      await page.locator('[data-anker="ln-postfach"]').first().waitFor({ state: "visible", timeout: 60000 });
      await page.waitForTimeout(600);

      if (MIT_EINGANG) {
        const reiter = page.locator('[data-testid="ln-postfach.sicht-eingang"]').first();
        pruefe(`${name}:reiter-eingang`, await reiter.count() > 0, "der Reiter « Eingang » ist da");
        await reiter.click();
        await page.locator('[data-testid="ln-eingang"]').first().waitFor({ state: "visible", timeout: 30000 });
        await page.waitForTimeout(400);
        pruefe(`${name}:quellen-zaehler`, await page.locator('[data-testid="ln-eingang-quellen"]').count() > 0,
          "die Zähler je Quelle stehen am Schirm");
        const zustaende = await page.locator('[data-testid="ln-eingang-zustand"]').count();
        pruefe(`${name}:zustandslisten`, zustaende >= 7, `${zustaende} Zustandslisten (erwartet 7)`);
        pruefe(`${name}:luecken`, await page.locator('[data-testid="ln-eingang-luecken"], [data-testid="ln-eingang-luecken-ungemessen"]').count() > 0,
          "der Lücken-Block sagt entweder seine Zahlen oder « nicht gemessen »");
        // Bei 390 px darf NICHTS waagerecht aus dem Bild laufen.
        if (breite === 390) {
          const ueber = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
          pruefe("390:kein-querlauf", ueber <= 2, `${ueber} px über die Breite`);
        }
      }

      const datei = path.join(AUS, `${MARKE}-${name}.png`);
      await page.screenshot({ path: datei, fullPage: true });
      console.error("Foto: " + datei);
      pruefe(`${name}:ohne-fehler`, kaputt.length === 0, kaputt.slice(0, 2).join(" | "));
      await ctx.close();
    }
  } finally { await browser.close(); }

  const rot = BEFUNDE.filter((b) => !b.ok);
  for (const b of BEFUNDE) console.error(`${b.ok ? "GRÜN" : "ROT "} ${b.name}${b.text ? " — " + b.text : ""}`);
  return rot.length ? 1 : 0;
}

lauf().then((c) => { stop(); process.exit(c); },
  (e) => { console.error(String((e && e.stack) || e)); stop(); process.exit(2); });
