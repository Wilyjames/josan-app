// Z5-SERVER · 23.12.2026 — clé perf:start_motoren_1223 : aucun surveillant ne se perd, et tous sont partis dans la première minute (app montée, base inventée).
//   BANK_TMP=<dossier> node scripts/app-start-1223/motoren-spur.mjs --karte <CLES….tsv> [--profile chefin,einsatzleiter] [--dist <build>] [--sek 60]
// Pour chaque profil, deux mondes neufs (clé AUS, clé AN), la Lage ouverte sans rien toucher. Comparé à la fin : les cloches posées et les faits du Zwilling écrits par les assistants.
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, v = null) => { const i = process.argv.indexOf("--" + n); return i < 0 ? v : process.argv[i + 1]; }, SEK = +arg("sek", 60); let rot = 0;
const lauf = async (drole, an) => {
  const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist") || undefined, an: ["perf:start_lesen_1223", ...(an ? ["perf:start_motoren_1223"] : [])] }), s = await bank.sitzung({ drole, breite: 1440, planspiel: false }), rufe = []; let t0 = Date.now();
  s.page.on("request", (r) => { const u = new URL(r.url()); if (/zwilling_fakten_melden|zwilling_glocke_ziele|glocke_senden/.test(u.pathname)) rufe.push([Date.now() - t0, u.pathname.split("/").pop(), (r.postData() || "").slice(0, 90)]); });
  t0 = Date.now(); await s.page.goto(new URL("/lage", s.page.url()).href); await s.page.waitForTimeout(SEK * 1000);
  await bank.db.query("select set_config('request.jwt.claims', '', false)");
  const q = async (sql) => (await bank.db.query(sql)).rows.map((r) => Object.values(r).join(" · ").replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f-]{22}/g, "‹id›")).sort();   // les ids de documents sont tirés au sort par monde (24.12 : un préavis porte l'empreinte d'un tel id ; on compare le cas qu'il annonce)
  const erg = { glocken: [...new Set([...await q("select id from public.notifications"), ...((x) => (typeof x === "string" ? JSON.parse(x) : x) || [])(((await bank.db.query("select value from public.app_state where key = 'state:notifv2'")).rows[0] || {}).value).map((n) => n.id)])].sort(), fakten: await q("select distinct quelle, herkunft, case when id like 'vorwarnung:%' then 'vorwarnung:' || coalesce(daten ->> 'quelle_fakt', titel) else id end as id from public.zwilling_fakten order by 1,2,3"), letzter: Math.max(0, ...rufe.filter((r) => /assistent|glocke/.test(r[1] + r[2])).map((r) => r[0])) };
  await s.zu(); await bank.zu(); return erg;
};
for (const drole of String(arg("profile", "chefin,einsatzleiter")).split(",")) {
  const aus = await lauf(drole, false), an = await lauf(drole, true);
  for (const k of ["glocken", "fakten"]) { const fehlt = aus[k].filter((x) => !an[k].includes(x)), mehr = an[k].filter((x) => !aus[k].includes(x)); if (fehlt.length || mehr.length) rot++; console.log(`${drole} · ${k} : AUS ${aus[k].length}, AN ${an[k].length}${fehlt.length ? " · manque : " + fehlt.join(" | ").slice(0, 400) : ""}${mehr.length ? " · en plus : " + mehr.join(" | ").slice(0, 400) : ""}`); }
  console.log(`${drole} · dernier appel des surveillants : AUS ${aus.letzter} ms, AN ${an.letzter} ms`);
}
console.log(rot ? "ROUGE" : "vert"); process.exit(rot ? 1 : 0);
