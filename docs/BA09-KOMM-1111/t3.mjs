// Terrain 3 : Mitteilung du Büro (Verwaltung) à toute l'équipe (Alle Mitarbeiter) → MA la voit → lu/non-lu côté Büro
import path from "node:path";
const K = await import(new URL("./kopf.mjs", import.meta.url).href);
const { db, login, klick, zaehle, L, OUT } = K;
const VP = 390; const id = Date.now() % 100000; const M = `BA09-Rundschreiben-${id}`;
const shot = (p, n) => p.screenshot({ path: path.join(OUT, `T3-${n}.png`) }).catch(() => {});
const tabs = (await db.query("select table_name from information_schema.tables where table_schema='public' and table_type='BASE TABLE'")).rows.map((r) => r.table_name);
async function ueberall(t) { const o = []; for (const tb of tabs) { try { const r = await db.query(`select count(*)::int n from public."${tb}" x where x::text like $1`, ["%" + t + "%"]); if (r.rows[0].n) o.push(`${tb}×${r.rows[0].n}`); } catch { /* */ } } const kv = await db.query("select key from public.app_state where value::text like $1", ["%" + t + "%"]); return o.concat(kv.rows.map((x) => "kv:" + x.key)).join(" "); }
const blase = (p, M) => p.evaluate((M) => { const k = [...document.querySelectorAll("*")].filter((x) => (x.innerText || "").includes(M) && x.children.length < 10).pop(); let b = k; for (let i = 0; i < 3 && b && b.parentElement; i++) b = b.parentElement; return b ? (b.innerText + " | " + [...b.querySelectorAll("[aria-label],[title]")].map((x) => x.getAttribute("aria-label") || x.title).join(",")).replace(/\n/g, " ¦ ").slice(0, 300) : null; }, M);
const oeffneAlle = async (p) => { await klick(p, "nav.side-nav button, nav button, button", "^Kommunikation$"); await p.waitForTimeout(900); await klick(p, "button", "^Team$"); await p.waitForTimeout(1500);
  await p.evaluate(() => { const e = [...document.querySelectorAll("button, [role=button], li, .row, div")].filter((x) => /^Alle Mitarbeiter/.test((x.innerText || "").trim()) && x.children.length < 12).pop(); if (e) e.click(); }); await p.waitForTimeout(1800); };
const vw = await login("verwaltung", VP); const g = vw.page;
await oeffneAlle(g); await shot(g, "1-alle");
const e = g.locator("textarea:visible, input[placeholder*='Nachricht' i]:visible").last();
L("saisie " + await e.count());
if (await e.count()) { await e.fill(M); await e.press("Enter"); await g.waitForTimeout(2500); }
await shot(g, "2-gesendet");
L("T3a rangé : " + await ueberall(M) + " ; fehl " + JSON.stringify(vw.st.fehl) + " konsole " + JSON.stringify(vw.st.konsole));
L("bulle Büro avant lecture : " + await blase(g, M));
await vw.ctx.close();
const ma = await login("mitarbeiter", VP); const p = ma.page;
await klick(p, "nav.tabbar button, nav button", "^Team"); await p.waitForTimeout(1200); await shot(p, "3-ma-liste");
const zeile = await p.evaluate(() => { const b = document.querySelector("[data-a='w-open'][data-v='alle']"); return b ? b.innerText.replace(/\n/g, " ¦ ") : null; });
L("MA ligne Alle Mitarbeiter : " + zeile);
await p.locator("[data-a='w-open'][data-v='alle']").first().click(); await p.waitForTimeout(2000); await shot(p, "4-ma-fil");
L("MA voit " + await zaehle(p, M) + " ; konsole " + JSON.stringify(ma.st.konsole) + " ; écritures " + JSON.stringify(ma.st.schreib.filter((x) => !/lesen|verlauf_anhaengen|token|digital|nicht_stoeren|push_kette|schreibbar/.test(x)).map((x) => x.slice(0, 120)).slice(-5)));
await klick(p, "nav.tabbar button, nav button", "^Team"); await p.waitForTimeout(1000);
L("MA ligne après lecture : " + await p.evaluate(() => { const b = document.querySelector("[data-a='w-open'][data-v='alle']"); return b ? b.innerText.replace(/\n/g, " ¦ ") : null; }));
await ma.ctx.close();
const vw2 = await login("verwaltung", VP); const h = vw2.page;
await oeffneAlle(h); await shot(h, "5-buero-nach");
L("bulle Büro après lecture : " + await blase(h, M));
L("DB gelesen : " + JSON.stringify((await db.query("select g.profil from public.team_alle_gelesen g join public.team_alle_nachrichten n on n.id = g.nachricht_id where n.text like $1", ["%" + M + "%"])).rows));
L("html bulle : " + await h.evaluate((M) => { const k = [...document.querySelectorAll("*")].filter((x) => (x.innerText || "").includes(M) && x.children.length < 10).pop(); let b = k; for (let i = 0; i < 2 && b && b.parentElement; i++) b = b.parentElement; return b ? b.outerHTML.replace(/\s+/g, " ").replace(/<path[^>]*>/g, "").slice(0, 900) : null; }, M));
L("Büro écritures/lectures alle : " + JSON.stringify(vw2.st.schreib.filter((x) => /team_alle/.test(x)).map((x) => x.slice(0, 80))));
await K.browser.close(); K.server.close(); process.exit(0);
