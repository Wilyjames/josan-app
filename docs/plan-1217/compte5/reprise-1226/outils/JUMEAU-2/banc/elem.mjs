// DIST= OUT= NAME= VIEW= KLICK=a+b SEL=css : image d'un élément, et son texte
import fs from "node:fs";
import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs";
import { weltFaelle } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/welt-faelle.mjs";
const S = "/tmp/claude-0/s/419036702540/scratchpad", E = process.env, OUT = S + "/" + (E.OUT || "elem"); fs.mkdirSync(OUT, { recursive: true });
const BES = "/home/user/josan-app/docs/plan-1217/compte3/besoins/";
const wieProd = async (db) => { for (const f of ["concept_v2_praeferenzen_1220.sql", "concept-v2-sicht-audit-1220.sql", "concept-v2-dossier-statistik-1220.sql", "concept-v2-dossier-phasen-1220.sql", "concept-v2-dossier-mehrere-auftraege-1220.sql", "fix-v2-ja-veraltet-1220.sql", "concept-v2-pilot-passage-1220.sql"]) { try { await db.exec(fs.readFileSync(BES + f, "utf8")); } catch (e) { console.error("[besoin] " + f + " : " + e.message); } } };
const b = await bankStarten({ weltFertig: wieProd, karte: S + "/karte-prod.tsv", dist: E.DIST, bauen: false, welt: weltFaelle({}) });
for (const br of (E.BREITE || "1440").split(",")) {
  const s = await b.sitzung({ drole: E.WER || "chefin", breite: +br, planspiel: false, skala: 2, dunkel: !!E.DUNKEL }); const p = s.page;
  await s.geh("/plan"); await s.geh("/" + E.VIEW); await p.waitForTimeout(2500); await s.ruhig();
  for (const a of (E.KLICK || "").split("+").filter(Boolean)) { const ok = await p.evaluate((a) => { const e = [...document.querySelectorAll(`[data-anker="${a}"],[data-geste="${a}"]`)].find((x) => x.getBoundingClientRect().width > 0); if (!e) return false; (e.querySelector("summary") || e).click(); return true; }, a); console.log("klick", a, ok); await p.waitForTimeout(1800); await s.ruhig(); }
  const el = p.locator(E.SEL).first(); await el.scrollIntoViewIfNeeded().catch(() => {}); await p.waitForTimeout(500);
  const t = await el.innerText().catch((e) => "ABSENT " + e.message.slice(0, 80)); fs.writeFileSync(`${OUT}/${E.NAME}-${br}.txt`, t); console.log(br, t.replace(/\s+/g, " ").slice(0, 700));
  await el.screenshot({ path: `${OUT}/${E.NAME}-${br}.png` }).catch((e) => console.log("bild", e.message.slice(0, 100)));
  await s.zu();
}
await b.zu(); process.exit(0);
