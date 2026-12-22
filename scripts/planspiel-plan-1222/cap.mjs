// PLANSPIEL 1222 · captures de la VILLE (Chromium local, toute requête hors 127.0.0.1 coupée, DONNÉES INVENTÉES).
// Usage : node scripts/planspiel-plan-1222/cap.mjs [--aus=<dossier>] [--nur=<motif>] [--tz=Europe/Berlin]
// Vérifie : aucune étiquette de la carte sur une autre, aucune hors du cadre, aucune sous un panneau, aucun débordement de page, aucune erreur. Sortie 1 si rouge.
import { createServer } from "vite"; import { chromium } from "playwright"; import fs from "node:fs"; import path from "node:path";
const DEPOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const ARG = Object.fromEntries(process.argv.slice(2).map((a) => { const m = /^--([a-z-]+)(?:=(.*))?$/.exec(a); return m ? [m[1], m[2] ?? true] : [a, true]; }));
const AUS = path.resolve(DEPOT, ARG.aus || "docs/plan-1217/compte2/captures-plan-1222"), TZ = ARG.tz || "Europe/Berlin", KEY = "planspiel:plan_konzept_1222";
const { paieAttrappe } = await import(path.join(DEPOT, "scripts/paie-attrappe/vite-plugin.mjs"));
const server = await createServer({ root: DEPOT, plugins: [paieAttrappe()], configFile: path.join(DEPOT, "vite.config.js"), server: { port: 0, host: "127.0.0.1" }, logLevel: "error", clearScreen: false });
await server.listen(); const basis = `http://127.0.0.1:${server.httpServer.address().port}`;
const browser = await chromium.launch(); fs.mkdirSync(AUS, { recursive: true });
const oeffne = (id) => async (p) => { await p.evaluate((x) => window.PL_SEITE.oeffne(x), id); await p.waitForTimeout(1600); };
const FAELLE = [["vorher", "&an=", null], ["stadt", `&an=${KEY}`, null], ["empfang", `&an=${KEY}`, null], ["leer", `&an=${KEY}&stand=leer`, null], ["bahnhof", `&an=${KEY}`, oeffne("g3")], ["bedingung", `&an=${KEY}`, oeffne("bed.material")], ["zwilling", `&an=${KEY}`, oeffne("zw.tuerme")]];
const pruefen = () => {
  const k = document.querySelector("#pl-buehne"), K = k.getBoundingClientRect(), fehler = [], sicht = (n) => { const r = n.getBoundingClientRect(), c = getComputedStyle(n); return r.width > 1 && r.height > 1 && c.visibility !== "hidden" && c.display !== "none" && +c.opacity > 0.05 ? r : null; };
  const L = [...k.querySelectorAll(".pl-svg .chip, .pl-svg .bau-name")].map((n) => [n, sicht(n)]).filter((x) => x[1] && x[1].right > K.left && x[1].left < K.right && x[1].bottom > K.top && x[1].top < K.bottom), t = (n) => n.textContent.trim().slice(0, 26);
  const deckt = (r, s) => Math.min(r.right, s.right) - Math.max(r.left, s.left) > 1 && Math.min(r.bottom, s.bottom) - Math.max(r.top, s.top) > 1;
  for (let i = 0; i < L.length; i++) { const [a, r] = L[i]; if (r.left < K.left - 1 || r.right > K.right + 1) fehler.push(`coupée : ${t(a)}`); for (let j = i + 1; j < L.length; j++) if (deckt(r, L[j][1])) fehler.push(`${t(a)} × ${t(L[j][0])}`);
    for (const s of [".pl-titel", ".pl-werk", ".pl-fragen", ".pl-seite", ".pl-zeichen", ".pl-seit-platz", ".ps1215-tor>.seg2"]) { const n = document.querySelector(s), q = n && !n.hidden && sicht(n); if (q && deckt(r, q)) fehler.push(`${t(a)} sous ${s}`); } }
  const d = document.scrollingElement; if (d.scrollWidth > d.clientWidth + 1) fehler.push(`page ${d.scrollWidth} > ${d.clientWidth}`);
  if (!L.length) fehler.push("aucune étiquette trouvée : contrôle sans valeur");
  return { fehler, zahl: L.length, texte: L.map(([n]) => n.textContent.trim().slice(0, 60)) };
};
let rot = 0; const bericht = {};
async function eine(breite, [id, q, tun]) {
  const name = `${id}-${breite}`; if (typeof ARG.nur === "string" && !new RegExp(ARG.nur).test(name)) return;
  const schmal = breite < 600, ctx = await browser.newContext({ viewport: { width: breite, height: schmal ? 844 : 900 }, timezoneId: TZ, locale: "de-DE", deviceScaleFactor: 2, ...(schmal ? { hasTouch: true, isMobile: true } : {}) });
  const p = await ctx.newPage(), fehler = []; p.on("pageerror", (e) => fehler.push(e.message.slice(0, 200))); p.on("console", (m) => { if (m.type() === "error" && !/ERR_FAILED|Failed to load|WebSocket|\[realtime\]/.test(m.text())) fehler.push(`console: ${m.text().slice(0, 200)}`); });
  let r = null;
  try {
    await p.clock.setFixedTime(new Date("2026-12-22T05:45:00Z"));
    await p.route("**/*", (x) => { const u = new URL(x.request().url()); return u.hostname === "127.0.0.1" || /^(data|blob):$/.test(u.protocol) ? x.continue() : x.abort(); });
    await p.goto(`${basis}/scripts/planspiel-plan-1222/szene/plan.html?p=chefin&alle=1${q}`, { timeout: 90000 });
    await p.click('[data-geste="planspiel-reiter-planspiel"]', { timeout: 90000 });
    await p.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 90000 }); if (q.includes(KEY)) await p.waitForFunction(() => typeof window.PL_APP.planStadt === "function", null, { timeout: 60000 }); await p.waitForTimeout(2000);
    // profile/ : « Mein Platz » s'ouvre à la connexion ; « empfang » le montre, les autres vues le ferment
    if (q.includes(KEY)) { await p.waitForSelector(".pl-frage .pl-blatt-i", { timeout: 60000 }); if (id !== "empfang") { await p.click(".pl-frage .pl-zu"); await p.waitForTimeout(1200); } }
    const zu = !ARG.karte && await p.$(".pl-start:not([hidden]) .pl-zu"); if (zu) await zu.click();
    if (ARG.sag) console.log(await p.evaluate(async (c) => { try { return String(await eval(c)); } catch (e) { return String(e.stack); } }, ARG.sag));
    if (tun) await tun(p); await p.waitForTimeout(500);
    r = await p.evaluate(pruefen); for (let i = 0; i < 20 && r.fehler.length && id !== "vorher"; i++) { await p.waitForTimeout(200); r = await p.evaluate(pruefen); }   // machine chargée : le vol de la caméra finit d'abord (4 s au plus)
    await p.screenshot({ path: path.join(AUS, `${name}.png`) });
  } catch (e) { fehler.push(String(e.message).slice(0, 400)); await p.screenshot({ path: path.join(AUS, `${name}-fehler.png`) }).catch(() => {}); }
  bericht[name] = { ...(r || {}), fehler: [...fehler, ...(r ? r.fehler : [])] }; if (bericht[name].fehler.length && id !== "vorher") rot++; await ctx.close();
}
const rest = [1440, 390].flatMap((b) => FAELLE.map((f) => [b, f])).filter(([b, f]) => typeof ARG.nur !== "string" || new RegExp(ARG.nur).test(`${f[0]}-${b}`)); await eine(...(rest.shift() || [1440, FAELLE[0]]));
await Promise.all([0, 1, 2].map(async () => { while (rest.length) await eine(...rest.shift()); }));
await browser.close(); await server.close(); console.log(JSON.stringify(bericht, null, 1)); console.log(rot ? `ROUGE ${rot}` : "VERT"); process.exit(rot ? 1 : 0);
