#!/usr/bin/env node
// M2.p-verw-f — SCÉNARIO Fuhrpark (rôle fuhrpark) : Fahrzeug hinzufügen vide → invalide → valide → doublon,
// Verbrauch-Einstellung invalide, rechargement, relecture en base.
//   node verw-f-fz.mjs [breite] [sortie.json]
import fs from "node:fs";
import { sitzung, ruhe, sql } from "./verw-f-lib.mjs";
const [breite = "390", sortie] = process.argv.slice(2);
const s = await sitzung("fuhrpark", Number(breite));
const { page, reqs } = s;
const log = []; const L = (k, v) => { log.push({ k, v }); console.log(k, typeof v === "string" ? v : JSON.stringify(v)); };
const warte = async (ms = 500) => { await page.waitForTimeout(ms); await ruhe(page, reqs, 5000, 700); };
const toasts = async () => page.evaluate(() => [...document.querySelectorAll(".toast, [role=status], [role=alert]")].map((e) => e.innerText.trim()).filter(Boolean).slice(-3));
const feld = (t) => page.locator("main label", { hasText: t }).first().locator("input, textarea").first();
// la tête de groupe mène au premier écran qui porte un compte (AUDIT-2 G1, voulu) : on vise l'onglet interne.
const zu = async () => { await page.evaluate(() => document.querySelector('nav.side-nav [data-view="fzliste"]').click()); await warte(900);
  await page.evaluate(() => [...document.querySelectorAll("main button")].find((b) => /^Fahrzeugliste/.test(b.innerText.trim())).click()); await warte(900); };
const speichern = async (was) => {
  const r0 = reqs.length;
  await page.getByText("Fahrzeug speichern", { exact: true }).click(); await warte(900);
  L(was, { toasts: await toasts(), schreib: reqs.slice(r0).filter((r) => r.m !== "GET").map((r) => `${r.st} ${r.m} ${r.p.slice(0, 50)}`).slice(0, 4), formOffen: await page.getByText("Fahrzeug speichern", { exact: true }).count() });
};
await zu();
await page.getByText("＋ Fahrzeug hinzufügen", { exact: true }).click(); await warte();
await speichern("leer");
await feld("Kennzeichen").fill("KA-BK 2");
for (const w of ["abc", "-5", "0", "75"]) { await feld("Eigener Verbrauch").fill("").catch(() => {}); await feld("Eigener Verbrauch").pressSequentially(w); L(`verbrauch tippe ${w} → feld`, await feld("Eigener Verbrauch").inputValue()); }
await feld("Eigener Verbrauch").fill("0"); await speichern("verbrauch 0");
if (await page.getByText("Fahrzeug speichern", { exact: true }).count()) { await feld("Eigener Verbrauch").fill("7,5"); await feld("Bezeichnung").fill("VW Caddy Bank"); await speichern("valide"); }
L("liste", (await page.evaluate(() => document.querySelector("main").innerText)).split("\n").filter((z) => /KA-BK|FAHRZEUGE/.test(z)).slice(0, 6));
await page.getByText("＋ Fahrzeug hinzufügen", { exact: true }).click(); await warte();
await feld("Kennzeichen").fill("ka-bk 2"); await speichern("doublon (minuscules)");
if (await page.getByText("Abbrechen", { exact: true }).count()) { await page.getByText("Abbrechen", { exact: true }).first().click(); await warte(); }
await feld("Auto l/100 km").fill("abc"); const r0 = reqs.length; await page.getByText("Verbrauch speichern", { exact: true }).click(); await warte(800);
L("einstellung abc", { toasts: await toasts(), schreib: reqs.slice(r0).filter((r) => r.m !== "GET").map((r) => `${r.st} ${r.m} ${r.p.slice(0, 50)}`).slice(0, 4), wert: await feld("Auto l/100 km").inputValue() });
const db = await sql("select key, (value::text like '%KA-BK 2%') as drin, (value::text ilike '%ka-bk 2%') as d2, length(value::text) n from app_state where value::text ilike '%ka-bk 2%'").catch((e) => String(e));
L("db", db);
await page.reload({ waitUntil: "domcontentloaded" }); await page.waitForTimeout(2500); await ruhe(page, reqs); await zu();
L("nach reload", (await page.evaluate(() => document.querySelector("main").innerText)).split("\n").filter((z) => /KA-BK|ka-bk|FAHRZEUGE|l\/100/.test(z)).slice(0, 8));
const bad = reqs.filter((r) => r.st >= 400); if (bad.length) L("4xx", bad.map((r) => `${r.st} ${r.m} ${r.p} ${r.body.slice(0, 120)}`).slice(0, 6));
if (s.konsole.length) L("konsole", s.konsole.slice(0, 5)); if (s.fehler.length) L("fehler", s.fehler.slice(0, 5));
if (sortie) fs.writeFileSync(sortie, JSON.stringify({ rolle: "fuhrpark", breite: Number(breite), wann: new Date().toISOString(), log }, null, 1));
await s.zu();
