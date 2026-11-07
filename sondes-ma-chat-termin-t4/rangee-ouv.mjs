// Sonde C.rel-dt — 0s4x : à l'OUVERTURE du fil, SANS défiler, la rangée d'envoi (🎤 📎 ➤) est-elle visible ou recouverte ?
import { chromium } from "playwright";
const AUS = process.argv[2];
const T = [["tête t-4 180468e62f", 5360], ["prod 680bd30511", 5361], ["prod d853e899c1", 5362], ["t-4 avant 22595bea7", 5363], ["prod 1f0c2520a", 5364]];
const b = await chromium.launch();
for (const [nom, port] of T) for (const [w, h] of [[1024, 768], [1280, 800], [1440, 900], [375, 667]]) {
  const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
  await p.goto(`http://127.0.0.1:${port}/ma/chat?dev=ma&mid=fabian-nack`, { waitUntil: "domcontentloaded" }); await p.waitForSelector(".maapp [data-anker=ma-tabbar]", { timeout: 120000 }); await p.waitForTimeout(1500);
  const sp = p.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().evaluate((e) => e.click()); await p.waitForTimeout(800); }
  await p.locator("[data-anker=ma-tabbar] button").filter({ hasText: /^\s*Team/ }).first().click(); await p.waitForTimeout(1200);
  await p.locator("[data-anker^='ma-chat.fil.a_verwaltung']").first().click();
  await p.waitForTimeout(2500); await p.waitForSelector(".nbell-ruf", { state: "detached", timeout: 20000 }).catch(() => {});
  const r = await p.evaluate(() => { const row = document.querySelector(".chat-send-row"); const tb = document.querySelector("[data-anker=ma-tabbar]").getBoundingClientRect(); const ta = document.querySelector("textarea.chat-ta");
    const el = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); const cx = b.left + b.width / 2, cy = b.top + b.height / 2; const h = cy >= 0 && cy <= innerHeight ? document.elementFromPoint(cx, cy) : null;
      return { y: [Math.round(b.top), Math.round(b.bottom)], etat: cy > innerHeight ? "SOUS LE BORD (hors écran)" : !h ? "hors" : (h === e || e.contains(h)) ? "visible" : "RECOUVERT par " + ((h.closest("[data-anker]") || h).getAttribute("data-anker") || String(h.className).split(" ")[0]) }; };
    const se = document.scrollingElement; return { scrollY: Math.round(scrollY), max: se.scrollHeight - innerHeight, tabbar: [Math.round(tb.top), Math.round(tb.bottom), getComputedStyle(document.querySelector("[data-anker=ma-tabbar]")).position], mikro: el("[data-anker='ma-chat.sprache']"), anh: el("[data-anker='ma-chat.anhaengen']"), senden: el(".chat-send-row .sendbtn"), textarea: el("textarea.chat-ta") }; });
  console.log(nom.padEnd(22), (w + "x" + h).padEnd(9), JSON.stringify(r));
  if (w === 1280) await p.screenshot({ path: `${AUS}/${nom.split(" ")[0]}-${nom.split(" ").pop()}-1280-ouverture.png` });
  await p.context().close(); }
await b.close();
