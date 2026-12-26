import fs from "fs";
const { bankStarten } = await import(`${process.cwd()}/scripts/planspiel-abnahme-1222/bank.mjs`);
let DB, P; const hol = async (k, l) => { const x = (await DB.query("select value from public.app_state where key=$1", [k])).rows[0]; return x ? (typeof x.value === "string" ? JSON.parse(x.value) : x.value) : l; };
const bank = await bankStarten({ karte: process.env.KARTE, an: ["josan:zwilling_eins_1223", ...(process.env.AN || "").split(",").filter(Boolean)], welt: async (db) => { DB = db; const sd = await hol("app:stammdaten", {}); P = sd.mitarbeiter.filter((m) => m && m.aktiv !== false);
  if (process.env.WELT) await (await import(process.env.WELT)).default({ db, hol, P, sd }); return "ok"; } });
const s = await bank.sitzung({ drole: process.env.DROLE || "verwaltung", breite: 1440, hoehe: 900, planspiel: false }); await s.geh("/assistent"); await s.ruhig(15000, 900);
const feld = () => s.page.locator('[data-anker="assistent.feld"] textarea, [data-anker="assistent.feld"] input:not([type="checkbox"]):not([type="search"])').first();
const seite = () => s.page.evaluate(() => (document.querySelector(".shell .content") || document.body).innerText);
const F = fs.readFileSync(process.env.FRAGEN, "utf8").split("\n").filter(Boolean).map((q) => q.replace(/Max Muster/g, P[0].name).replace(/Beispiel Ben/g, P[1].name).replace(/Anna Musterfrau/g, P[2].name));
for (const q of F) { const wort = q.trim().split(/\s+/).slice(-1)[0]; await feld().fill(q); await feld().press("Enter"); const t0 = Date.now(); let r = "", alt = null, still = 0;
  for (;;) { await s.page.waitForTimeout(300); const g = (await seite()).replace(/\s+/g, " "); const k = g.lastIndexOf(wort + " "); r = g.slice(k < 0 ? -500 : k); still = r === alt ? still + 1 : 0; alt = r; if (Date.now() - t0 > 12000 || (Date.now() - t0 > 2500 && still > 5 && !/wird gelesen|Ich schaue in/.test(r))) break; }
  const nein = s.page.locator('[data-anker^="assistent.befehl.nein"]').last(); if (await nein.isVisible().catch(() => false)) { await nein.click().catch(() => {}); await s.page.waitForTimeout(400); }
  console.log("FRAGE " + q + "\n   " + r.split("Was fehlt für meine Schicht")[0].replace(/War das hilfreich.*/, "").slice(0, 400)); }
console.log("HTTP", s.http4.slice(0, 6)); if (process.env.BILD) await s.page.screenshot({ path: process.env.BILD }); await s.zu(); await bank.zu(); process.exit(0);
