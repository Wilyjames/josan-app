import fs from "node:fs"; const { WURZEL, OUT, KARTE, DIST } = process.env; fs.mkdirSync(OUT, { recursive: true });
const { bankStarten } = await import(WURZEL + "/scripts/planspiel-abnahme-1222/bank.mjs");
const weltFertig = async (db) => { await db.query("update public.app_state set value = $1, version = version + 1 where key = 'state:wa'", [JSON.stringify({})]); };
const bank = await bankStarten({ dist: DIST, weltFertig, karte: KARTE, an: ["zwilling:folgen_vor_geste_1224", "zwilling:loest_alles_1224", "zwilling:dossier_1225", "planung:bester_plan_vor_senden_1224", "planspiel:fassung_geste_1223", "planspiel:fassung_1223", "planspiel:fassung_alle_profile_1223"] });
for (const [breite, dunkel] of JSON.parse(process.env.LAEUFE)) {
  const s = await bank.sitzung({ drole: "einsatzleiter", breite, dunkel, planspiel: false, skala: 1 }), p = s.page, n = `${breite}`;
  await s.geh("/plan"); await s.ruhig(15000); await p.waitForTimeout(6000);
  const plus = p.locator('[data-anker="kasten.mitarbeiter-plus"]:visible'); console.log("» plus", await plus.count());
  const info = async (w) => console.log("»", w, await p.evaluate(() => ({ karte: (document.querySelector('[data-anker="plan.bester-plan"]') || {}).innerText, senden: [...document.querySelectorAll('[data-anker="zwilling.impakt"]')].slice(0, 3).map((e) => e.dataset.geste + ":" + getComputedStyle(e).display + ":" + e.innerText.slice(0, 200)), vor: [...document.querySelectorAll('[data-anker="zwilling.vor-speichern"]')].slice(0, 3).map((e) => e.innerText), kw: [...document.querySelectorAll("button")].map((e) => e.innerText).filter((t) => /KW \d/.test(t)).slice(0, 5) })));
  await info("diese"); await p.screenshot({ path: `${OUT}/${n}-oben.png` });
  if (await plus.count()) { const e = plus.last(); await e.scrollIntoViewIfNeeded(); await p.screenshot({ path: `${OUT}/${n}-plus-vor.png` }); await e.click(); await p.waitForTimeout(3000); await p.screenshot({ path: `${OUT}/${n}-plus-nach.png` }); console.log("» kasten", await e.evaluate((x) => (x.closest(".kasten, .block, section, article, td, .day") || x.parentElement.parentElement).innerText.slice(0, 1500))); }
  await p.evaluate(() => { const w = [...document.querySelectorAll("button")].filter((e) => /KW \d/.test(e.innerText)).pop(); let x = w; while (x.querySelectorAll("button").length < 3) x = x.parentElement; [...x.querySelectorAll("button")].at(-1).click(); }).catch((e) => console.log("» weiter?", String(e).slice(0, 200)));
  await p.waitForTimeout(12000); await info("naechste"); await p.screenshot({ path: `${OUT}/${n}-naechste.png` }); await s.zu();
}
await bank.zu(); process.exit(0);
