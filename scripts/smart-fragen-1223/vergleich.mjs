// Lage et Josan côte à côte, une visite neuve par profil
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const paare = process.argv[2].split(";").map((x) => x.split("="));
const bank = await bankStarten({ dist: process.env.DIST, bauen: false, karte: process.env.KARTE, an: (process.env.AN || "").split(",").filter(Boolean) });
for (const [drole, frage] of paare) { const s = await bank.sitzung({ drole, breite: 360, hoehe: 780, planspiel: false });
  try { const josan = async () => { await s.geh("/assistent"); await s.ruhig(15000, 900); const feld = s.page.locator('[data-anker="assistent.feld"] textarea, [data-anker="assistent.feld"] input:not([type="checkbox"]):not([type="search"])').first(); await feld.fill(frage); await feld.press("Enter"); const l = []; let alt = ""; const t0 = Date.now(); while (Date.now() - t0 < 14000) { await s.page.waitForTimeout(300); const r = await s.page.evaluate(() => { const l = [...document.querySelectorAll(".ja-antwort")].pop(); return l ? l.innerText.replace(/\s+/g, " ").slice(14, 330) : ""; }); if (r !== alt) { l.push([Date.now() - t0, r]); alt = r; } } return l; };
    for (const x of await josan()) console.log(">>", drole, "vor der Lage", x[0], x[1]);
    await s.geh("/lage"); await s.ruhig(20000, 1500); await s.page.waitForTimeout(6000); const t = await s.page.evaluate(() => (document.querySelector("main") || document.body).innerText.split("\n").filter((x) => /Rechnung|Fahrzeug|Rechte|Schritt|ausgesch|abgerufen|Budget/.test(x)).slice(0, 14)); console.log("LAGE", drole, JSON.stringify(t));
    for (const x of await josan()) console.log(">>", drole, "nach der Lage", x[0], x[1]);
  } catch (e) { console.log("fehler", drole, String(e).slice(0, 200)); } await s.zu(); }
await bank.zu();
