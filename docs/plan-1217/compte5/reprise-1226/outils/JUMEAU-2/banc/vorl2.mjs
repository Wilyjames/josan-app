import fs from "node:fs";
import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs";
import { weltFaelle } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/welt-faelle.mjs";
const S = "/tmp/claude-0/s/419036702540/scratchpad", E = process.env, OUT = S + "/vorl", M = E.OHNE ? "vorher" : "nachher"; fs.mkdirSync(OUT, { recursive: true });
const inv = fs.readFileSync("/home/user/josan-app/supabase/rollback/20261224003900_v2_praeferenzen_1224_inverse.sql", "utf8");
const b = await bankStarten({ karte: S + "/karte-prod.tsv", dist: S + "/bank/dist", bauen: false, welt: weltFaelle({}), weltFertig: E.OHNE ? async (db) => { await db.exec(inv); } : null });
const s = await b.sitzung({ drole: E.WER || "chefin", breite: +(E.BREITE || 1440), planspiel: false, skala: 2 }); const p = s.page;
await s.geh("/plan"); await s.geh("/mein_zwilling");
await p.click('[data-anker="zentrale.zwilling.mein_zwilling.stadt"]'); await p.waitForTimeout(15000); await s.ruhig(20000);
const f = p.frames().filter((x) => /stadt\.html/.test(x.url())).pop();
const kn = (t) => f.evaluate((t) => { const e = [...document.querySelectorAll("button,[role=tab],[role=button],summary")].find((x) => (x.innerText || "").replace(/\s+/g, " ").trim().startsWith(t) && x.getBoundingClientRect().width > 0); if (!e) return false; e.scrollIntoView({ block: "center" }); e.click(); return true; }, t);
console.log("Simulation", await kn("Simulation")); await p.waitForTimeout(2500);
let da = false;
for (const t of (E.TABS || "Der beste Plan").split("|")) { console.log(t, await kn(t)); await p.waitForTimeout(3000); da = await f.evaluate(() => !!document.querySelector('[data-dt="vorlieben"]')); console.log("  vorlieben da:", da); if (da) break; }
if (!da) { const t = await f.evaluate(() => [...document.querySelectorAll("button,[role=tab],summary")].filter((x) => x.getBoundingClientRect().width > 0).map((x) => (x.innerText || "").replace(/\s+/g, " ").trim().slice(0, 50)).join(" | ")); console.log(t.slice(0, 3000)); }
else {
  await f.evaluate(() => { const d = document.querySelector('[data-dt="vorlieben"]'); d.open = true; d.querySelector("summary").scrollIntoView({ block: "start" }); }); await p.waitForTimeout(2500); await s.ruhig();
  const txt = () => f.evaluate(() => document.querySelector('[data-dt="vorlieben"]').innerText.replace(/\s+/g, " "));
  console.log("OFFEN:", (await txt()).slice(0, 1200)); await p.screenshot({ path: `${OUT}/vorlieben-${M}-1-offen.png` });
  await f.evaluate(() => { const x = document.querySelector("#vorl-name"); x.value = "XX-UE 100"; x.dispatchEvent(new Event("change", { bubbles: true })); const y = document.querySelector("#vorl-bau"); y.value = "Probeheim Strecke"; y.dispatchEvent(new Event("change", { bubbles: true })); });
  await f.evaluate(() => document.querySelector('[data-do="vorlNeu"]').click()); await p.waitForTimeout(4000); await s.ruhig();
  await f.evaluate(() => { const d = document.querySelector('[data-dt="vorlieben"]'); d.open = true; d.querySelector("summary").scrollIntoView({ block: "start" }); }); await p.waitForTimeout(800);
  console.log("PROBE:", (await txt()).slice(0, 900)); console.log("DO:", await f.evaluate(() => [...document.querySelectorAll('[data-dt="vorlieben"] [data-do]')].map((x) => x.dataset.do + "=" + x.innerText.trim()).join(" | ")));
  await p.screenshot({ path: `${OUT}/vorlieben-${M}-2-probe.png` });
  const merk = await f.evaluate(() => { const x = document.querySelector('[data-dt="vorlieben"] [data-do^="vorlMerk"]'); if (!x) return false; x.click(); return true; }); console.log("merken geklickt:", merk);
  await p.waitForTimeout(5000); await s.ruhig();
  await f.evaluate(() => { const d = document.querySelector('[data-dt="vorlieben"]'); if (d) { d.open = true; d.querySelector("summary").scrollIntoView({ block: "start" }); } }); await p.waitForTimeout(800);
  console.log("GEMERKT:", (await txt()).slice(0, 900)); console.log("DO:", await f.evaluate(() => [...document.querySelectorAll('[data-dt="vorlieben"] [data-do]')].map((x) => x.dataset.do + "=" + x.innerText.trim()).join(" | ")));
  await p.screenshot({ path: `${OUT}/vorlieben-${M}-3-gemerkt.png` });
  console.log("BASIS:", JSON.stringify((await b.db.query("select art, ressource_id, baustelle from public.v2_praeferenzen").catch((e) => ({ rows: e.message }))).rows));
  console.log("SCHREIBEN:", s.schreiben.filter((x) => /praefer/.test(x.pfad)).map((x) => x.pfad + " " + x.body).join(" | "));
}
console.log("http4", [...new Set(s.http4.filter((x) => !/admin-accounts|zurueck_grund/.test(x)))].join(" | ").slice(0, 600));
await s.zu(); await b.zu(); process.exit(0);
