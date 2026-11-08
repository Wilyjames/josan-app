// Vrais taps KOMM : envoyer un message (texte + tap sur ➤ après défilement naturel), puis flèche retour.
import { chromium } from "playwright";
const PORT = +process.argv[2]; const G = (process.env.G).split(",").map((s) => s.split("x").map(Number));
const b = await chromium.launch();
for (const [w, h] of G) {
  const pa = await (await b.newContext({ viewport: { width: w, height: h }, timezoneId: "Europe/Berlin", locale: "de-DE" })).newPage();
  await pa.clock.setFixedTime(new Date("2026-11-12T10:00:00+01:00"));
  await pa.goto(`http://127.0.0.1:${PORT}/?dev=dispo&welt=komm`, { waitUntil: "domcontentloaded" }); await pa.waitForSelector(".pw-tile, .side-grp-items", { timeout: 120000 }); if (await pa.$(".pw-tile")) await pa.$eval(".pw-tile", (e) => e.click());
  await pa.waitForSelector('[data-view="showroom"]', { state: "attached" }); await pa.$eval('[data-view="showroom"]', (e) => e.click()); await pa.waitForTimeout(600);
  for (const a of ["zentrale.kommunikation.showroom", "zentrale.kommunikation.team.showroom"]) { const t = await pa.$(`[data-anker="${a}"]`); if (t) { await t.evaluate((e) => e.click()); await pa.waitForTimeout(500); } }
  await pa.waitForSelector("#komm-maquette.teamapp", { state: "attached" }); await pa.waitForTimeout(1000);
  await pa.$eval('[data-anker="team.zeile.team"]', (e) => e.click()); await pa.waitForTimeout(1200);
  const n0 = await pa.$$eval("#komm-maquette #msgs [data-m]", (l) => l.length);
  const ta = pa.locator("#komm-maquette form.comp textarea, #komm-maquette form.comp input[type=text]").first();
  await ta.fill("Tapprobe " + w); await pa.waitForTimeout(300);
  const go = pa.locator("#komm-maquette form.comp button.ib.go").first();
  await go.scrollIntoViewIfNeeded(); await pa.waitForTimeout(400);
  const bb = await go.boundingBox(); const x = bb.x + bb.width / 2, y = bb.y + bb.height / 2;
  const sous = await pa.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? (e.closest("[data-anker]")?.getAttribute("data-anker") || String(e.className).split(" ")[0] || e.tagName) : "null"; }, [x, y]);
  await pa.mouse.click(x, y); await pa.waitForTimeout(1000);
  const n1 = await pa.$$eval("#komm-maquette #msgs [data-m]", (l) => l.length); const reste = await ta.inputValue().catch(() => "?");
  const josan = await pa.evaluate(() => !!document.querySelector(".jd-panel, [role=dialog]"));
  // flèche retour
  let ret = "—"; const back = pa.locator("#komm-maquette .chead .back");
  if (await back.isVisible().catch(() => false)) { await back.scrollIntoViewIfNeeded(); await pa.waitForTimeout(300); const k = await back.boundingBox(); const s2 = await pa.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? (e.closest(".back") ? "ok" : (e.closest("[data-anker]")?.getAttribute("data-anker") || String(e.className).split(" ")[0])) : "null"; }, [k.x + k.width / 2, k.y + k.height / 2]); await pa.mouse.click(k.x + k.width / 2, k.y + k.height / 2); await pa.waitForTimeout(800); ret = s2 + " → " + (await pa.$eval("#komm-maquette .app", (e) => e.getAttribute("data-view"))); }
  console.log(`${w}x${h}`, "sous ➤:", sous, "| envoyé:", n1 > n0 && reste === "" ? "OUI" : `NON (${n0}->${n1}, champ="${reste}")`, josan ? "| Josan ouvert" : "", "| retour:", ret);
  await pa.context().close(); }
await b.close();
