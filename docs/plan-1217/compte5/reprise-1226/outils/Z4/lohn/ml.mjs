// Mindestlohn und Minijob-Grenze am Schirm : Einstellungen, ändern, Stundenlöhne. Zwei erfundene Sätze liegen darunter.
import fs from "node:fs"; const L = await import("./jwlib.mjs"); const S = process.env.S, basis = L.J.welt(L.W, L.KONTEN, process.env.UHR.slice(0, 10)), A = S + "/lohnz/ml"; fs.mkdirSync(A, { recursive: true });
const welt = async (db) => { const r = await basis(db); const z = await L.J.holen(db, "state:lohnsaetze", {}); z.loehne["jw-a"].std = 13; z.loehne["jw-c"].std = 14; z.loehne["jw-j"].std = 14; await L.J.setzen(db, "state:lohnsaetze", z); await L.J.spiegeln(db); return r; };
const bank = await L.start({ welt }); const breite = +(process.env.BREITE || 1440); const s = await L.lohn(bank, { breite }); const p = s.page;
const bild = (n) => p.screenshot({ path: `${A}/${n}-${breite}.png` });
await p.locator('button', { hasText: /^Einstellungen$/ }).first().click(); await s.ruhig(12000, 1200);
const zeile = (id) => p.locator(`tr[data-einstellung="${id}"]`); for (const id of ["F1-minijob", "F2-mindestlohn"]) console.log(id, (await zeile(id).innerText()).replace(/\s+/g, " "));
await zeile("F2-mindestlohn").scrollIntoViewIfNeeded(); await p.waitForTimeout(500); await bild("einstellungen");
await zeile("F2-mindestlohn").locator("button", { hasText: "Ändern" }).click(); const f = zeile("F2-mindestlohn").locator("xpath=following-sibling::tr[1]");
await f.locator('input[aria-label="Neuer Wert"]').fill("15"); await f.locator('input[type=month]').fill("2027-02"); await f.locator('input[aria-label="Grund"]').fill("Probe"); await f.locator("button", { hasText: "Vorschau" }).click(); await p.waitForTimeout(2500); await f.locator("input[type=checkbox]").check(); console.log("Formular", (await f.innerText()).replace(/\s+/g, " ")); await bild("aendern");
await f.locator("button", { hasText: "Speichern" }).click(); await s.ruhig(12000, 1200); await p.waitForTimeout(800); console.log("gespeichert", JSON.stringify(await L.J.holen(bank.db, "state:lohneinstellungen", null)));
await s.geh("/loehne"); await s.ruhig(15000, 1500); await p.waitForTimeout(1500); for (let i = 0; i < 12 && !(await p.locator('[data-testid="unter-mindestlohn"]').count()); i++) { await p.mouse.wheel(0, 900); await p.waitForTimeout(500); }
const h = p.locator('[data-testid="unter-mindestlohn"]'); console.log("Hinweise", await h.allInnerTexts()); if (await h.count()) { await h.first().scrollIntoViewIfNeeded(); await p.waitForTimeout(700); } await bild("stundenloehne");
console.log(s.http4, s.konsole.slice(0, 5)); await bank.zu(); process.exit(0);
