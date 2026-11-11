// Kapitel 07 · Dokumente & Sicherheit — Aushang bestätigen, PSA bestätigen, Dokument lesen und in der App unterschreiben.
import { start } from "./cap.mjs";
const c = await start("k7", { path: "/ma/heute" }); const p = c.p;
const tab = (t) => p.locator(`[data-anker="ma-tab-${t}"]`);
const sy = () => p.evaluate(() => window.scrollY);
const zu = async (loc, ziel = 400, ms = 1100) => { const r = await loc.boundingBox(); const dy = Math.round(r.y - ziel); if (Math.abs(dy) > 30) await c.scroll(dy, ms); };   // défile la page jusqu'à poser l'élément à y≈ziel
await c.go();
// 1 · Aushang
c.say("Auf Heute wartet ein *Aushang*: tippe auf Lesen."); await c.wait(400);
const aus = p.locator('[data-anker="sakra-mappe-aushang"]').first(); await c.ring(aus, 1400, -2); await c.wait(1000);
await c.tap(aus, { nach: 1000 });
const brett = p.locator("button.mx-trow", { hasText: "Schwarzes Brett" }).first(); await zu(brett, 470, 800);
await c.tap(brett, { nach: 900 });
c.say("Lies ihn — dann *Gelesen & verstanden*."); c.ruhe(); await c.wait(1200);
const gv = p.getByRole("button", { name: "Gelesen & verstanden" }).first(); await c.ring(gv, 1100); await c.wait(200); await c.tap(gv, { nach: 1100 });
// 2 · PSA
await c.tap(tab("heute"), { nach: 700 });
c.say("Unter Noch offen: *PSA & Kleidung bestätigen*.");
const psa = p.locator("button.mx-task", { hasText: "PSA & Kleidung" }); await zu(psa, 430, 1000); await c.ring(psa, 1200, -2); await c.wait(400);
await c.tap(psa, { nach: 1000 });
const SH = ".mx-sheet.mx-q-blatt.on .mx-sd-in"; const sum = p.locator(".mx-sheet.mx-q-blatt.on summary", { hasText: "PSA & Sicherheit" });
const rs = await sum.evaluate((e) => e.getBoundingClientRect().top); await c.scroll(Math.round(rs - 250), 1400, SH);
await c.tap(sum, { nach: 600 });
c.say("Alles dabei? *PSA vollständig* bestätigen."); const pk = p.locator('.mx-sheet.mx-q-blatt.on [data-anker="mitarbeiter-psa"]');
const rk = await pk.evaluate((e) => e.getBoundingClientRect().top); if (rk > 640) await c.scroll(Math.round(rk - 600), 650, SH);
await c.ring(pk, 1200); await c.wait(500); await c.tap(pk, { nach: 1000 });
await c.tap(p.locator(".mx-sheet.mx-q-blatt.on .mx-x").first(), { nach: 500 });
// 3 · Dokument
await c.tap(tab("heute"), { nach: 700 });
c.say("Jetzt die *Dokumente zur Unterschrift*.");
const dok = p.locator("button.mx-task", { hasText: /zur Unterschrift/ }).first(); await zu(dok, 380, 900); await c.ring(dok, 1200, -2); await c.wait(400);
await c.tap(dok, { nach: 1100 });
const oeff = p.locator('[data-anker="sakra-mappe-zu-oeffnen"]', { hasText: "Öffnen und unterschreiben" }).last(); await c.tap(oeff, { nach: 1100 });
c.say("Erst lesen: *PDF ansehen*."); const an = p.locator('[data-anker="dokument.pdf-ansehen"]'); await c.ring(an, 1100); await c.wait(400);
await c.tap(an, { nach: 1200 });
const s1 = p.locator('img[alt="Seite 1"]'); const y1 = (await s1.boundingBox()).y; await c.scroll(Math.round(y1 - 110), 1100); c.ruhe(); await c.wait(1000);
await c.scroll(-(await sy()), 650);
c.say("Dann *In der App unterschreiben* — mit dem Finger."); const un = p.locator('[data-anker="dokument.pdf-ansicht.unterschreiben"]'); await c.ring(un, 1100); await c.wait(300);
await c.tap(un, { nach: 1200 });
const q = await p.locator("canvas").first().boundingBox();
const pts = [[.14, .62], [.2, .3], [.27, .72], [.33, .42], [.42, .58], [.52, .38], [.62, .6], [.86, .5]].map(([a, b]) => [q.x + q.width * a, q.y + q.height * b]);
await c.move(pts[0][0], pts[0][1]); await c.wait(250); await p.mouse.down();
for (const [x, y] of pts.slice(1)) await c.move(x, y, 200);
await p.mouse.up(); await c.wait(500);
c.say("*Unterschrift speichern* — fertig."); const sp = p.locator('[data-anker="dokument.unterschrift-speichern"]'); await c.ring(sp, 1100); await c.wait(400);
await c.tap(sp, { nach: 1300 }); c.ruhe(); await c.wait(1300);
await c.end();
