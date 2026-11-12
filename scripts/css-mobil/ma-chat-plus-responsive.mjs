// ============================================================
//  07.11.2026 · B.ma2 · CONTRÔLE RESPONSIVE du chat MA (t-1 statut, t-2 sondages, t-3 vocaux).
//  App réelle sur le serveur de dev LOCAL (`npx vite --port 5201`, ?demo=ma) — jamais prod ni staging.
//  Le vrai balisage (ma-chat-plus-markup.mjs) est posé dans le fil ouvert : « kopf » en tête du chat,
//  « blasen » dans .bubbles. 14 tailles, de 320 px au bureau.
//  Rouges : quer (défilement horizontal), deborde (hors du fil), coupe (texte tronqué),
//  verdeckt (bouton pas premier sous le doigt), cible (bouton < 32 px de haut).
//  Usage : node scripts/css-mobil/ma-chat-plus-responsive.mjs <url> <markup.json> <sortie.json>
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { readFileSync, writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const BASIS = process.argv[2] || "http://localhost:5201"; const M = JSON.parse(readFileSync(process.argv[3], "utf8")); const AUS = process.argv[4] || "ma-chat-plus-responsive.json"; const BILDER = process.argv[5] || null;
const G = [[320,568],[568,320],[360,640],[375,667],[667,375],[390,844],[844,390],[414,896],[896,414],[768,1024],[1024,768],[1280,800],[1440,900],[1920,1080]];
const b = await chromium.launch(); const out = []; let rot = 0;
for (const [w, h] of G) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 900, hasTouch: w < 900 }); const p = await ctx.newPage();
  await p.goto(BASIS + "/?demo=ma&mid=dorian-hellmann", { waitUntil: "networkidle", timeout: 60000 }); await p.waitForTimeout(2500);
  await p.click('[data-anker="ma-tab-chat"]'); await p.waitForTimeout(1200);
  await p.click('[data-anker="ma-chat.fil.a_verwaltung_dorian-hellmann"]'); await p.waitForTimeout(1200);
  const R = await p.evaluate((M) => {
    const R = []; const fil = document.querySelector(".chatwrap"); const bb = fil && fil.querySelector(".bubbles");
    if (!fil || !bb) return [{ art: "kein-faden" }];
    // l'annonce passagère de la cloche (.nbell-ruf, démo) recouvre ce qui est dessous, quel que soit l'écran : on la ferme, comme le pouce.
    for (const x of document.querySelectorAll(".nbell-ruf")) x.remove();
    const k = document.createElement("div"); k.setAttribute("data-sonde", "kopf"); k.innerHTML = M.kopf; fil.insertBefore(k, fil.firstChild);
    const z = document.createElement("div"); z.setAttribute("data-sonde", "blasen"); z.style.display = "contents"; z.innerHTML = M.blasen; bb.appendChild(z);
    const W = innerWidth; if (document.documentElement.scrollWidth > W + 1) R.push({ art: "quer", was: document.documentElement.scrollWidth });
    const fr = fil.getBoundingClientRect();
    const teile = [k, ...z.children];
    for (const t of teile) for (const e of [t, ...t.querySelectorAll("*")]) {
      const r = e.getBoundingClientRect(); if (!r.width) continue;
      if (r.right > Math.min(fr.right, W) + 1 || r.left < Math.max(fr.left, 0) - 1) R.push({ art: "deborde", wo: String(e.className || e.tagName) });
    }
    for (const t of teile) { const tw = document.createTreeWalker(t, NodeFilter.SHOW_TEXT); for (let x = tw.nextNode(); x; x = tw.nextNode()) { if (!x.textContent.trim()) continue; const g = document.createRange(); g.selectNodeContents(x); const q = g.getBoundingClientRect(); const pr = x.parentElement.getBoundingClientRect(); if (q.right > pr.right + 1 && getComputedStyle(x.parentElement).overflowX !== "visible") R.push({ art: "coupe", was: x.textContent.slice(0, 30) }); } }
    for (const t of teile) for (const e of t.querySelectorAll("button, input, [role=slider]")) {
      if (e.type === "checkbox" || e.type === "radio") continue;
      e.scrollIntoView({ behavior: "instant", block: "center" }); const r = e.getBoundingClientRect(); if (!r.width) continue;
      const o = document.elementFromPoint(r.left + Math.min(12, r.width / 2), r.top + r.height / 2);
      if (!o || !(o === e || e.contains(o))) R.push({ art: "verdeckt", wo: String(e.className || e.tagName), was: o ? String(o.className) : "rien" });
      if (r.height < 32) R.push({ art: "cible", wo: String(e.className || e.tagName) + " " + (e.textContent || "").slice(0, 12), was: Math.round(r.height) });
    }
    return R; }, M);
  if (BILDER && (w === 320 || w === 1280)) { await p.evaluate(() => { const k = document.querySelector("[data-sonde=kopf]"); k && k.scrollIntoView({ block: "start" }); }); await p.screenshot({ path: `${BILDER}/ma-chat-plus-${w}x${h}.png`, fullPage: false });
    await p.evaluate(() => { const z = document.querySelector("[data-sonde=blasen]"); const e = z && z.children[1]; e && e.scrollIntoView({ block: "start" }); }); await p.screenshot({ path: `${BILDER}/ma-chat-plus-blasen-${w}x${h}.png`, fullPage: false });
    await p.evaluate(() => { const e = document.querySelector("[data-sonde=blasen] .spr-blase"); e && e.scrollIntoView({ block: "start" }); }); await p.screenshot({ path: `${BILDER}/ma-chat-plus-sprache-${w}x${h}.png`, fullPage: false });
    await p.evaluate(() => { const e = document.querySelector("[data-sonde=blasen] .ter-karte"); e && e.scrollIntoView({ block: "start" }); }); await p.screenshot({ path: `${BILDER}/ma-chat-plus-termin-${w}x${h}.png`, fullPage: false }); }
  out.push({ w, h, R }); rot += R.length; await ctx.close();
}
await b.close(); writeFileSync(AUS, JSON.stringify({ basis: BASIS, rot, out }, null, 1));
console.log(`ma-chat-plus responsive : ${G.length} tailles, ${rot} rouge(s)`); for (const e of out) if (e.R.length) console.log(e.w + "x" + e.h, JSON.stringify(e.R).slice(0, 600));
process.exit(rot ? 1 : 0);
