import fs from "node:fs"; process.env.TZ = "Europe/Berlin"; const S = "/tmp/claude-0/s/752535486673/scratchpad";
const { bankStarten } = await import("/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs"), { weltFilm } = await import(S + "/welt-film.mjs");
const bank = await bankStarten({ karte: S + "/outils/bank/CLES-PROD-1800.tsv", an: ["planspiel:fassung_1223", "planspiel:fassung_einstellen_1223", "planspiel:fassung_alle_profile_1223", "planspiel:rechte_1223", "team:wily_buero_1225", "team:wily_faden_1224", "josan:wily_plattform_1224", "josan:zwilling_eins_1223"], ohne: process.env.MODUL ? [] : ["nav:zwilling_modul_1224"], welt: weltFilm() });
const lauf = (n, f) => f().then(() => console.log("OK", n), (e) => console.log("ROT", n, String(e).slice(0, 500)));
const css = process.env.CSS ? fs.readFileSync(process.env.CSS, "utf8") : "";
const eins = (drole, breite, dunkel, n) => async () => {
  const s = await bank.sitzung({ drole, breite, dunkel, planspiel: false, skala: breite < 500 ? 2 : 1 }), p = s.page; await p.waitForSelector("nav", { timeout: 90000 }); if (dunkel) await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await s.geh("/showroom"); await p.waitForSelector('[data-anker="team.zeile.wily"]', { timeout: 40000 }); await p.click('[data-anker="team.zeile.wily"]'); await p.waitForSelector("#wily-faden .wtm-start", { timeout: 30000 }); await s.ruhig(3000);
  if (css) await p.addStyleTag({ content: css }); await p.locator("#wily-faden .wtm-blatt>.wtm-bsp").nth(n).click(); await p.waitForSelector("#wily-faden .ja-antwort", { timeout: 40000 }); await s.ruhig(6000); await p.waitForTimeout(1200);
  console.log(drole, breite, JSON.stringify(await p.evaluate(() => ["#wily-faden .ja-antwort", ".ja-quelle", ".ja-woher", ".ja-woher .hk-wrap", ".ja-woher .hk-knopf", ".ja-karte-z", ".wtb-links"].flatMap((q) => [...document.querySelectorAll(q)].slice(-1).map((e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return [q, r.x | 0, Math.round(r.top), r.width | 0, Math.round(r.height), c.fontSize, c.marginTop, c.minHeight, c.lineHeight, c.display]; })))));
  await p.screenshot({ path: `${S}/leben/fein-${drole}-${breite}${dunkel ? "-d" : ""}${css ? "-neu" : ""}.png` }); const k = p.locator("#wily-faden .ja-woher .hk-knopf"); if (await k.count()) { await k.last().click(); await p.waitForTimeout(700); await p.screenshot({ path: `${S}/leben/fein-${drole}-${breite}-auf.png` }); } await p.context().close(); };
await Promise.all([lauf("EL390", eins("einsatzleiter", 390, false, 0)), lauf("CH390", eins("chefin", 390, true, 0))]);
await Promise.all([lauf("CH1440", eins("chefin", 1440, false, 0)), lauf("EL1440", bau0)]);
await bank.zu(); process.exit(0);
