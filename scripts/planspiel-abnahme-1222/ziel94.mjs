// C2-PLAN-EINSTELLEN · AU-9.4, 9.6, 9.8, 6.14 — « Ich will die Bestätigungen früher », sans aide, dans l'app montée (base inventée). N'accepte rien.
// node scripts/planspiel-abnahme-1222/ziel94.mjs <CLES….tsv> <dossier captures>
import { bankStarten } from "./bank.mjs";
import { SCHLUESSEL_1222 } from "./schluessel.mjs";
const [karte, aus] = process.argv.slice(2), bank = await bankStarten({ karte, an: SCHLUESSEL_1222 }); let schlecht = 0;
for (const [breite, drole] of [[1440, "chefin"], [390, "chefin"], [390, "fuhrpark"]]) {
  const s = await bank.sitzung({ drole, breite }), p = s.page, sag = (...x) => console.log(breite, drole, ...x); if (s.griff) { sag("GRIFF", s.griff); schlecht++; continue; }
  const k = async (l) => { await (breite < 600 ? l.tap({ timeout: 10000 }) : l.click({ timeout: 10000 })); }, t = async (l) => (await l.innerText()).replace(/\n+/g, " | ");
  const teil = async (name, f) => { try { await f(); } catch (e) { schlecht++; sag(name, "FEHLER", String(e.message).slice(0, 700)); await s.bild(`${aus}/ziel94-${name}-${drole}-${breite}-fehler.jpg`).catch(() => {}); } };
  await s.ruhig(20000); await p.waitForTimeout(4000); await p.evaluate(() => document.querySelector(".pl-seite, .ps1215").scrollIntoView({ block: "center" })); await p.waitForTimeout(1200);
  await teil("ziele", async () => { await k(p.locator('.pl-fragen button[data-frage="stellen"]')); await p.locator(".e22-ziele").waitFor({ timeout: 20000 }); await s.ruhig(8000); sag("Ziele:", await t(p.locator(".e22-ziele"))); await s.bild(`${aus}/ziel94-ziele-${drole}-${breite}.jpg`); });
  if (drole !== "chefin") { await s.zu(); continue; }
  await teil("ziel", async () => { await k(p.locator('[data-e22-ziel="ziel.g3"]')); await p.locator(".e22-wege").waitFor({ timeout: 40000 }); sag("Ziel g3:", (await t(p.locator(".e22-ziel"))).slice(0, 1200)); await s.bild(`${aus}/ziel94-ziel-${breite}.jpg`);
    const nr = await p.locator(".e22-wege > li").evaluateAll((l) => l.map((x) => x.dataset.e22Weg)); sag("die ersten drei:", nr.join(", ")); const w = p.locator('[data-e22-weg^="frist."]').first(); await k(w.getByRole("button", { name: /Wert wählen|Anderen Wert wählen/ }));
    await k(w.locator("[data-e22-nurfuer]")); await p.waitForTimeout(300); sag("Nur für:", await t(w.locator(".e22-nurfuer"))); const kd = w.locator('[data-e22-fuer="kunde"], [data-e22-fuer="projekt"], [data-e22-fuer="profil"]').first(); if (await kd.count()) { await k(kd); await k(w.locator(".e22-namen .e22-wahl").first()); await p.waitForTimeout(300); sag("gewählt:", await t(w.locator(".e22-nurfuer"))); } await w.locator(".e22-nurfuer").evaluate((e) => e.scrollIntoView({ block: "center" })); await p.waitForTimeout(900); await s.bild(`${aus}/ziel94-nurfuer-${breite}.jpg`); });
  await teil("darf", async () => { await k(p.getByText("← Alle Ziele")); await k(p.getByRole("tab", { name: "Was der Zwilling darf" })); await k(p.locator(".e22-wahl").first()); await p.waitForTimeout(300); sag("Darf:", (await t(p.locator(".e22-inhalt"))).slice(0, 1300)); await s.bild(`${aus}/ziel94-darf-${breite}.jpg`); });
  await teil("liste", async () => { const d = p.locator('.pl-frage details.e22-alle'); await k(d.locator("summary").first()); await p.waitForTimeout(500); let zu = 0; for (let n = 0; n < 12; n++) { await p.evaluate(() => window.PL.ruf("stand")); await p.waitForTimeout(700); if (!await p.locator(".pl-frage details.e22-alle").evaluate((e) => e.open)) zu++; } sag("Alle Einstellungen: nach 12 Neuzeichnungen zu:", zu); if (zu) schlecht++; });
  await teil("haende", async () => { await p.evaluate(() => window.PL_SEITE.oeffne("org.haende", "stellen")); await p.locator(".pl-blatt .e22-ort").waitFor({ timeout: 10000 }); sag("Hände:", (await t(p.locator(".pl-blatt .e22-ort"))).slice(0, 300)); });
  sag("Konsole", JSON.stringify(s.konsole.filter((x) => !/Failed to load/.test(x)).map((x) => String(x).slice(0, 300)))); await s.zu();
}
await bank.zu(); process.exit(schlecht ? 1 : 0);
