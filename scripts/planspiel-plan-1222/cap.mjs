// PLANSPIEL 1222 · captures et mesures de la scène (Chromium local, toute requête hors 127.0.0.1 coupée, DONNÉES INVENTÉES).
// Usage : node scripts/planspiel-plan-1222/cap.mjs [--aus=<dossier>] [--nur=<motif>] [--tz=Europe/Berlin]
// Vérifie sur chaque image : aucun débordement horizontal, aucune étiquette sur une autre, aucune erreur de page. Sortie 1 si rouge.
import { createServer } from "vite"; import { chromium } from "playwright"; import fs from "node:fs"; import path from "node:path";
const DEPOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const ARG = Object.fromEntries(process.argv.slice(2).map((a) => { const m = /^--([a-z-]+)(?:=(.*))?$/.exec(a); return m ? [m[1], m[2] ?? true] : [a, true]; }));
const AUS = path.resolve(DEPOT, ARG.aus || "docs/plan-1217/compte2/captures-plan-1222"), TZ = ARG.tz || "Europe/Berlin", KEY = "planspiel:plan_konzept_1222";
const { paieAttrappe } = await import(path.join(DEPOT, "scripts/paie-attrappe/vite-plugin.mjs"));
const server = await createServer({ root: DEPOT, plugins: [paieAttrappe()], configFile: path.join(DEPOT, "vite.config.js"), server: { port: 0, host: "127.0.0.1" }, logLevel: "error", clearScreen: false });
await server.listen(); const basis = `http://127.0.0.1:${server.httpServer.address().port}`;
const browser = await chromium.launch(); fs.mkdirSync(AUS, { recursive: true });
const klick = (s) => async (p) => { await p.locator(s).first().click(); await p.waitForTimeout(900); };
const FAELLE = [["unternehmen", "", null], ["leer", "&stand=leer", null], ["engpass", "", klick('[data-ort="g3"]')], ["abhaengigkeiten", "", async (p) => { await klick(".p22-um button:nth-child(2)")(p); await klick('[data-ort="bed.material"]')(p); }],
  ["projekt", "", klick(".p22-proj")], ["profil", "", async (p) => { await klick('[data-punkt^="prof.einsatzleiter"]')(p); await klick(".p22-fk .haupt")(p); }], ["schicht", "", async (p) => { await klick(".p22-proj")(p); await klick(".p22-sch")(p); }]];
const pruefen = () => {
  const sicht = (n) => { const r = n.getBoundingClientRect(); return r.width && r.height && getComputedStyle(n).visibility !== "hidden" ? r : null; }, fehler = [];
  const L = [...document.querySelectorAll(".p22 button,.p22-ab>span,.p22-ebene,.pl-kopf>*,.pl-fragen,.pl-werk>*,.ps1215-tor>.seg2")].filter((n) => !n.closest(".p22-fiche-platz")).map((n) => [n, sicht(n)]).filter((x) => x[1]);
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const [a, r] = L[i], [b, s] = L[j]; if (a.contains(b) || b.contains(a)) continue; const w = Math.min(r.right, s.right) - Math.max(r.left, s.left), h = Math.min(r.bottom, s.bottom) - Math.max(r.top, s.top); if (w > 1 && h > 1 && !(getComputedStyle(a.closest(".pl-seite") || a).position === "fixed")) fehler.push(`${a.textContent.slice(0, 24)} × ${b.textContent.slice(0, 24)}`); }
  for (const [n] of L) if (n.scrollWidth > n.clientWidth + 1 && getComputedStyle(n).display !== "inline") fehler.push(`deborde : ${n.textContent.slice(0, 30)}`);
  // la voie est dessinée derrière : aucun texte d'un maillon ne doit descendre dessus ; l'insigne Engpass ne couvre pas le nom
  const bahn = document.querySelector('[data-ort="bahn1"]'); if (bahn && !bahn.closest(".schmal")) { const o = bahn.getBoundingClientRect().top; document.querySelectorAll('.p22-g .p22-kn').forEach((n) => { if ([...n.children].some((c) => c.getBoundingClientRect().bottom > o + 1)) fehler.push(`sur la voie : ${n.textContent.slice(0, 24)}`); }); }
  const eng = document.querySelector(".p22-eng"); if (eng) { const n = eng.nextElementSibling.getBoundingClientRect(); if (eng.getBoundingClientRect().bottom > n.top + 3) fehler.push("insigne sur le nom"); }
  const d = document.scrollingElement; if (d.scrollWidth > d.clientWidth + 1) fehler.push(`page ${d.scrollWidth} > ${d.clientWidth}`);
  return fehler;
};
let rot = 0; const bericht = {};
async function eine(breite, [id, q, tun]) {
  const name = `${id}-${breite}`; if (typeof ARG.nur === "string" && !new RegExp(ARG.nur).test(name)) return;
  const schmal = breite < 600, ctx = await browser.newContext({ viewport: { width: breite, height: schmal ? 844 : 900 }, timezoneId: TZ, locale: "de-DE", deviceScaleFactor: 2, ...(schmal ? { hasTouch: true, isMobile: true } : {}) });
  const p = await ctx.newPage(), fehler = []; p.on("pageerror", (e) => fehler.push(e.message.slice(0, 200))); p.on("console", (m) => { if (m.type() === "error" && !/ERR_FAILED|Failed to load|WebSocket|\[realtime\]/.test(m.text())) fehler.push(`console: ${m.text().slice(0, 200)}`); });
  try {
    await p.clock.setFixedTime(new Date("2026-12-22T05:45:00Z"));
    await p.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || /^(data|blob):$/.test(u.protocol) ? r.continue() : r.abort(); });
    await p.goto(`${basis}/scripts/planspiel-plan-1222/szene/plan.html?p=chefin&alle=1&an=${KEY}${q}`, { timeout: 90000 });
    await p.click('[data-geste="planspiel-reiter-planspiel"]', { timeout: 90000 }); const t0 = Date.now();
    await p.waitForSelector("[data-plan1222-szene]", { timeout: 90000 }); const bild = Date.now() - t0; await p.waitForTimeout(1500);
    if (tun) await tun(p);
    const f = await p.evaluate(pruefen); await p.screenshot({ path: path.join(AUS, `${name}.png`) }); await p.screenshot({ path: path.join(AUS, `${name}-ganz.png`), fullPage: true, clip: await p.evaluate(() => { const r = document.querySelector('.ps1215 .pl').getBoundingClientRect(); return { x: 0, y: 0, width: innerWidth, height: Math.ceil(r.bottom + scrollY + 12) }; }) });
    bericht[name] = { bildMs: bild, fehler: [...fehler, ...f] };
  } catch (e) { bericht[name] = { fehler: [...fehler, String(e.message).slice(0, 400)] }; await p.screenshot({ path: path.join(AUS, `${name}-fehler.png`) }).catch(() => {}); }
  if (bericht[name].fehler.length) rot++; await ctx.close();
}
await eine(1440, FAELLE[0]);
const rest = [390, 1440].flatMap((b) => FAELLE.map((f) => [b, f])).filter(([b, f]) => !(b === 1440 && f === FAELLE[0]));
await Promise.all([0, 1, 2].map(async () => { while (rest.length) { const [b, f] = rest.shift(); await eine(b, f); } }));
await browser.close(); await server.close(); console.log(JSON.stringify(bericht, null, 1)); console.log(rot ? `ROUGE ${rot}` : "VERT"); process.exit(rot ? 1 : 0);
