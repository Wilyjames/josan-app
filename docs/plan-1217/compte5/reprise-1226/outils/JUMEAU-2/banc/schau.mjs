// WER= BREITE= VIEWS= OUT= : ouvre chaque vue, note les textes visibles, fait une image entière
import fs from "node:fs";
import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs";
import { weltFaelle } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/welt-faelle.mjs";
const S = "/tmp/claude-0/s/419036702540/scratchpad", E = process.env;
const OUT = S + "/" + (E.OUT || "schau"); fs.mkdirSync(OUT, { recursive: true });
const BES = "/home/user/josan-app/docs/plan-1217/compte3/besoins/";
// les sept besoins posés à la main en production les 20 et 21.12., sans fichier dans supabase/migrations : le banc les ajoute pour ressembler à la production
const wieProd = async (db) => { for (const f of ["concept_v2_praeferenzen_1220.sql", "concept-v2-sicht-audit-1220.sql", "concept-v2-dossier-statistik-1220.sql", "concept-v2-dossier-phasen-1220.sql", "concept-v2-dossier-mehrere-auftraege-1220.sql", "fix-v2-ja-veraltet-1220.sql", "concept-v2-pilot-passage-1220.sql"]) { try { await db.exec(fs.readFileSync(BES + f, "utf8")); } catch (e) { console.error("[besoin] " + f + " : " + e.message); } } };
const b = await bankStarten({ weltFertig: wieProd, karte: E.KARTE || S + "/karte-prod.tsv", dist: E.DIST || S + "/bank/dist", bauen: !E.DIST && true, welt: weltFaelle({}) });
for (const w of (E.WER || "chefin").split(",")) for (const br of (E.BREITE || "1440").split(",")) {
  const s = await b.sitzung({ drole: w, breite: +br, planspiel: false, dunkel: !!E.DUNKEL }); const p = s.page;
  if (E.VORHER) for (const v of E.VORHER.split(",")) await s.geh("/" + v);
  for (const v of (E.VIEWS || "lage").split(",")) {
    await s.geh("/" + v.split("@")[0]); await p.waitForTimeout(2500); await s.ruhig();
    for (const a of (v.split("@")[1] || "").split("+").filter(Boolean)) { const ok = await p.evaluate((a) => { const e = [...document.querySelectorAll(`[data-anker="${a}"],[data-geste="${a}"]`)].find((x) => x.getBoundingClientRect().width > 0); if (!e) return false; (e.querySelector("summary") || e).click(); return true; }, a); console.log("  klick", a, ok); await p.waitForTimeout(1800); await s.ruhig(); }
    const r = await p.evaluate(() => ({ ort: location.pathname, hoehe: document.documentElement.scrollHeight,
      anker: [...document.querySelectorAll("[data-anker],[data-geste]")].filter((e) => e.getBoundingClientRect().width > 0).map((e) => (e.dataset.anker || e.dataset.geste) + " :: " + (e.innerText || "").replace(/\s+/g, " ").slice(0, 70)),
      text: document.body.innerText }));
    fs.writeFileSync(`${OUT}/${w}-${br}-${v.replace(/[@+.]/g, "_")}.txt`, r.ort + " h=" + r.hoehe + "\n--- anker\n" + r.anker.join("\n") + "\n--- text\n" + r.text + "\n--- konsole\n" + s.konsole.join("\n") + "\n--- http4\n" + s.http4.join("\n"));
    await p.screenshot({ path: `${OUT}/${w}-${br}-${v.replace(/[@+.]/g, "_")}.png`, fullPage: true }).catch(() => {});
    console.log(w, br, v, r.ort, r.hoehe, r.anker.length, "konsole", s.konsole.length, "http4", s.http4.length);
  }
  await s.zu();
}
await b.zu(); process.exit(0);
