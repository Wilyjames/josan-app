// Z5 · 23.12.2026 — les nombres du menu, tous les profils : chaque pastille avant et après avoir ouvert son écran, et ce que l'écran annonce (app montée, base inventée).
//   BANK_TMP=<dossier> node scripts/c2-vitesse/menue-zahlen.mjs --karte <CLES….tsv> [--dist <build>] [--profile a,b] [--an cle1,cle2]
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, v = null) => { const i = process.argv.indexOf("--" + n); return i < 0 ? v : process.argv[i + 1]; };
const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist") || undefined, an: String(arg("an", "")).split(",").filter(Boolean) });
for (const drole of String(arg("profile", "chefin,einsatzleiter")).split(",")) {
  const s = await bank.sitzung({ drole, breite: 1440, planspiel: false }); await s.page.goto(new URL("/lage", s.page.url()).href); await s.page.waitForTimeout(12000);
  const lesen = () => s.page.evaluate(() => [...document.querySelectorAll("[data-anker^='menue-eintrag-']")].map((x) => [x.dataset.anker.slice(14), (x.querySelector("i.badge") || {}).innerText || null]).filter((x) => x[1]));
  for (const [id, n] of await lesen()) {
    await s.page.evaluate((i) => document.querySelector(`[data-anker='menue-eintrag-${i}']`).click(), id); await s.page.waitForTimeout(3500);
    const danach = (await lesen()).find((x) => x[0] === id), sagt = await s.page.evaluate(() => document.body.innerText.split("\n").map((x) => x.trim()).filter((x) => /^(Was hier ansteht|Offene Aufgaben)/.test(x)).join(" · "));
    console.log(`${drole} · ${id} : menu ${n}, écran ouvert ${danach ? danach[1] : "–"}${sagt ? ` · l'écran : ${sagt}` : ""}`);
  }
  await s.zu();
}
await bank.zu(); process.exit(0);
