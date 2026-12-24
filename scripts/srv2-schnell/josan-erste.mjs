// SRV2-SCHNELL (24.12.2026) — la PREMIÈRE réponse de Josan sur la ville, dans l'app montée (base inventée, aucun réseau) : quand quelque chose de vrai se voit, et quand la réponse fraîche est là.
//   BANK_TMP=<d> node scripts/srv2-schnell/josan-erste.mjs --karte <CLES.tsv> [--dist d] [--weg 60] [--faelle leer,gelegt] [--an cles] [--ohne cles] [--frage "…|…"] [--profil chefin] [--ruhe ms avant la question] [--alt minutes : l'âge de la lecture gardée]
//  weg : le temps d'aller-retour ajouté à chaque demande (ms). leer : ce compte n'a encore aucune lecture gardée ; gelegt : la ville en a rangé une.
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, liste = (n) => (arg(n, "") || "").split(",").filter(Boolean), warte = (ms) => new Promise((r) => setTimeout(r, ms));
const WEG = Number(arg("weg", 60)), fragen = arg("frage", "Wie viele Schichten sind unbesetzt?|Was brennt heute?").split("|"), drole = arg("profil", "chefin");
const VORLAEUFIG = /Ich schaue in den Zwilling|noch nicht gelesen|wird gelesen|^$/;
const bank = await bankStarten({ karte: arg("karte"), an: ["josan:zwilling_eins_1223", "planspiel:fassung_1223", ...liste("an")], ohne: liste("ohne"), dist: arg("dist") });
// Das Bank-PostgREST kennt « daten->>feld » nicht: leer statt 400, sonst fehlen die Fälle nur hier
const fremdRest = async ({ url }) => { await warte(WEG); return /\/notifications\?.*zurueck_grund/.test(decodeURIComponent(url)) ? { status: 200, body: "[]" } : null; };
const legen = async () => {   // wie in der Produktion: das Konto ruht im Büro, die Stadt wird im Voraus gelesen und abgelegt (planspiel:vorbereiten_1224)
  await bank.kartePosen(["josan:zwilling_eins_1223", "planspiel:fassung_1223", ...liste("an"), "planspiel:vorbereiten_1224"], []);
  const s = await bank.sitzung({ drole, planspiel: false, fremdRest }), da = async () => Number((await bank.db.query("select count(*) n from public.planspiel_fassung")).rows[0].n);
  const t = Date.now(); while (!(await da()) && Date.now() - t < 120000) await warte(300);
  console.log(`     die Stadt hat abgelegt: ${await da()} Teile nach ${Date.now() - t} ms`); await warte(1500); await s.zu(); await bank.kartePosen(["josan:zwilling_eins_1223", "planspiel:fassung_1223", ...liste("an")], liste("ohne"));
};
for (const fall of arg("faelle", "leer,gelegt").split(",")) {
  await bank.db.query("delete from public.planspiel_fassung"); if (fall === "gelegt") await legen();
  for (const frage of fragen) {
    if (arg("alt")) await bank.db.query("update public.planspiel_fassung set hinterlegt_am = now() - $1::int * interval '1 minute'", [Number(arg("alt"))]);
    const s = await bank.sitzung({ drole, planspiel: false, fremdRest }), p = s.page; await s.geh("/assistent"); await s.ruhig(15000, 900);
    const feld = p.locator('[data-anker="assistent.feld"] textarea, [data-anker="assistent.feld"] input:not([type="checkbox"]):not([type="search"])').first(); await feld.waitFor({ timeout: 30000 });
    await p.evaluate(() => { window.__lang = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__lang.push(Math.round(e.duration)))).observe({ entryTypes: ["longtask"] });
      window.__sah = []; let alt = null; setInterval(() => { const l = [...document.querySelectorAll(".ja-antwort")].pop(), t = l ? l.innerText.replace(/\s+/g, " ").trim() : ""; if (t !== alt) { alt = t; window.__sah.push([performance.now(), t]); } }, 30); });
    if (arg("ruhe")) await warte(Number(arg("ruhe"))); const n0 = s.rufe.length, t0 = await p.evaluate(() => performance.now()); await feld.fill(frage); await feld.press("Enter");
    const ende = Date.now() + 30000; let sah = []; do { await warte(200); sah = await p.evaluate(() => window.__sah); } while (Date.now() < ende && !/Gelesen \d/.test((sah.at(-1) || [0, ""])[1])); const rufe = s.rufe.slice(n0);
    await warte(300); const echt = sah.filter(([t, x]) => t > t0 && !VORLAEUFIG.test(x) && x !== ""), ms = (x) => (x ? Math.round(x[0] - t0) : null), fertig = echt.find(([, x]) => /Gelesen \d/.test(x)), alt = echt.find(([, x]) => /Stand \d/.test(x));
    console.log(JSON.stringify({ fall, frage, ersteEchte: ms(echt[0]), ausGelegt: ms(alt), frisch: ms(fertig), rufe: rufe.length, laengsteSperre: Math.max(0, ...(await p.evaluate(() => window.__lang))), sperre: (await p.evaluate(() => window.__lang)).reduce((a, b) => a + b, 0) }));
    if (process.argv.includes("--worte")) for (const [t, x] of sah) console.log("     ", Math.round(t - t0), x.slice(0, 220));
    if (process.argv.includes("--rufe")) { const w = {}; for (const [, x, d] of rufe) { const e = w[x] = w[x] || [0, 0]; e[0]++; e[1] += d; } console.log(Object.entries(w).sort((a, b) => b[1][1] - a[1][1]).slice(0, 25).map(([k, [n, d]]) => `      ${n}x ${d} ms ${k}`).join("\n")); }
    if (s.konsole.length) console.log("     Konsole:", s.konsole.slice(0, 3)); await s.zu();
  }
}
await bank.zu(); process.exit(0);
