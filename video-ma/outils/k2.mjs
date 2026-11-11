// Kapitel 02 · Schicht — bestätigen (Plan), Status am Schichttag, Ist-Zeit, Leistungsnachweis hochladen.
import { start, S } from "./cap.mjs"; import fs from "node:fs";
const PDF = S + "assets/k2-Leistungsnachweis.pdf";   // Demo-LN (nur « MA-n »), einmal per Playwright erzeugt
if (!fs.existsSync(PDF)) { const { createRequire } = await import("node:module"); const { chromium } = createRequire("/home/user/josan-app/")("playwright"); const b = await chromium.launch(); const pg = await b.newPage();
  await pg.setContent(`<body style="font:14px sans-serif;padding:40px"><h2>Leistungsnachweis</h2><p>Baustelle: BS-014 · Nordring · A-2291</p><p>Datum: 06.11.2026 · 07:00 – 15:30</p><table border=1 cellpadding=8 style="border-collapse:collapse"><tr><th>Funktion</th><th>Name</th><th>von</th><th>bis</th></tr><tr><td>150 SA</td><td>MA-13</td><td>07:00</td><td>15:30</td></tr><tr><td>100 SI</td><td>MA-14</td><td>07:00</td><td>15:30</td></tr></table><p style="margin-top:60px">Unterschrift Auftraggeber: ______________</p></body>`);
  await pg.pdf({ path: PDF, format: "A4" }); await b.close(); }
const c = await start("k2", { path: "/ma/plan", time: "2026-11-09T06:20:00+01:00" }); const p = c.p;
p.on("filechooser", (fc) => fc.setFiles(PDF).catch(() => {}));
// Uhr bleibt fest: ein Zeitsprung mitten in der Aufnahme lässt die Demo-Welt neu laden (« Lädt … »).
const sy = () => p.evaluate(() => window.scrollY);
const BL = ".mx-sheet.on .mx-sh-b";   // das Schicht-Blatt (eigener Scroll)
const karte = (t) => p.locator('[data-anker="ma-plan-karte"]', { hasText: t });
await c.go();
// 1 · bestätigen
c.say("Schichten offen? *Ganze Woche bestätigen* geht auch."); await c.wait(500);
await c.ring(p.getByRole("button", { name: /Ganze Woche bestätigen/ }), 1700); await c.wait(2100);
const ok = p.locator("button.mx-sa.ok").first(); await c.scroll((await ok.boundingBox()).y - 470, 1200);
c.say("Oder einzeln: Tippe auf *Bestätigen*."); await c.ring(ok, 1200); await c.wait(1100);
await c.tap(ok, { nach: 1600 });
c.say("Geht nicht? *Ablehnen* oder „Noch unsicher“.");
const no = p.locator("button.mx-sa.no").first(); const nb = await no.boundingBox();
if (nb.y > 640) await c.scroll(nb.y - 560, 800);
await c.ring(no.locator(".."), 1900, 0); c.ruhe(); await c.wait(2300);
// 2 · Status am Schichttag (Blatt der heutigen Schicht)
c.say("Am Schichttag: Tippe auf deine *Schicht*."); await c.scroll(-(await sy()), 1000); await c.tap(karte("heute").first(), { nach: 1200 });
const unt = p.locator('.mx-sheet.on [data-anker="ma-anwesenheit-unterwegs"]');
await c.scroll((await unt.boundingBox()).y - 330, 1400, BL);
c.say("Melde dich: *unterwegs*, *vor Ort*, *Feierabend*."); await c.ring(unt.locator(".."), 1300, 3); await c.wait(900);
await c.tap(unt, { nach: 900 });
await c.tap(p.locator('.mx-sheet.on [data-anker="ma-anwesenheit-vorort"]'), { nach: 1500 });
await c.tap(p.locator('.mx-sheet.on [data-anker="ma-anwesenheit-feierabend"]'), { nach: 1500 });
// 3 · Ist-Zeit
c.say("Dann die *Ist-Zeit*: Tippe auf „Zeiten erfassen“.");
const ze = p.locator(".mx-sheet.on").getByRole("button", { name: "Zeiten erfassen" }); await c.ring(ze, 1200); await c.wait(700);
await c.tap(ze, { nach: 1000 });
const bis = p.locator('.mx-sheet.on [data-anker="mitarbeiter-ist-zeit"] input').nth(1);
await c.tap(bis, { nach: 250, klick: false }); await bis.fill("16:10"); await bis.evaluate((e) => e.blur()); await c.wait(800);
c.say("Echte Zeiten eintragen – und *speichern*.");
const sp = p.locator('.mx-sheet.on [data-anker="mitarbeiter-ist-zeit"]').getByRole("button", { name: "speichern" }); await c.ring(sp, 1200); await c.wait(800);
await c.tap(sp, { nach: 1800 }); c.ruhe(); await c.wait(400);
await c.tap(p.locator(".mx-sheet.on .mx-x").first(), { nach: 700 });
// 4 · Leistungsnachweis (letzte Woche, abgelehnt → neu hochladen)
c.say("*Leistungsnachweis* fehlt? Geh zur Woche zurück.");
if (await sy() > 5) await c.scroll(-(await sy()), 500); await c.tap(p.getByLabel("Vorherige Woche"), { nach: 1100 });
const ln = p.locator('[data-anker="mitarbeiter-ln"]').first(); await c.scroll((await ln.boundingBox()).y - 520, 1000);
c.say("Tippe an der Schicht auf *hochladen*."); await c.ring(ln, 1200); await c.wait(700); await c.tap(ln, { nach: 1300 });
c.say("*Datei wählen & hochladen* – fertig."); const dw = p.getByRole("button", { name: /Datei wählen & hochladen/ }); await c.ring(dw, 1200); await c.wait(800);
await c.tap(dw, { nach: 1500 }); c.ruhe(); await c.wait(1700);
await c.end();
