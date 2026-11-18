// PR-tl-c-02 (M2.p-tl-c) — banc du profil, VERT depuis la prod 32b @59df7dbdb8 (déjà corrigée ; joué build NODE_ENV=production). Entré par m2/zero-pr-tl-c-02-1111 (M2.ouv-profils).
// Texte d'origine : ROUGE VOULU : PR-tl-c-02 (présence d'un collègue écrasée pendant que la boîte « Abwesenheit festhalten » est ouverte, sans un mot) et PR-tl-c-03 (Zeiterfassung : la frappe en cours effacée par le temps réel) — à verdir par la correction dans src/modules/durchfuehrung/components/PraesenzKontrolle.jsx (anwesenSetzen l.529-560) et src/modules/zeitbefund/components/Zeiterfassung.jsx (état dérivé l.1098-1104)
// ============================================================
//  PROFILS 1111 · Teamleiter · axe C — banc d'ÉCRAN, temps réel VIVANT.
//  Build de prod, monde PGlite (RLS), deux Chromium (Teamleiter, Einsatzleitung)
//  sur Kommunikation › Durchführung.
//
//  PR-tl-c-02 : l'Einsatzleitung touche « 🔴 abwesend » pour une personne, la
//    boîte « Abwesenheit festhalten — Grund ist Pflicht » s'ouvre ; pendant
//    qu'elle tape le motif, le Teamleiter pose « 🟢 anwesend » (le temps réel
//    arrive). Elle valide : l'absence remplace la présence, aucun message,
//    et le Verlauf note « vorher » vide. Attendu (Wortlaut (85), (127) §14.3 ;
//    même règle que P051-F4 pour la Durchführung) : à la validation, l'écran dit
//    que la personne a été déclarée anwesend entre-temps et redemande.
//  PR-tl-c-03 : Zeiterfassung, le Teamleiter tape « 16:00 » dans Ist bis (pas
//    encore « Speichern ») ; l'Einsatzleitung enregistre 15:45 pour la même ligne ;
//    le temps réel arrive : le champ du Teamleiter montre 15:45, sa frappe a
//    disparu, « Speichern » est grisé, aucun mot. Attendu : la frappe reste,
//    et l'écran dit que la valeur a changé entre-temps.
//  Sans navigateur dans le conteneur, le banc le dit et se tait.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";

const CHROME = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux64/chrome-headless-shell"].find((p) => p && fs.existsSync(p));   // M2 12.11 : CHROME_PATH d abord, sinon le headless-shell ; plus jamais le chrome complet (qui appelle Google)
const NAME = "Dorian Hellmann", KEY = "09.11-15.11.26_0_0_0", UHR = "2026-11-10T09:00:00+01:00";
let w = null, tl = null, el = null, lib = null;
const ohne = () => { if (!w) { console.warn("[profils-1111 tl-c] übersprungen: kein Chromium im Container"); return true; } return false; };
const pkZeile = (s) => s.page.locator(`div:has(> .pkx-name b:text-is("${NAME}"))`).first();
const zeZeile = (s) => s.page.locator('[data-anker="ze-zeile"]').filter({ hasText: NAME.toUpperCase() }).first();

beforeAll(async () => {
  if (!CHROME) return;
  lib = await import("../../../scripts/zero-pr-1111/tl-c-lib.mjs");
  w = await lib.weltStarten();
  // 18.11.2026 : l'horloge des deux navigateurs est figée dans la semaine du monde (KEY 09.11-15.11.26) ;
  // sans elle, l'écran s'ouvre sur la semaine courante et les témoins lisaient une autre ligne (rouge depuis le 16.11).
  tl = await w.sitzung("teamleiter", { viewport: { width: 1440, height: 900 }, uhr: UHR });
  el = await w.sitzung("einsatzleiter", { viewport: { width: 1440, height: 900 }, uhr: UHR });
  for (const s of [tl, el]) { await lib.menue(s.page, "Durchführung"); await s.page.waitForSelector(".pkx-name", { timeout: 30000 }); await s.page.waitForTimeout(800); }
}, 420000);
afterAll(async () => { if (w) await w.schliessen(); });

