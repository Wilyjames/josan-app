// MA-NACHWEISE · 23.12.2026 — le tour du téléphone du Mitarbeiter sur l'app montée (monde INVENTÉ, aucune vraie base).
// Usage : node scripts/ma-nachweise-1223/rundgang.mjs --karte <CLES-PROD….tsv> --aus <dossier> [--an clé,clé] [--dist <build>] [--lent] [--dunkel]
import fs from "node:fs"; import path from "node:path";
const PWD0 = process.env.PWD; const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : (process.argv[i + 1] || "").startsWith("--") || !process.argv[i + 1] ? true : process.argv[i + 1]; };
const AUS = path.resolve(PWD0, arg("aus", "/tmp/ma-telefon")), KARTE = path.resolve(PWD0, arg("karte")), DIST = arg("dist") && path.resolve(PWD0, arg("dist"));
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs");
fs.mkdirSync(AUS, { recursive: true });
const bank = await bankStarten({ karte: KARTE, dist: DIST, an: String(arg("an", "")).split(",").filter(Boolean) });
const s = await bank.sitzung({ drole: "mitarbeiter", breite: 360, hoehe: 780, planspiel: false, dunkel: !!arg("dunkel") }); const p = s.page;
if (arg("lent")) { const c = await s.ctx.newCDPSession(p); await c.send("Emulation.setCPUThrottlingRate", { rate: 4 }); }
const tab = []; const TABS = ["heute", "plan", "stunden", "chat", "tank", "material", "antr", "profil"];
for (const t of TABS) { s.konsole.length = 0; s.http4.length = 0; const t0 = Date.now(); await s.geh("/ma/" + t); const ms = Date.now() - t0;
  await s.bild(path.join(AUS, t + ".jpg")); const h = await p.evaluate(() => [scrollY, document.documentElement.scrollHeight, document.documentElement.scrollWidth, location.pathname]);
  await s.bild(path.join(AUS, t + "-ganz.jpg"), { fullPage: true });
  fs.writeFileSync(path.join(AUS, t + ".txt"), await s.text("body"));
  tab.push({ t, ms, h, konsole: [...s.konsole], http4: [...s.http4] }); }
fs.writeFileSync(path.join(AUS, "tab.json"), JSON.stringify({ zeiten: s.zeiten, tab }, null, 1)); console.log(JSON.stringify({ zeiten: s.zeiten, tab }, null, 1));
await bank.zu(); process.exit(0);
