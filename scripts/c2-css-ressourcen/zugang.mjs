// AU-11.2 — relevé d'accès de la ville (scène plan-1222, DONNÉES INVENTÉES, réseau coupé) : par largeur, textes coupés,
// boutons couverts, cibles < 24 px, contraste, focus visible au clavier, mouvement réduit, noms des boutons.
// node scripts/c2-css-ressourcen/zugang.mjs [largeurs] [dossier]
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs"; import path from "node:path";
const AUDIT = fs.readFileSync("scripts/c2-css-ressourcen/audit.js", "utf8"), KEY = "planspiel:plan_konzept_1222";
const breiten = (process.argv[2] || "320,390,768,1440,1440x2").split(","), aus = process.argv[3] || "/tmp/zugang"; fs.mkdirSync(aus, { recursive: true });
const server = await createServer({ root: process.cwd(), configFile: path.resolve("vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); const basis = `http://127.0.0.1:${server.httpServer.address().port}`, browser = await chromium.launch(), erg = {};
export const PRUEFEN = () => {
  const T = document.querySelector(".ps1215-tor") || document.body, da = (e) => e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) && e.getBoundingClientRect().width > 1;
  const name = (e) => (e.getAttribute("aria-label") || e.textContent || e.getAttribute("title") || "").trim().replace(/\s+/g, " ");
  const wer = (e) => `${e.tagName.toLowerCase()}.${(typeof e.className === "string" ? e.className : "").trim().split(/\s+/)[0]}[${name(e).slice(0, 30)}]`;
  const K = [...T.querySelectorAll("button, a[href], input, summary, [role=button], [tabindex='0']")].filter((e) => da(e) && !e.disabled);
  const res = { klein: [], verdeckt: [], namenlos: [] };
  for (const e of K) {
    const r = e.getBoundingClientRect(), svg = !!e.ownerSVGElement;
    if (!name(e)) res.namenlos.push(wer(e));
    if (!svg && (r.width < 24 || r.height < 24)) res.klein.push(`${wer(e)} ${Math.round(r.width)}x${Math.round(r.height)}`);
    const x = r.left + r.width / 2, y = r.top + r.height / 2; if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue;
    const t = document.elementFromPoint(x, y); if (t && !(e === t || e.contains(t) || t.contains(e))) res.verdeckt.push(`${wer(e)} ← ${t.tagName.toLowerCase()}.${String(t.className.baseVal ?? t.className).split(" ")[0]}`);
  }
  res.anim = document.getAnimations().filter((a) => a.playState === "running" && (a.effect?.getTiming().duration || 0) > 20).map((a) => String(a.animationName || a.transitionProperty || "script")).slice(0, 8);
  return res;
};
async function tasten(p, n = 45) {
  const out = []; await p.evaluate(() => document.activeElement?.blur());
  for (let i = 0; i < n; i += 1) { await p.keyboard.press("Tab"); out.push(await p.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const s = getComputedStyle(e), r = e.getBoundingClientRect();
    const sicht = (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== "none" || !!(e.ownerSVGElement && e.querySelector("*"));
    return { w: `${e.tagName.toLowerCase()}.${String(e.className.baseVal ?? e.className).split(" ")[0]}[${(e.getAttribute("aria-label") || e.textContent || "").trim().slice(0, 24)}]`, sicht, weg: r.width < 1 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth }; })); }
  return { ohneFokus: [...new Set(out.filter((x) => x && !x.sicht).map((x) => x.w))], ausserhalb: [...new Set(out.filter((x) => x && x.weg).map((x) => x.w))], folge: out.filter(Boolean).slice(0, 14).map((x) => x.w) };
}
for (const b of breiten) {
  const gross = b.endsWith("x2"), w = +b.replace("x2", ""), mobil = w < 700;
  const ctx = await browser.newContext({ viewport: { width: w, height: mobil ? (w < 360 ? 640 : 844) : 900 }, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin", hasTouch: mobil }), p = await ctx.newPage();
  await p.route("**/*", (x) => { const u = new URL(x.request().url()); return u.hostname === "127.0.0.1" || /^(data|blob):$/.test(u.protocol) ? x.continue() : x.abort(); });
  await p.goto(`${basis}/scripts/planspiel-plan-1222/szene/plan.html?p=chefin&alle=1&an=${KEY}${process.env.ZUGANG ? ",planspiel:zugang_1222" : ""}`, { timeout: 120000 });
  if (gross) await p.addStyleTag({ content: "html{font-size:200% !important}" });
  await p.click('[data-geste="planspiel-reiter-planspiel"]', { timeout: 90000 }); await p.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 90000 }); await p.waitForFunction(() => document.getElementById("ps1215-plan1222-design") && document.querySelector(".plan1222"), null, { timeout: 90000 }); await p.waitForTimeout(3000);
  const r = (erg[b] = {});
  const nimm = async (z) => { await p.waitForTimeout(1200); const x = await p.evaluate(PRUEFEN), a = await p.evaluate(AUDIT); r[z] = { ...x, coupe: a.coupe.map((c) => `${c.el} ${c.t} ${c.d}`), contraste: a.contraste.map((c) => `${c.el} ${c.t} ${c.q}`), large: a.large.map((c) => `${c.el} ${c.r}`) }; await p.screenshot({ path: `${aus}/${b}-${z}.png` }); };
  await nimm("start");
  const zu = p.locator(".ps1215-tor .pl-seite:not([hidden]) .pl-zu").first(); if (await zu.count()) await zu.click().catch(() => {});
  await nimm("stadt");
  r.tasten = await tasten(p);
  for (const f of ["laeuft", "baustellen", "wenn", "stellen"]) { const k = p.locator(`.ps1215-tor [data-frage=${f}]`).first(); if (!(await k.count())) continue; await k.click({ timeout: 4000 }).catch((e) => (r["klick_" + f] = String(e).slice(0, 300))); await nimm(f); await p.locator(".ps1215-tor .pl-seite:not([hidden]) .pl-zu").first().click({ timeout: 2000 }).catch(() => {}); }
  await ctx.close();
}
fs.writeFileSync(`${aus}/zugang.json`, JSON.stringify(erg, null, 1)); await browser.close(); await server.close();
