// PR-tl-c-01 (M2.p-tl-c) — banc du profil, VERT depuis la prod 32b @59df7dbdb8 (déjà corrigée ; joué build NODE_ENV=production). Entré par m2/zero-pr-tl-c-01-1111 (M2.ouv-profils).
// Texte d'origine : ROUGE VOULU : PR-tl-c-01 — Präsenz-Kontrolle : le champ « Ist bis » garde l'ancienne heure après la correction d'un collègue, et un simple Tab la réécrit par-dessus — à verdir par la correction dans src/modules/durchfuehrung/components/PraesenzKontrolle.jsx (champs l.653-658, istSetzen l.473-511)
// ============================================================
//  PROFILS 1111 · Teamleiter · axe C (collisions) — banc d'ÉCRAN.
//
//  Build de production réel, monde de banc PGlite (toutes les migrations,
//  RLS par compte), deux Chromium : Teamleiter et Einsatzleitung sur la même
//  Präsenz-Kontrolle, le temps réel JOUÉ (signal app_state_signal).
//
//  ① L'Einsatzleitung corrige « Ist bis » d'un Mitarbeiter : 19:02 → 15:20.
//  ② Le temps réel arrive chez le Teamleiter : la colonne Differenz suit,
//     mais le CHAMP montre toujours 19:02 (input non contrôlé, defaultValue).
//  ③ Le Teamleiter, qui n'a rien tapé, traverse la ligne avec Tab : l'app
//     écrit 19:02 (state:ist, state:zeitbefunde, Verlauf, cloche du
//     Mitarbeiter), sans question ni message. La correction est perdue.
//
//  Attendu (Wortlaut (85) « écritures simultanées sans écrasement », (127)
//  §14.3 « ne se perd plus en silence ») : le champ montre 15:20 et une
//  sortie de champ sans frappe n'écrit rien.
//  Sans navigateur dans le conteneur, le banc le dit et se tait.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";

const CHROME = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux64/chrome-headless-shell"].find((p) => p && fs.existsSync(p));   // M2 12.11 : CHROME_PATH d abord, sinon le headless-shell ; plus jamais le chrome complet (qui appelle Google)
const NAME = "Dorian Hellmann", KEY = "09.11-15.11.26_0_0_0", UHR = "2026-11-10T09:00:00+01:00";
let w = null, tl = null, el = null, menue = null;
const feld = (s, f) => s.page.locator(`div:has(> .pkx-name b:text-is("${NAME}"))`).first().locator(`input[aria-label="Ist ${f}"]`);
const istBis = async () => ((await w.kv("state:ist")).wert[KEY] || {}).bis;

beforeAll(async () => {
  if (!CHROME) return;
  const lib = await import("../../../scripts/zero-pr-1111/tl-c-lib.mjs");
  menue = lib.menue; w = await lib.weltStarten();
  // 18.11.2026 : horloge figée dans la semaine du monde (KEY 09.11-15.11.26), comme pr-tl-c-02-03 (rouge depuis le 16.11).
  tl = await w.sitzung("teamleiter", { viewport: { width: 1440, height: 900 }, uhr: UHR });
  el = await w.sitzung("einsatzleiter", { viewport: { width: 1440, height: 900 }, uhr: UHR });
  for (const s of [tl, el]) { await menue(s.page, "Durchführung"); await s.page.waitForSelector(".pkx-name", { timeout: 30000 }); await s.page.waitForTimeout(800); }
  // ① la correction de l'Einsatzleitung
  await feld(el, "bis").fill("15:20"); await feld(el, "bis").blur();
  await el.page.waitForTimeout(5000);   // ② le signal temps réel est parti et a été lu
}, 420000);
afterAll(async () => { if (w) await w.schliessen(); });
const ohne = () => { if (!w) { console.warn("[profils-1111 tl-c] übersprungen: kein Chromium im Container"); return true; } return false; };

describe("PR-tl-c-01 · Präsenz-Kontrolle : Ist-Zeit d'un collègue reçue par le temps réel", () => {
  it("témoin : la correction de l'Einsatzleitung est en base (15:20)", async () => {
    if (ohne()) return;
    expect(await istBis()).toBe("15:20");
  });
  it("le champ du Teamleiter montre l'heure corrigée (pas l'ancienne)", async () => {
    if (ohne()) return;
    expect(await feld(tl, "bis").inputValue(), "le champ garde l'heure d'avant la correction du collègue").toBe("15:20");
  });
  it("traverser la ligne avec Tab, sans rien taper, n'écrit rien et ne défait pas la correction", async () => {
    if (ohne()) return;
    const t0 = Date.now();
    await feld(tl, "von").focus(); await tl.page.keyboard.press("Tab"); await tl.page.keyboard.press("Tab");
    await tl.page.waitForTimeout(4000);
    const geschrieben = tl.schreibungen(t0, /state:(ist|zeitbefunde|notifv2)/).map((e) => e.key);
    expect(geschrieben, "une sortie de champ sans frappe a écrit").toEqual([]);
    expect(await istBis(), "la correction du collègue est défaite en silence").toBe("15:20");
  });
});
