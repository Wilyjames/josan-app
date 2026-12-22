// ============================================================
//  C2-PS-WENN-EINS · 22.12.2026 — « Wenn? » JOUÉ DANS L'APP MONTÉE (planspiel-abnahme-1222/bank.mjs : build, connexion, base PGlite
//  INVENTÉE, aucune requête hors 127.0.0.1). 05:40 → 05:52 sur le plan lu, puis « Damit weiterrechnen » → Übernehmen → Ja → Rückgängig.
//  Prouve : aucune écriture pendant le jeu ; le Ja change le plan de la base ; Rückgängig le remet.
//  Usage : node scripts/planspiel-wenn-eins-1222/app-lauf.mjs --karte=<CLES-PROD….tsv> --aus=<dossier> [--breite=1440]
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";

const ARG = Object.fromEntries(process.argv.slice(2).map((a) => { const m = /^--([a-z-]+)=(.*)$/.exec(a); return m ? [m[1], m[2]] : [a, true]; }));
const ZIEL = path.resolve(ARG.aus || "app-lauf"), B = Number(ARG.breite || 1440); fs.mkdirSync(ZIEL, { recursive: true });
const bank = await bankStarten({ karte: path.resolve(ARG.karte), an: ["planspiel:wenn_eins_1222", "planspiel:wenn_eins_optionen_1222", "planspiel:wenn_eins_montag_1222", "planspiel:plan_konzept_1222"] });
//  Le contenu du plan vit dans schichten + schicht_zeilen (plan_bloecke n'en a que l'empreinte) ; les horodatages ne comptent pas.
const plan = async (mitGesendet = false) => {
  const aus = {}, gesendet = {};
  for (const t of ["schichten", "schicht_zeilen"]) {
    const l = (await bank.db.query(`select to_jsonb(x) as z from public.${t} x`)).rows.map(({ z }) => { const { version, updated_at, created_at, geaendert_am, ...rest } = z; if (Array.isArray(rest.roh)) { gesendet[rest.source_key || rest.id] = rest.roh.slice(14, 18); rest.roh = rest.roh.slice(0, 14); } return rest; });   // roh 14–17 = was schon gesendet ist: eine Nachricht nimmt niemand zurück
    if (!l.length) throw new Error(`${t} leer: der Vergleich würde nichts beweisen`);
    aus[t] = Object.fromEntries(l.map((z) => [z.source_key || z.id, z]).sort(([x], [y]) => (x < y ? -1 : 1)));
  }
  if (mitGesendet) aus.gesendet = gesendet;
  return JSON.stringify(aus);
};
const tief = (a, b, w = "", out = []) => { if (JSON.stringify(a) === JSON.stringify(b)) return out; if (a && b && typeof a === "object" && typeof b === "object") { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) tief(a[k], b[k], `${w}.${k}`, out); return out; } out.push(`${w}: ${JSON.stringify(a)} → ${JSON.stringify(b)}`.slice(0, 300)); return out; };
const erg = { breite: B };
try {
  const s = await bank.sitzung({ drole: "chefin", breite: B, skala: Number(ARG.skala || 1) }), p = s.page, bild = (n) => s.bild(path.join(ZIEL, `${n}-${B}.jpg`)).catch((e) => { (erg.ohneBild ||= []).push(n); });
  erg.griff = s.griff || null;
  await p.evaluate(() => window.PL_SEITE.frage("wenn", true));
  await p.waitForSelector("[data-wt-start]", { timeout: 60000 }); await s.ruhig();
  const vorher = await plan(), vorherAlles = await plan(true), n0 = s.schreiben.length;
  erg.schicht = await p.locator('[data-wt-schicht][aria-pressed="true"]').innerText(); await p.locator("[data-wt]").scrollIntoViewIfNeeded(); await bild("1-wahl");
  await p.click("[data-wt-start]"); await p.waitForSelector("[data-wt-weiter]", { timeout: 60000 }); erg.schritte = [];
  for (let i = 1; i <= 8; i += 1) { erg.schritte.push((await p.locator("[data-wt] [role=status]").innerText()).replace(/\s+/g, " ")); await bild(`2-schritt-${i}`); const w = p.locator("[data-wt-weiter]"); if (!(await w.count())) break; await w.click(); await p.waitForTimeout(200); }
  if (await p.locator("[data-wt-uebernehmen]").count()) {
    await p.click("[data-wt-uebernehmen]"); await p.waitForSelector("[data-wh-start], [data-wh-grund]", { timeout: 120000 }); await p.waitForTimeout(500); await s.ruhig();
    erg.karten = (await p.locator("[data-wo]").innerText()).replace(/\s+/g, " ").slice(0, 900);
    erg.angebot = (await p.locator("[data-wh], [data-wh-grund]").first().innerText()).replace(/\s+/g, " ");
    await p.locator("[data-wh], [data-wh-grund]").first().scrollIntoViewIfNeeded(); await bild("3-angebot");
    erg.schreibenImSpiel = s.schreiben.slice(n0).map((x) => `${x.methode} ${x.pfad}`);
    erg.planGleichImSpiel = (await plan(true)) === vorherAlles;
    await p.click("[data-wh-start]"); await p.waitForSelector('[data-hand="liste"]', { timeout: 60000 }); await s.ruhig(); erg.liste = (await p.locator("[data-wh-hand]").innerText()).replace(/\s+/g, " "); await p.locator("[data-wh-hand]").scrollIntoViewIfNeeded(); await bild("4-liste");
    await p.click("[data-hand-ja]"); await p.waitForSelector('[role="dialog"] button:text-matches("^Ohne diese"), [data-hand="ganz"], [data-hand="teilweise"], [data-hand="nichts"]', { timeout: 60000 }).catch(() => {}); await p.waitForTimeout(500); erg.nachJa = await p.evaluate(() => [...document.querySelectorAll('[role="dialog"], [role="alertdialog"], .modal, dialog')].filter((e) => e.getClientRects().length).map((e) => e.innerText.replace(/\s+/g, " ").slice(0, 400))); await bild("5a-rueckfrage");
    for (let i = 0; i < 4; i += 1) { const k = p.locator('[role="dialog"] button, [role="alertdialog"] button, .modal button').filter({ hasText: /^(Ohne diese|Ja|Senden|Plan senden|OK|Jetzt senden|Trotzdem senden)/ }).last(); if (await k.count()) { (erg.knoepfe ||= []).push((await k.innerText()).replace(/\s+/g, " ")); await k.click(); await p.waitForTimeout(2500); } else break; }
    await p.waitForSelector('[data-hand="ganz"], [data-hand="teilweise"], [data-hand="nichts"]', { timeout: 60000 }); await s.ruhig();
    erg.ergebnis = await p.locator("[data-hand]").first().getAttribute("data-hand"); erg.ergebnisText = (await p.locator("[data-wh-hand]").innerText()).replace(/\s+/g, " "); await bild("5-erledigt");
    { const N = await plan(); erg.planGeaendert = N !== vorher; erg.nachJaAnders = tief(JSON.parse(vorher), JSON.parse(N)).slice(0, 14); }
    const z = p.locator("[data-wh-hand]").getByRole("button", { name: "Rückgängig", exact: true }).first(); erg.knopfRueck = await z.count();
    if (await z.count()) { const zuvor = await p.locator("[data-wh-hand]").innerText(); await z.click(); await p.waitForFunction((t) => document.querySelector("[data-wh-hand]").innerText !== t && !/Läuft …/.test(document.querySelector("[data-wh-hand]").innerText), zuvor, { timeout: 60000 }).catch(() => {}); { const N = await plan(); erg.planWiederGleich = N === vorher; erg.nachRueckAnders = tief(JSON.parse(vorher), JSON.parse(N)).slice(0, 14); } await s.ruhig(20000); erg.rueck = (await p.locator("[data-wh-hand]").innerText()).replace(/\s+/g, " "); await bild("6-rueckgaengig"); }
  }
  erg.konsole = s.konsole.slice(0, 10); erg.http4 = s.http4.slice(0, 10); erg.fremd = s.fremd;
} catch (e) { erg.fehler = String(e && e.stack || e).slice(0, 800); try { const q = bank.browser.contexts()[0].pages()[0]; await q.screenshot({ path: path.join(ZIEL, `9-fehler-${B}.jpg`), type: "jpeg", quality: 70 }); erg.hand = await q.evaluate(() => (document.querySelector("[data-wh-hand]") || document.body).innerText.replace(/\s+/g, " ").slice(0, 1500)); } catch { /* page fermée */ } }
fs.writeFileSync(path.join(ZIEL, `lauf-${B}.json`), JSON.stringify(erg, null, 1)); console.log(JSON.stringify(erg, null, 1));
await bank.zu(); process.exit(0);
