// Z5 · 23.12.2026 — fix:vorwarnung_eine_zeile_1223 : ce que le menu et la Lage comptent, par profil, dans les deux ordres possibles (app montée, base inventée, un monde neuf par passage).
//   BANK_TMP=<dossier> node scripts/c2-vitesse/vorwarnung-zaehlen.mjs --karte <CLES….tsv> [--dist <build>] [--profile a,b]
// « vor » : le préavis arrive au serveur avant les cas (les cas sont retardés) ; « nach » : après. Juste = le même nombre dans les deux ordres.
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, v = null) => { const i = process.argv.indexOf("--" + n); return i < 0 ? v : process.argv[i + 1]; }, K = "fix:vorwarnung_eine_zeile_1223";
const lauf = async (drole, an, ordnung) => {
  const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist") || undefined, an: an ? [K] : [] }), s = await bank.sitzung({ drole, breite: 1440, planspiel: false });
  await bank.db.query("select set_config('request.jwt.claims', '', false)"); await bank.db.query("truncate public.zwilling_fakten cascade");   // la connexion a déjà publié : on repart de zéro
  const spaet = ordnung === "vor" ? /zwilling_fakten_melden/ : /zwilling_vorwarnung_melden/;
  await s.page.route((u) => spaet.test(u.pathname), async (r) => { await new Promise((x) => setTimeout(x, 2500)); await r.fallback(); });
  await s.page.goto(new URL("/lage", s.page.url()).href); await s.page.waitForTimeout(12000);
  await s.page.evaluate(() => document.dispatchEvent(new Event("visibilitychange"))); await s.page.waitForTimeout(4000);   // retour sur l'onglet : la file est relue
  const z = await s.page.evaluate(() => { const t = document.body.innerText; return { menue: [...document.querySelectorAll("[data-anker^='menue-eintrag-']")].map((x) => [x.dataset.anker.slice(14), (x.innerText.match(/(\d+)\s*$/) || [])[1]]).filter((x) => x[1]).map((x) => x.join(" ")).join(", "), lage: (t.match(/Bei dir (\d+) F/) || [])[1] || "–", punkte: (t.match(/noch (\d+) Punkte?/) || [])[1] || "–", aufgaben: (t.match(/Offene Aufgaben: (\d+)/) || [])[1] || "–", fristZeilen: (t.match(/Frist (heute|morgen): /g) || []).length }; });
  await bank.db.query("select set_config('request.jwt.claims', '', false)"); z.vorw = +(await bank.db.query("select count(*) n from public.zwilling_fakten where id like 'vorwarnung:%' and offen")).rows[0].n; z.offen = +(await bank.db.query("select count(*) n from public.zwilling_fakten where offen")).rows[0].n;
  await s.zu(); await bank.zu(); return z;
};
let rot = 0; for (const drole of String(arg("profile", "einsatzleiter")).split(",")) {
  const e = {}; for (const an of [false, true]) for (const o of ["vor", "nach"]) e[(an ? "AN" : "AUS") + " " + o] = await lauf(drole, an, o);
  for (const [k, z] of Object.entries(e)) console.log(`${drole} · ${k} : Lage ${z.lage}, Liste ${z.punkte}, Aufgaben ${z.aufgaben}, « Frist … » ${z.fristZeilen}, menu [${z.menue}], serveur ${z.offen} dont préavis ${z.vorw}`);
  const n = (z) => [z.lage, z.punkte, z.aufgaben, z.menue].join("|"), gleich = n(e["AN vor"]) === n(e["AN nach"]); if (!gleich) rot++; console.log(`${drole} : AUS ${n(e["AUS vor"]) === n(e["AUS nach"]) ? "même nombre" : "nombre qui dépend de l'ordre"}, AN ${gleich ? "même nombre" : "ROUGE"}`);
}
process.exit(rot ? 1 : 0);
