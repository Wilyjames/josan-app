#!/usr/bin/env node
// M2.p-verw-f — SCÉNARIO Mietmaterial (rôle material par défaut) : formulaire vide → invalide → valide, Speichern,
// relecture en base, rechargement, Rückgabe bestätigen, Buchhaltung ; mesure CSS du formulaire.
//   node verw-f-miete.mjs <rolle> <breite> [sortie.json]
import fs from "node:fs";
import { sitzung, ruhe, cssMessen, sql } from "./verw-f-lib.mjs";
const [rolle = "material", breite = "390", sortie] = process.argv.slice(2);
const s = await sitzung(rolle, Number(breite));
const { page, reqs } = s;
const log = []; const L = (k, v) => { log.push({ k, v }); console.log(k, typeof v === "string" ? v : JSON.stringify(v)); };
const warte = async (ms = 500) => { await page.waitForTimeout(ms); await ruhe(page, reqs, 5000, 700); };
const zuMiete = async () => {
  await page.evaluate(() => document.querySelector('nav.side-nav [data-view="material"]').click()); await warte(900);
  await page.getByText("Mietmaterial", { exact: true }).first().click(); await warte(900);
};
await zuMiete();
L("url", page.url());
const neu = page.locator('[data-anker="material-miete-neu"]');
L("neu sichtbar/aktiv", { n: await neu.count(), aktiv: (await neu.count()) ? await neu.isEnabled() : null });
if (await neu.count()) {
  await neu.click(); await warte();
  const form = page.locator('[data-anker="material-miete-formular"]');
  const save = page.locator('[data-anker="material-miete-speichern"]');
  const fehler = async () => (await page.locator('[data-anker="material-miete-formular-fehler"]').count()) ? (await page.locator('[data-anker="material-miete-formular-fehler"]').innerText()) : "";
  L("leer: speichern aktiv ?", await save.isEnabled()); L("leer: fehler", await fehler());
  L("form css", await cssMessen(page).then((m) => ({ ueberlauf: m.ueberlauf, hors: m.horsN, klein: m.kleinN, kleinListe: (m.klein || []).slice(0, 8), z32: m.ziele32N })).catch((e) => String(e)));
  const inp = form.locator("input.inp, .datum-feld input");
  const lbl = async (t) => form.locator("label.lbl", { hasText: t }).first().locator("input").first();
  await (await lbl("Bezeichnung")).fill("Rüttelplatte Bank");
  await (await lbl("Menge")).fill("-2");
  L("menge -2: fehler", await fehler());
  await (await lbl("Menge")).fill("2");
  await (await lbl("Vermieter")).fill("Bank-Verleih");
  await (await lbl("Baustelle")).fill("KARLSRUHE GBF");
  await (await lbl("Beginn der Nutzung")).fill("2026-11-10");
  await (await lbl("Rückgabe geplant")).fill("2026-11-05");
  L("geplant vor beginn: fehler", await fehler()); L("speichern aktiv ?", await save.isEnabled());
  await (await lbl("Rückgabe geplant")).fill("2026-11-20");
  const preis = form.locator("label.lbl", { hasText: /Preis|Tagesmiete|Wochenmiete|Pauschale/ }).locator("input.inp");
  if (await preis.count()) { await preis.last().fill("abc"); L("preis abc: fehler", await fehler()); await preis.last().fill("35,50"); }
  L("valide: fehler", await fehler()); L("valide: speichern aktiv ?", await save.isEnabled());
  const r0 = reqs.length;
  await save.click(); await warte(1500);
  L("nach speichern: requests", reqs.slice(r0).map((r) => `${r.st} ${r.m} ${r.p}`).slice(0, 6));
  L("form noch offen ?", await form.count());
  const text = await page.evaluate(() => document.querySelector("main").innerText);
  L("liste zeigt eintrag ?", /Rüttelplatte Bank/.test(text));
  const db = await sql("select key, length(value::text) as n, (value::text like '%Rüttelplatte Bank%') as drin from app_state where key = 'state:material'").catch((e) => String(e));
  L("db", JSON.stringify(db).slice(0, 300));
  await page.reload({ waitUntil: "domcontentloaded" }); await page.waitForTimeout(2500); await ruhe(page, reqs);
  L("reload url", page.url());
  await zuMiete();
  L("nach reload: eintrag ?", /Rüttelplatte Bank/.test(await page.evaluate(() => document.querySelector("main").innerText)));
  const rk = page.locator('[data-anker="material-miete-rueckgabe"]').first();
  if (await rk.count()) {
    await rk.click(); await warte();
    const best = page.locator('[data-anker="material-miete-rueckgabe-bestaetigen"]');
    L("rückgabe: bestätigen aktiv ?", await best.isEnabled());
    const r1 = reqs.length;
    await best.click(); await warte(800);
    const dlg = page.locator("[role=dialog], [role=alertdialog]").last();
    L("rückgabe: dialog", (await dlg.count()) ? (await dlg.innerText()).replace(/\n+/g, " | ").slice(0, 300) : "kein dialog");
    if (await dlg.count()) { await dlg.getByRole("button", { name: /Rückgabe bestätigen/ }).last().click(); await warte(1500); }
    L("rückgabe: requests", reqs.slice(r1).map((r) => `${r.st} ${r.m} ${r.p} ${r.post.slice(0, 80)}`).slice(0, 8));
    L("rückgabe: toast", await page.evaluate(() => [...document.querySelectorAll(".toast, [role=status], [role=alert]")].map((e) => e.innerText.trim()).filter(Boolean).slice(0, 4)));
    L("rückgabe: panel noch offen ?", await best.count());
    const t2 = await page.evaluate(() => document.querySelector("main").innerText);
    L("nach rückgabe: kennzahl", (t2.match(/\d+ offen · \d+ zurückgegeben/) || [""])[0]);
  }
  await page.locator('[data-anker="material-miete-buchhaltung"]').click().catch(() => {}); await warte();
  L("buchhaltung css", await cssMessen(page).then((m) => ({ ueberlauf: m.ueberlauf, hors: m.horsN, breit: m.breitN ?? m.tabellenN, klein: m.kleinN })).catch((e) => String(e)));
  L("buchhaltung text", (await page.evaluate(() => document.querySelector("main").innerText)).split("\n").filter((z) => /Kaution|€|offen|erstattet/.test(z)).slice(0, 10));
}
const bad = reqs.filter((r) => r.st >= 400); if (bad.length) L("4xx", bad.map((r) => `${r.st} ${r.m} ${r.p} ${r.body.slice(0, 120)}`).slice(0, 6));
if (s.konsole.length) L("konsole", s.konsole.slice(0, 5)); if (s.fehler.length) L("fehler", s.fehler.slice(0, 5));
if (sortie) fs.writeFileSync(sortie, JSON.stringify({ rolle, breite: Number(breite), wann: new Date().toISOString(), log }, null, 1));
await s.zu();
