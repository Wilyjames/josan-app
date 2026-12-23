import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const S = process.argv[2]; const bank = await bankStarten({ dist: process.env.DIST, bauen: false, karte: process.env.KARTE, an: process.env.AN.split(",") });
for (const [drole, frage] of [["fahrgemeinschaft", "Wer fährt morgen?"], ["material", "Welche Fahrzeuge sind frei?"], ["statistiker", "Welche Projekte laufen?"], ["statistiker", "Welche Rechnung ist überfällig?"]]) { const s = await bank.sitzung({ drole, breite: 360, hoehe: 780, planspiel: false });
  await s.geh("/assistent"); await s.ruhig(15000, 900); const feld = s.page.locator('[data-anker="assistent.feld"] textarea, [data-anker="assistent.feld"] input:not([type="checkbox"]):not([type="search"])').first(); await feld.fill(frage); await feld.press("Enter"); await s.page.waitForTimeout(5000);
  const k = s.page.locator(".ja-antwort").last().getByText(/^(Warum\?|Woher\?)/).first(); const da = await k.count(); if (da) { await k.click(); await s.page.waitForTimeout(700); }
  console.log(">>", drole, frage, da, await s.page.evaluate(() => { const e = document.querySelector('[data-anker="herkunft.woher"]'); const p = e && (e.closest('[role="dialog"]') || e.parentElement); return p ? p.innerText.replace(/\s+/g, " ").slice(0, 600) : "kein Feld"; })); await s.bild(`${S}/b2/warum-${drole}.jpg`); await s.zu(); }
await bank.zu();
