// C4-ABNAHME-3 · 23.12.2026 — la page en ligne (h95), dans SON app : connexion, « Neue Fassung des Planspiels öffnen », plein écran, fiche au doigt, Handgriff, retour.
//   depuis un dépôt de la version h95 : KARTE=<clés.tsv> [CSS="remède"] node …/h95-app.mjs <dist> <daten.json> <dossier> [390x844,844x390,820x1180,1440x900]
// <daten.json> = { d1, d2, d3 } emballés par bauen-app.py depuis l'exemplaire ANONYME. Base inventée, aucun hôte réel. Jamais scrollIntoView. 0 vert, 1 rouge, 2 pas de verdict.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { kopf } from "./in-der-app.mjs";
const [dist, daten, aus, groessen = "390x844,844x390,820x1180,1440x900"] = process.argv.slice(2); fs.mkdirSync(aus, { recursive: true });
// le banc de h95 lance le « headless shell », qui ne défile pas en plein écran : le Chromium complet est imposé ici
const { chromium } = createRequire(import.meta.url)("playwright"), start = chromium.launch.bind(chromium), EXE = process.env.CHROMIUM || "/opt/pw-browsers/chromium"; if (!fs.existsSync(EXE)) { console.log("KEIN URTEIL: das vollständige Chromium fehlt"); process.exit(2); }
let echt = 0; chromium.launch = (o = {}) => { echt += 1; return start({ ...o, executablePath: EXE }); };
const { bankStarten } = await import(process.cwd() + "/scripts/planspiel-abnahme-1222/bank.mjs");
const bank = await bankStarten({ karte: process.env.KARTE, an: ["planspiel:fassung_1223", "concept:planspiel_1215"], dist: path.resolve(dist) });
if (!echt) { console.log("KEIN URTEIL: der Browser kam nicht aus diesem Aufruf"); await bank.zu(); process.exit(2); }
const CODE = JSON.parse(fs.readFileSync(path.join(dist, "planspiel-fassung/version.json"), "utf8")).code, B = JSON.parse(fs.readFileSync(daten, "utf8"));
for (const t of ["d1", "d2", "d3"]) await bank.db.query("insert into public.planspiel_fassung (fassung, teil, inhalt) values ($1, $2, $3)", [CODE, t, B[t]]);
let rot = 0, offen = 0; const sag = (gut, x) => { if (!gut) rot += 1; console.log(`${gut ? "ok  " : "ROT "} ${x}`); };
for (const g of groessen.split(",")) {
  const [w, h] = g.split("x").map(Number), finger = w < 1000, s = await bank.sitzung({ drole: "chefin", breite: finger ? 390 : w, planspiel: false }), p = s.page; if (finger) await p.setViewportSize({ width: w, height: h });
  // le dossier de la page, servi comme Cloudflare le sert, avec les vrais en-têtes
  await s.ctx.route((u) => u.href.startsWith(bank.APP), async (r) => { const u = new URL(r.request().url()); if (process.env.CSS && /\/planspiel-fassung\/ps-.*\.css$/.test(u.pathname)) return r.fulfill({ contentType: "text/css; charset=utf-8", body: fs.readFileSync(path.join(dist, u.pathname), "utf8") + "\n" + process.env.CSS }); if (r.request().resourceType() !== "document") return r.continue();
    const k = kopf(u.pathname), c = "content-security-policy"; if (k[c]) k[c] = k[c].replace(/;?\s*upgrade-insecure-requests/, "").replace("connect-src 'self'", "connect-src 'self' https://bank.supabase.co wss://bank.supabase.co");
    return r.fulfill({ contentType: "text/html; charset=utf-8", headers: k, body: fs.readFileSync(path.join(dist, u.pathname === "/planspiel-fassung/" ? "planspiel-fassung/index.html" : "index.html"), "utf8") }); });
  await p.reload({ waitUntil: "domcontentloaded" }); await p.waitForSelector("nav", { timeout: 90000 }).catch(() => {}); await s.ruhig(15000); await s.geh("/mein_zwilling"); const K = '[data-geste="planspiel-fassung-oeffnen"]';
  if (!(await p.waitForSelector(K, { timeout: 60000 }).then(() => true, () => false))) { sag(false, `${g}: Knopf „Neue Fassung des Planspiels öffnen“ fehlt`); await p.screenshot({ path: path.join(aus, `${g}-ohne-knopf.png`) }); await s.zu(); continue; }
  const steht = (ms = 60000) => p.waitForFunction(() => location.pathname === "/planspiel-fassung/" && window.FERTIG === 1 && !document.getElementById("laden"), null, { timeout: ms }).then(() => true, () => false), t0 = Date.now(); await p.click(K);
  if (!(await steht())) { console.log(`     ${g}: die Seite baut sich nicht auf: ${await p.evaluate(() => location.pathname + location.search + " " + document.body.innerText.slice(0, 160))} ${s.konsole.slice(-3).join(" | ")}`); await p.screenshot({ path: path.join(aus, `${g}-steht-nicht.png`) }); await s.zu(); continue; }
  offen += 1; const kon0 = s.konsole.length; sag(true, `${g}: Seite offen nach ${Date.now() - t0} ms, ${await p.evaluate(() => VERSION).catch(() => "?")}`);
  await p.evaluate(() => { S.spielt = false; }); await p.waitForTimeout(900); await p.screenshot({ path: path.join(aus, `${g}-stadt.png`) });
  const cdp = await s.ctx.newCDPSession(p);
  const da = (x) => p.evaluate(([x, h]) => { const e = document.querySelector(x); if (!e) return null; const q = e.getBoundingClientRect(), a = q.x + q.width / 2, y = q.y + q.height / 2, z = document.elementFromPoint(a, y); return z && e.contains(z) && y > 0 && y < h ? { x: a, y } : null; }, [x, h]);
  const druck = async (q) => { if (finger) await p.touchscreen.tap(q.x, q.y); else await p.mouse.click(q.x, q.y); await p.waitForTimeout(500); };
  const zieh = async () => { const t = await p.evaluate(() => { const q = document.getElementById("seite").getBoundingClientRect(); return { x: q.x + q.width / 2, y: (Math.max(q.y, 0) + Math.min(q.bottom, innerHeight - 170)) / 2 }; }), y0 = Math.max(200, Math.min(h - 60, t.y + 90));
    if (!finger) { await p.mouse.move(t.x, t.y); await p.mouse.wheel(0, 240); } else { const te = (type, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: y == null ? [] : [{ x: t.x, y }] }); await te("touchStart", y0); for (let k = 1; k <= 10; k += 1) { await te("touchMove", Math.max(6, y0 - 22 * k)); await p.waitForTimeout(16); } await te("touchEnd"); } await p.waitForTimeout(500); };
  const holen = async (x) => { for (let i = 0; i < 14; i += 1) { const q = await da(x); if (q) return q; await zieh(); } return da(x); };
  let griff = null;
  for (const voll of [false, true]) {
    await p.evaluate(() => { if (S.haus) act("raus"); window.scrollTo(0, 0); }); await p.waitForTimeout(700);
    if (voll) { const q = await da('#werkzeug [data-do="voll"]'); if (q) await druck(q); await p.waitForTimeout(700); if (!(await p.evaluate(() => !!document.fullscreenElement))) { sag(false, `${g} Vollbild: ${q ? "gedrückt, kein echtes Vollbild" : "Knopf nicht zu treffen"}`); continue; } }
    const z = await p.evaluate(() => { for (const k of ["fuhrpark", ...Object.keys(HAUS)]) { const x = HAUS[k]; if (!x || x.modul) continue; const i = x.r.findIndex((r) => r[3].some((d) => OBJ[d].h.length)); if (i < 0) continue; act("haus:" + k); return { i, j: x.r[i][3].findIndex((d) => OBJ[d].h.length) }; } return null; }); await p.waitForTimeout(800);
    await p.evaluate((i) => { if (S.raum !== i) document.querySelector(`#raumtabs [data-raum="${i}"]`).click(); window.scrollTo(0, 0); }, z.i); await p.waitForTimeout(500);
    const sel = await p.evaluate((x) => (document.querySelector(x) ? x : "#seite [data-ding]"), `#seite [data-ding="${z.i}:${z.j}"]`), d = await holen(sel); if (d) await druck(d); const q = d ? await holen('#seite [data-do^="geste:"]') : null; await p.screenshot({ path: path.join(aus, `${g}${voll ? "-voll" : ""}-fiche.png`) });
    sag(!!q, `${g}${voll ? " Vollbild" : ""}: Ding ${d ? "erreicht" : "NICHT erreichbar"}, Handgriff ${q ? "erreicht" : "NICHT erreichbar"}`); if (q) griff = q;
    if (voll) { const e = await da('header [data-do="voll"]'); if (e) await druck(e); await p.waitForTimeout(500); sag(!(await p.evaluate(() => !!document.fullscreenElement)), `${g}: Vollbild lässt sich beenden`); }
    else if (q) {   // V2 : un message pendant que la fiche est tirée vers le bas
      const m = await p.evaluate(() => { const e = document.getElementById("toast"), alt = [e.textContent, e.hidden]; e.textContent = "Probe: eine Meldung"; e.hidden = false; const r = e.getBoundingClientRect(); [e.textContent, e.hidden] = alt; return { o: Math.round(r.top), u: Math.round(r.bottom), y: Math.round(scrollY) }; }); sag(m.o >= 0 && m.u <= h, `${g}: Meldung bei ${m.o} bis ${m.u}, Bild 0 bis ${h}, ${m.y} gezogen`);
      const text = await p.evaluate(() => document.querySelector('#seite [data-do^="geste:"]').innerText.replace(/\s+/g, " ")), ort = await p.evaluate(() => [S.haus, S.raum]); await druck(q); await p.waitForTimeout(4500);
      const n = await p.evaluate(() => ({ p: location.pathname + location.search, t: (document.getElementById("toast") || {}).innerText || "" })), weg = !n.p.startsWith("/planspiel-fassung/"); await s.ruhig(8000); await p.screenshot({ path: path.join(aus, `${g}-handgriff.png`) });
      if (!weg) { const f = await p.evaluate(() => { const x = document.getElementById("fenster"); return x && x.open ? x.innerText.replace(/\s+/g, " ") : ""; }); console.log(`     ${g}: „${text}“ bleibt auf der Seite: „${f || n.t.replace(/\s+/g, " ")}“`); if (f) { const zu = await da('#fenster [data-do="zu"]'); if (zu) await druck(zu); sag(!(await p.evaluate(() => document.getElementById("fenster").open)), `${g}: Fenster lässt sich schließen`); } }
      else { console.log(`     ${g}: „${text}“ → ${await p.evaluate(() => location.pathname + location.search)}`); for (let i = 0; i < 4 && !(await p.evaluate(() => location.pathname.startsWith("/planspiel-fassung/"))); i += 1) { await p.evaluate(() => history.back()); await p.waitForTimeout(2500); } const da2 = await steht(30000); const o2 = da2 ? await p.evaluate(() => [S.haus, S.raum]) : ["—", 0]; sag(da2 && String(o2) === String(ort), `${g}: Zurück → ${da2 ? `${o2[0] || "Stadt"}, Raum ${o2[1] + 1}` : "die Seite kommt nicht wieder"}`); if (!da2) break; await p.evaluate(() => { S.spielt = false; }); }
    }
  }
  if (await p.evaluate(() => location.pathname.startsWith("/planspiel-fassung/"))) { await p.evaluate(() => { if (S.haus) act("raus"); window.scrollTo(0, 0); }); await p.waitForTimeout(500); const z = await da("#zurApp"); if (z) await druck(z); const heim = await p.waitForSelector("nav", { timeout: 60000 }).then(() => true, () => false); sag(!!z && heim, `${g}: „‹ JOSAN“ → ${await p.evaluate(() => location.pathname)}`); }
  const neu = s.konsole.slice(kon0).filter((x) => /pageerror|Content Security|Refused/.test(x)); sag(!neu.length, `${g}: keine Fehler der Seite ${neu.slice(0, 3).join(" | ")}`); sag(!s.fremd.length, `${g}: kein fremdes Netz ${[...new Set(s.fremd)].join(", ")}`); await s.zu();
}
await bank.zu(); console.log(!offen ? "KEIN URTEIL" : rot ? `ROT: ${rot}` : "GRÜN"); process.exit(!offen ? 2 : rot ? 1 : 0);
