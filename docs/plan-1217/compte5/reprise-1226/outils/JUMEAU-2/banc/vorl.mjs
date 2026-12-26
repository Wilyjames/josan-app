// OHNE=1 : le monde sans la migration des Vorlieben (avant). Ouvre la ville, cherche « Vorlieben ».
import fs from "node:fs";
import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs";
import { weltFaelle } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/welt-faelle.mjs";
const S = "/tmp/claude-0/s/419036702540/scratchpad", E = process.env, OUT = S + "/vorl"; fs.mkdirSync(OUT, { recursive: true });
const inv = fs.readFileSync("/home/user/josan-app/supabase/rollback/20261224003900_v2_praeferenzen_1224_inverse.sql", "utf8");
const b = await bankStarten({ karte: S + "/karte-prod.tsv", dist: S + "/bank/dist", bauen: false, welt: weltFaelle({}), weltFertig: E.OHNE ? async (db) => { await db.exec(inv); } : null });
const s = await b.sitzung({ drole: E.WER || "chefin", breite: +(E.BREITE || 1440), planspiel: false }); const p = s.page;
await s.geh("/plan"); await s.geh("/mein_zwilling");
await p.click('[data-anker="zentrale.zwilling.mein_zwilling.stadt"]'); await p.waitForTimeout(15000); await s.ruhig(20000);
const rahmen = p.frames(); console.log("frames", rahmen.map((f) => f.url().slice(0, 90)));
for (const f of rahmen) { const t = await f.evaluate(() => document.body ? document.body.innerText : "").catch(() => ""); const i = t.indexOf("Vorlieb"); console.log(f.url().slice(-40), t.length, "Vorlieb@", i, i >= 0 ? t.slice(Math.max(0, i - 200), i + 400).replace(/\s+/g, " ") : "");
  const kn = await f.evaluate(() => [...document.querySelectorAll("button,[role=button],summary,a")].map((e) => (e.innerText || e.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim()).filter((x) => x).slice(0, 400)).catch(() => []); fs.writeFileSync(`${OUT}/knoepfe-${rahmen.indexOf(f)}.txt`, kn.join("\n")); fs.writeFileSync(`${OUT}/text-${rahmen.indexOf(f)}.txt`, t); }
await p.screenshot({ path: `${OUT}/stadt-${E.OHNE ? "ohne" : "mit"}.png` });
console.log("http4", s.http4.filter((x) => !/admin-accounts/.test(x)).join(" | ").slice(0, 600));
await s.zu(); await b.zu(); process.exit(0);
