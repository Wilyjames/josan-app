import { chromium } from "playwright";
const b = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
for (const [w, h] of [[375, 667], [320, 568]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, permissions: ["microphone"], timezoneId: "Europe/Berlin" }); const p = await ctx.newPage();
  p.on("console", (m) => { if (m.text().startsWith("ZZ")) console.log("   ", m.text()); });
  await p.goto(process.argv[2] + "/ma/chat?dev=ma&mid=fabian-nack", { waitUntil: "domcontentloaded" }); await p.waitForSelector(".maapp [data-anker=ma-tabbar]", { timeout: 90000 }); await p.waitForTimeout(1500);
  const sp = p.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().evaluate((e) => e.click()); await p.waitForTimeout(800); }
  await p.locator("[data-anker=ma-tabbar] button").filter({ hasText: /^\s*Team/ }).first().click(); await p.waitForTimeout(1200);
  await p.locator("[data-anker^='ma-chat.fil.a_verwaltung']").first().click(); await p.waitForTimeout(1500);
  await p.waitForSelector(".nbell-ruf", { state: "detached", timeout: 20000 }).catch(() => {});
  await p.locator("[data-anker='ma-chat.anhaengen']").evaluate((e) => e.click()); await p.waitForTimeout(300); await p.locator("[data-anker='ma-chat.anhaengen.termin']").evaluate((e) => e.click()); await p.waitForTimeout(400);
  await p.locator("[data-anker='ma-chat.termin.titel']").fill("Sicherheitsunterweisung Gleisbau"); await p.locator("[data-anker='ma-chat.termin.senden']").evaluate((e) => e.click()); await p.waitForTimeout(1500);
  await p.evaluate(() => { for (const t of ["pointerdown", "mousedown", "mouseup", "click", "scroll"]) document.addEventListener(t, (e) => { const x = e.target; if (e.type === "scroll") { console.log("ZZ scroll y=" + Math.round(scrollY)); return; } console.log("ZZ " + e.type + " sur " + ((x.closest && x.closest("[data-anker]") || x).getAttribute?.("data-anker") || x.className) + " @" + Math.round(e.clientY)); }, true); });
  const z = p.locator("[data-anker='ma-chat.termin.zusagen']").last();
  await z.evaluate((e) => e.scrollIntoView({ block: "center" })); await p.waitForTimeout(400);
  const bb = await z.boundingBox(); console.log(w, "Zusagen à y=" + Math.round(bb.y + bb.height / 2), "texte avant:", await z.textContent());
  await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.waitForTimeout(1500);
  console.log(w, "après:", await p.locator("[data-anker='ma-chat.termin.zusagen']").last().textContent());
  const m = p.locator("[data-anker='ma-chat.sprache']"); await m.evaluate((e) => e.scrollIntoView({ block: "center" })); await p.waitForTimeout(400); const mb = await m.boundingBox();
  console.log(w, "🎤 à y=" + Math.round(mb.y + mb.height / 2)); await p.mouse.click(mb.x + mb.width / 2, mb.y + mb.height / 2); await p.waitForTimeout(1500);
  console.log(w, "prise:", await p.locator("[data-anker='ma-chat.sprache.aufnahme']").count());
  await ctx.close(); }
await b.close();
