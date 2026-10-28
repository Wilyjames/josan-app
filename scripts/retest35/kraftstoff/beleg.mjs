// Rolle mitarbeiter (m07), Telefon 390: Tankbeleg zur RETEST35-Anfrage einreichen. Bild: argv[2].
import { oeffnen, text, SHOTS } from "./lib.mjs";
const s = await oeffnen("mitarbeiter", "telefon", { mail: "p-vt2609-m07@josan-test.invalid" });
const p = s.page;
const klick = async (t) => { const l = p.getByText(t).last(); await l.click({ timeout: 5000 }).catch(() => l.evaluate((e) => e.click())); await p.waitForTimeout(2000); };
await klick("Anträge"); await klick("Kraftstoff"); await p.waitForTimeout(3000);
const karte = p.locator("div").filter({ hasText: "RETEST35 Bestätigung" }).filter({ has: p.getByRole("button", { name: "Beleg senden" }) }).last();
console.log("karten", await p.locator("div").filter({ hasText: "RETEST35 Bestätigung" }).filter({ has: p.getByRole("button", { name: "Beleg senden" }) }).count());
await karte.locator('input[type=file]').setInputFiles(process.argv[2]);
await p.waitForTimeout(12000);   // OCR
const km = karte.locator('input[placeholder="km-Stand (Tacho)"]'); if (await km.count()) await km.fill("123456");
const bet = karte.locator('input.kf-betrag'); if (!(await bet.inputValue())) await bet.fill("79.83");
const tr = karte.locator('input[placeholder^="Tatsächliche Fahrtstrecke"]'); if (await tr.count()) await tr.fill("RETEST35 Tankbeleg Kreislauf 2");
console.log("BAUSTELLEN-HAKEN", JSON.stringify(await karte.locator('label.chk').evaluateAll((ls) => ls.map((l) => [l.innerText.trim(), l.querySelector("input")?.checked]))));
console.log("BETRAG", await bet.inputValue(), "| OCR", (await karte.innerText()).match(/Erkannt:[^\n]*/)?.[0] || "-");
await karte.scrollIntoViewIfNeeded();
await p.screenshot({ path: `${SHOTS}/k2-07-ma-telefon-beleg-vor-senden.png` });
const marke = s.schreib.length;
await karte.getByRole("button", { name: "Beleg senden" }).evaluate((e) => e.click());
await p.waitForTimeout(20000);
console.log("SCHREIB", JSON.stringify(s.schreib.slice(marke).map((x) => [x.m, x.pfad.slice(0, 80), x.status])));
await p.screenshot({ path: `${SHOTS}/k2-08-ma-telefon-beleg-nach-senden.png` });
const t = await text(p, 99999); const i = t.indexOf("RETEST35 Bestätigung"); console.log(t.slice(i - 200, i + 700));
console.log("pageerror", s.fehler.length, s.fehler.slice(0, 3));
await s.browser.close();
