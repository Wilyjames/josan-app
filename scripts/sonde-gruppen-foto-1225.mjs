// 25.12.2026 · Sonde : une photo part dans un groupe et se voit (app entière en démo, 412 et 1280 px). Réseau réel coupé par playwright-garde.
//   node scripts/sonde-gruppen-foto-1225.mjs <dossier des images>
import { chromium } from "./lib/playwright-garde.mjs";
import { createServer } from "vite";
import path from "node:path";
import { deflateSync, crc32 } from "node:zlib";
const ziel = process.argv[2] || ".";
const W = 640, H = 420, roh = Buffer.alloc((W * 3 + 1) * H);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = y * (W * 3 + 1) + 1 + x * 3, g = y > 260; roh[o] = g ? 120 : 90 + x / 8; roh[o + 1] = g ? 95 : 150; roh[o + 2] = g ? 60 : 210; }
const st = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const b = Buffer.concat([Buffer.from(t), d]), c = Buffer.alloc(4); c.writeUInt32BE(crc32(b)); return Buffer.concat([l, b, c]); };
const ih = Buffer.alloc(13); ih.writeUInt32BE(W, 0); ih.writeUInt32BE(H, 4); ih[8] = 8; ih[9] = 2;
const PNG = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), st("IHDR", ih), st("IDAT", deflateSync(roh)), st("IEND", Buffer.alloc(0))]);
const server = await createServer({ ...(process.env.CACHE ? { cacheDir: process.env.CACHE } : {}), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } }); await server.listen();
const b = await chromium.launch(); let schlecht = 0;
const sag = (ok, t) => { if (!ok) schlecht++; console.log(ok ? "OK  " : "ROT ", t); };
{ const p = await b.newPage(); await p.goto("http://127.0.0.1:" + server.httpServer.address().port + "/?dev=dispo&welt=komm").catch(() => {}); await p.waitForTimeout(45000); await p.close(); }   // vite prépare ses dépendances une fois
for (const breite of [412, 1280]) {
  const ctx = await b.newContext({ viewport: { width: breite, height: 880 }, deviceScaleFactor: 2, ...(breite < 820 ? { hasTouch: true, isMobile: true } : {}) }), p = await ctx.newPage();
  await p.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:" ? r.continue() : r.abort(); });
  p.on("pageerror", (e) => sag(false, "pageerror " + e.message));
  await p.goto("http://127.0.0.1:" + server.httpServer.address().port + "/?dev=dispo&welt=komm");
  await p.getByText("Administrator", { exact: true }).first().click({ timeout: 120000 }); await p.waitForTimeout(3000);
  await p.evaluate(() => document.querySelector('[data-anker="menue-eintrag-showroom"]').click());
  await p.waitForSelector("#komm-maquette #left .row", { state: "attached", timeout: 120000 }); await p.waitForTimeout(1200);
  for (const [g, text] of [["Alle Mitarbeiter", ""], ["Ganzes Team", ""], ["Einsatzleitung", "Foto von heute"]]) {
    await p.evaluate((n) => { if (!document.querySelector("#komm-maquette #left .row")) document.querySelector("#chead .back")?.click(); [...document.querySelectorAll("#komm-maquette #left .row")].find((x) => x.textContent.trim().startsWith(n))?.click(); }, g);
    await p.waitForSelector("#komm-maquette #text"); await p.waitForTimeout(700);
    await p.locator('#komm-maquette [data-anker="team.anhang"]').first().click(); await p.waitForTimeout(400);
    const m = await p.evaluate(() => [...document.querySelectorAll("button")].map((x) => x.textContent.trim()).filter((t) => ["Dokument", "Kamera", "Galerie"].includes(t)));
    sag(new Set(m).size === 3, `${breite} ${g} Menü ${[...new Set(m)]}`);
    if (g === "Alle Mitarbeiter") await p.screenshot({ path: path.join(ziel, `menue-${breite}.png`) });
    await p.keyboard.press("Escape");
    const vor = await p.locator('#msgs [data-anker="team.gruppe.anhang"]').count();
    await p.setInputFiles('[data-anker="team.galerie.datei"]', { name: "baustelle.png", mimeType: "image/png", buffer: PNG });
    if (text) await p.fill("#text", text);
    await p.waitForTimeout(300); await p.locator("#text").focus(); await p.locator("#text").press("Enter");
    const da = await p.waitForFunction((n) => document.querySelectorAll('#msgs [data-anker="team.gruppe.anhang"] img').length === n, vor + 1, { timeout: 15000 }).then(() => true, () => false);
    await p.waitForTimeout(500); await p.screenshot({ path: path.join(ziel, `${g.replace(/ /g, "-")}-${breite}.png`) });
    sag(da, `${breite} ${g} Foto im Faden`);
    if (da) { const t = await p.evaluate(() => [...document.querySelectorAll('#msgs [data-anker="team.gruppe.anhang"]')].pop().closest(".m")?.textContent || ""); sag(text ? t.includes(text) : !/baustelle|Foto/.test(t), `${breite} ${g} Text der Blase`); }
  }
  if (await p.locator('#msgs [data-anker="team.gruppe.anhang"]').count()) { await p.locator('#msgs [data-anker="team.gruppe.anhang"]').last().click(); await p.waitForTimeout(800); await p.screenshot({ path: path.join(ziel, `offen-${breite}.png`) }); }
  await ctx.close();
}
await b.close(); await server.close(); console.log(schlecht ? `ROT ${schlecht}` : "GRÜN"); process.exit(schlecht ? 1 : 0);
