// Sonde C.rel-dt — MJ-T2 fix : rangée d'envoi à l'ouverture (sans centrer), ouverture depuis liste défilée, saut à l'arrivée d'un message.
import { chromium } from "playwright";
const PORT = +process.argv[2], AUS = process.argv[3], MODE = process.argv[4] || "all";
const G = [[320, 568], [568, 320], [360, 640], [375, 667], [667, 375], [390, 844], [844, 390], [414, 896], [896, 414], [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]];
const b = await chromium.launch(); let rouges = 0;
const mes = (p) => p.evaluate(() => { const tb = document.querySelector("[data-anker=ma-tabbar]"); const tr = tb.getBoundingClientRect(); const fixe = ["fixed","sticky"].includes(getComputedStyle(tb).position);
  const unten = fixe ? Math.min(innerHeight, tr.top) : innerHeight; const kopf = document.querySelector(".mahead"); const oben = kopf && getComputedStyle(kopf).position === "sticky" && kopf.getBoundingClientRect().top <= 1 ? kopf.getBoundingClientRect().bottom : 0;
  const el = (s) => { const e = document.querySelector(s); if (!e) return "ABSENT"; const r = e.getBoundingClientRect(); if (r.top < oben - 1 || r.bottom > unten + 1) return `HORS ${Math.round(r.top)}-${Math.round(r.bottom)} (zone ${Math.round(oben)}-${Math.round(unten)})`;
    const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return h && (h === e || e.contains(h)) ? "ok" : "RECOUVERT " + (h ? String(h.className).split(" ")[0] : "null"); };
  const hs = document.scrollingElement.scrollWidth > innerWidth + 1;
  return { scrollY: Math.round(scrollY), hscroll: hs, mikro: el("[data-anker='ma-chat.sprache']"), anh: el("[data-anker='ma-chat.anhaengen']"), senden: el(".chat-send-row .sendbtn"), ta: el("textarea.chat-ta"), taTop: Math.round(document.querySelector("textarea.chat-ta")?.getBoundingClientRect().top ?? -1) }; });
const ko = (r) => r.hscroll || ["mikro", "anh", "senden", "ta"].some((k) => r[k] !== "ok");
async function oeffnen(w, h, theme, vorScroll) {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, colorScheme: theme })).newPage();
  await p.goto(`http://127.0.0.1:${PORT}/ma/chat?dev=ma&mid=fabian-nack`, { waitUntil: "domcontentloaded" }); await p.waitForSelector(".maapp [data-anker=ma-tabbar]", { timeout: 120000 }); await p.waitForTimeout(1200);
  const sp = p.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().evaluate((e) => e.click()); await p.waitForTimeout(600); }
  await p.locator("[data-anker=ma-tabbar] button").filter({ hasText: /^\s*Team/ }).first().click(); await p.waitForTimeout(1000);
  await p.waitForSelector(".nbell-ruf", { state: "detached", timeout: 20000 }).catch(() => {});
  if (vorScroll) { await p.evaluate(() => window.scrollTo({ top: document.scrollingElement.scrollHeight, behavior: "instant" })); await p.waitForTimeout(500); }
  const fil = p.locator("[data-anker^='ma-chat.fil.']").last(); const nom = await fil.getAttribute("data-anker");
  await fil.evaluate((e) => e.click()); await p.waitForTimeout(1800); await p.waitForSelector(".nbell-ruf", { state: "detached", timeout: 20000 }).catch(() => {});
  return { p, nom };
}
if (MODE === "all" || MODE === "ouv") for (const theme of ["light", "dark"]) for (const [w, h] of G) {
  const { p } = await oeffnen(w, h, theme, false); const r = await mes(p); if (ko(r)) rouges++;
  console.log("OUV", theme, `${w}x${h}`, ko(r) ? "ROUGE" : "vert", JSON.stringify(r));
  if (theme === "light" && [1024, 1280, 1440].includes(w)) await p.screenshot({ path: `${AUS}/ouv-${PORT}-${w}.png` });
  await p.context().close(); }
if (MODE === "all" || MODE === "liste") for (const [w, h] of [[1024, 768], [1280, 800], [1440, 900], [390, 844], [320, 568]]) {
  const { p, nom } = await oeffnen(w, h, "light", true); const r = await mes(p); if (ko(r)) rouges++;
  console.log("LISTE", `${w}x${h}`, nom, ko(r) ? "ROUGE" : "vert", JSON.stringify(r));
  if ([1024, 1280, 1440].includes(w)) await p.screenshot({ path: `${AUS}/liste-${PORT}-${w}.png` });
  // arrivée de messages : envoyer 3 messages, mesurer le déplacement de la saisie et de la page
  const vor = await mes(p); const sauts = [];
  for (let i = 0; i < 3; i++) { await p.fill("textarea.chat-ta", "Probe " + i); await p.locator(".chat-send-row .sendbtn").evaluate((e) => e.click()); await p.waitForTimeout(900);
    const n = await mes(p); sauts.push({ dScroll: n.scrollY - vor.scrollY, dTa: n.taTop - vor.taTop, rangee: ko(n) ? "ROUGE" : "ok" }); if (ko(n)) rouges++; }
  // lecteur qui remonte la page puis message entrant : la page saute-t-elle ?
  await p.evaluate(() => window.scrollBy({ top: -120, behavior: "instant" })); await p.waitForTimeout(300); const avant = await mes(p);
  await p.fill("textarea.chat-ta", "Probe X").catch(() => {}); await p.locator(".chat-send-row .sendbtn").evaluate((e) => e.click()).catch(() => {}); await p.waitForTimeout(900); const apres = await mes(p);
  console.log("MSG", `${w}x${h}`, JSON.stringify(sauts), "remonté-120:", avant.scrollY, "->", apres.scrollY, ko(apres) ? "rangée ROUGE" : "rangée ok");
  await p.context().close(); }
console.log("ROUGES", rouges); await b.close();