describe("PR-tl-c-02 · Präsenz : « abwesend » validé par-dessus un « anwesend » posé pendant la boîte", () => {
  let ergebnis = null;
  beforeAll(async () => {
    if (!w) return;
    const spur = await el.toastSpur();
    await pkZeile(el).locator("button", { hasText: "abwesend" }).first().click();          // la boîte s'ouvre chez l'Einsatzleitung
    const box = el.page.locator("[role=dialog],[role=alertdialog]").first(); await box.waitFor({ timeout: 10000 });
    await box.locator("textarea,input[type=text]").first().fill("nicht erschienen");
    await pkZeile(tl).locator("button", { hasText: "anwesend" }).first().click();           // pendant ce temps, le Teamleiter
    await tl.page.waitForTimeout(3000);                                                       // écrit, le temps réel arrive
    const zwischen = (await w.kv("state:anwesen")).wert[KEY];
    await box.locator("button").last().click(); await el.page.waitForTimeout(1500);
    const nochOffen = await el.page.locator("[role=dialog],[role=alertdialog]").count();
    const text = nochOffen ? await el.page.locator("[role=dialog],[role=alertdialog]").first().innerText() : "";
    await el.page.waitForTimeout(2500);
    ergebnis = { zwischen, ende: (await w.kv("state:anwesen")).wert[KEY], meldungen: [...(await spur()), text].join(" | ") };
  }, 120000);
  it("témoin : le « anwesend » du Teamleiter était en base avant la validation", () => {
    if (ohne()) return;
    expect(ergebnis.zwischen && ergebnis.zwischen.st).toBe("anwesend");
  });
  it("la validation ne remplace pas en silence la présence posée entre-temps", () => {
    if (ohne()) return;
    const gesagt = /inzwischen|zwischenzeitlich|anderes Gerät|bereits|anwesend gemeldet|geändert/i.test(ergebnis.meldungen);
    expect(gesagt || ergebnis.ende.st === "anwesend", `état final ${JSON.stringify(ergebnis.ende)} ; messages : « ${ergebnis.meldungen} »`).toBe(true);
  });
});

describe("PR-tl-c-03 · Zeiterfassung : la frappe en cours effacée par le temps réel", () => {
  let r = null;
  beforeAll(async () => {
    if (!w) return;
    for (const s of [tl, el]) { await s.page.getByText("🕐 Zeiterfassung").first().click(); await s.page.waitForTimeout(2500); }
    await zeZeile(tl).locator('[data-anker="ze-ist-bis"]').fill("16:00");                   // frappe du Teamleiter, pas encore enregistrée
    await zeZeile(el).locator('[data-anker="ze-ist-bis"]').fill("15:45");
    await zeZeile(el).locator('[data-anker="ze-ist-speichern"]').click(); await el.page.waitForTimeout(1200);
    const d = el.page.locator("[role=dialog],[role=alertdialog]").first();
    if (await d.count()) { const t = d.locator("textarea,input[type=text]").first(); if (await t.count()) await t.fill("Korrektur"); await d.locator("button").last().click(); }
    await el.page.waitForTimeout(5000);
    r = { base: ((await w.kv("state:ist")).wert[KEY] || {}).bis, feld: await zeZeile(tl).locator('[data-anker="ze-ist-bis"]').inputValue(),
      text: await zeZeile(tl).innerText() };
  }, 120000);
  it("témoin : l'Einsatzleitung a bien enregistré 15:45", () => { if (ohne()) return; expect(r.base).toBe("15:45"); });
  it("la frappe « 16:00 » du Teamleiter est toujours dans son champ", () => {
    if (ohne()) return;
    expect(r.feld, "la saisie en cours a été remplacée par la valeur du collègue, sans un mot").toBe("16:00");
  });
});
