// 09.11.2026 · KOMM-11 — AUDIT DE PARITÉ d'A (ancienne prod 407c22c317 vs train) : ce que l'ancien DispoTeamPanel / DispoGruppe /
// TeamGruppen savaient faire, KommTeam le refait, sur le même chemin serveur. Le banc (app locale, ?dev=dispo&welt=komm), 1440 et 390 :
//  ① Sprachnachricht : champ vide → l'enregistreur remplace le micro grisé, dans « Ganzes Team » et dans un fil 1:1 ;
//  ② pièce jointe : un fichier envoyé dans un fil 1:1 arrive comme une carte .doc qui est un BOUTON et ouvre l'aperçu (DateiVorschau) ;
//     (①② : composants d'APRÈS-A, KommAudio / KommAnhang — leur banc komm-audio-anhang les juge ; ce banc vérifie le montage dans Team.)
//  ③ répondre en citant : menu du message → « Antworten » → bande « Antwort an … » au-dessus du champ ; envoyé, la bulle porte la citation ;
//  ④ retirer avec motif : menu de MON message (1:1) → « Zurücknehmen » → motif → le message est retiré ;
//  ⑤ Lesebestätigung : dans le groupe d'Unterweisung que je gère, « Mit Lesebestätigung » est offert (absent ailleurs) ;
//  ⑥ GÊNES : Aufgabe et Erinnerung ont une heure (champ Uhrzeit) ; l'Erinnerung d'un fil 1:1 peut être « Für mich » ;
//  ⑦ Verweis ouvrable : un Verweis vers une Baustelle du plan, envoyé dans « Ganzes Team », s'ouvre au clic (l'adresse quitte /showroom).
// Mutants : MUTANT=mic (l'enregistreur caché) · anhang (la carte ne s'ouvre pas) · zitat (la bande de citation cachée) ·
//           verweis (la carte du Verweis ne s'ouvre pas) → ROUGE.
// Usage : node scripts/maquette/komm-team-paritaet.mjs [url-dev-local]   — sortie 1 si un rouge.
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const BASIS = process.argv[2] || "http://127.0.0.1:5198";
if (!/^http:\/\/(localhost|127\.0\.0\.1)/.test(BASIS)) { console.error("dev local seulement"); process.exit(2); }
const MUTANT = process.env.MUTANT || "";
const MUT = { mic: '[data-anker="team.audio"]{display:none!important}', anhang: "#komm-maquette button.doc{pointer-events:none!important}", zitat: "#komm-maquette #replyBar{display:none!important}", verweis: "#komm-maquette :is(button.refcard,.km-verweis-link){pointer-events:none!important}" };
const DATEI = "/tmp/komm-paritaet-anhang.txt"; writeFileSync(DATEI, "Stundenzettel KW 46\n");
const rot = [];
const b = await chromium.launch();
const sicht = (p, q) => p.evaluate((q) => { const e = document.querySelector(q); return !!(e && e.getClientRects().length && e.getBoundingClientRect().width > 0 && getComputedStyle(e).display !== "none"); }, q);
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const g = `${w}x${h}`; const T = w < 900;
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: T, isMobile: T, locale: "de-DE", timezoneId: "Europe/Berlin" });
  await ctx.addInitScript(() => { try { localStorage.setItem("komm.team.kopf", "auf"); } catch { /* */ } });
  const p = await ctx.newPage(); const fehler = []; p.on("pageerror", (e) => fehler.push(e.message.slice(0, 120)));
  await p.goto(BASIS + "/?dev=dispo&welt=komm", { waitUntil: "domcontentloaded", timeout: 120000 });
  await p.waitForSelector(".pw-tile, .side-grp-items", { timeout: 120000 }); if (await p.$(".pw-tile")) await p.$eval(".pw-tile", (e) => e.click());
  await p.waitForSelector('[data-view="showroom"]', { state: "attached", timeout: 60000 }); await p.$eval('[data-view="showroom"]', (e) => e.click());
  await p.waitForSelector("#komm-maquette", { timeout: 60000 }); await p.waitForTimeout(1500);
  if (MUT[MUTANT]) await p.addStyleTag({ content: MUT[MUTANT] });
  const zeile = async (re) => { await p.evaluate((re) => { const r = [...document.querySelectorAll("#komm-maquette #clist .row, #komm-maquette .list .row")].find((x) => new RegExp(re).test(x.textContent)); if (r) r.click(); }, re); await p.waitForTimeout(1200); };
  const zurListe = async () => { if (T) { await p.evaluate(() => { const z = document.querySelector('#komm-maquette .chead [aria-label="Zurück"], #komm-maquette .chead .ib.back'); if (z) z.click(); }); await p.waitForTimeout(600); } };
  // ① Ganzes Team
  await zeile("Ganzes Team");
  if (!(await sicht(p, '[data-anker="team.audio"] button'))) rot.push({ g, was: "Sprachnachricht", art: "Ganzes-Team-sans-enregistreur" });
  // ③ Antworten (Ganzes Team)
  await p.evaluate(() => { const c = [...document.querySelectorAll("#komm-maquette .m .chev")].pop(); if (c) c.click(); }); await p.waitForTimeout(500);
  const hatAntw = await p.evaluate(() => { const a = document.querySelector('[data-anker="team.antworten"]'); if (a) a.click(); return !!a; }); await p.waitForTimeout(400);
  if (!hatAntw) rot.push({ g, was: "Antworten", art: "absent-du-menu" });
  else if (!(await sicht(p, '#komm-maquette #replyBar[data-anker="team.zitat.band"]'))) rot.push({ g, was: "Antworten", art: "pas-de-bande" });
  else {
    await p.locator("#komm-maquette #text").fill("Verstanden, danke."); await p.locator("#komm-maquette #text").press("Enter"); await p.waitForTimeout(1500);
    const z = await p.evaluate(() => { const l = [...document.querySelectorAll('#komm-maquette [data-anker="team.zitat"]')].pop(); return l ? l.textContent.slice(0, 60) : ""; });
    if (!z) rot.push({ g, was: "Antworten", art: "bulle-sans-citation" });
  }
  // ① ② ④ un fil 1:1 (premier collègue)
  await zurListe();
  await p.evaluate(() => { const r = [...document.querySelectorAll("#komm-maquette #clist .row")].find((x) => /^MA-\d/.test((x.querySelector(".nm") || {}).textContent || "")); if (r) r.click(); }); await p.waitForTimeout(1200);
  if (!(await sicht(p, '[data-anker="team.audio"] button'))) rot.push({ g, was: "Sprachnachricht", art: "1:1-sans-enregistreur" });
  await p.setInputFiles("#komm-maquette #file", DATEI); await p.waitForTimeout(300);
  await p.locator("#komm-maquette #text").fill("Anbei der Zettel"); await p.locator("#komm-maquette #text").press("Enter"); await p.waitForTimeout(2000);
  const doc = p.locator("#komm-maquette button.doc").last();
  if (!(await doc.count())) rot.push({ g, was: "Anhang", art: "pas-de-carte-bouton" });
  else {
    await doc.click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(1200);
    const vor = await p.evaluate(() => !!document.querySelector(".dv-overlay, .datei-vorschau, [data-anker^='datei-vorschau'], body > .modal-bg, [role=dialog]"));
    if (!vor) rot.push({ g, was: "Anhang", art: "ne-s-ouvre-pas" });
    await p.keyboard.press("Escape"); await p.evaluate(() => { const x = document.querySelector("body > .modal-bg [aria-label='Schließen'], .dv-overlay button, [role=dialog] [aria-label*='chließen']"); if (x) x.click(); }); await p.waitForTimeout(400);
  }
  // ④ Zurücknehmen
  await p.evaluate(() => { const c = [...document.querySelectorAll("#komm-maquette .m.me .chev")].pop(); if (c) c.click(); }); await p.waitForTimeout(500);
  const hatZ = await p.evaluate(() => { const a = document.querySelector('[data-anker="team.zuruecknehmen"]'); if (a) a.click(); return !!a; }); await p.waitForTimeout(300);
  if (!hatZ) rot.push({ g, was: "Zurücknehmen", art: "absent-du-menu" });
  else { await p.locator('[data-anker="team.zuruecknehmen.grund"]').fill("falscher Empfänger"); await p.locator('[data-anker="team.zuruecknehmen.grund"]').press("Enter"); await p.waitForTimeout(1500);
    const ok = await p.evaluate(() => !!([...document.querySelectorAll("#komm-maquette .m.me")].pop() || document).querySelector(".txt.del"));   // la bulle reste, « Gelöscht » (comme la maquette)
    if (!ok) rot.push({ g, was: "Zurücknehmen", art: "message-non-retiré" }); }
  // ⑥ GÊNES : l'heure et « Für mich » (fil 1:1 encore ouvert)
  const typ = async (re) => { await p.evaluate((re) => { const b = [...document.querySelectorAll("#komm-maquette #typeRow button")].find((x) => new RegExp(re).test(x.textContent)); if (b) b.click(); }, re); await p.waitForTimeout(400); };
  await typ("^Erinnerung");
  const eri = { zeit: await sicht(p, '[data-anker="team.modus.zeit"]'), mich: await sicht(p, '[data-anker="team.modus.fuermich"]') };
  await typ("^Aufgabe");
  const auf = { zeit: await sicht(p, '[data-anker="team.modus.zeit"]'), mich: await sicht(p, '[data-anker="team.modus.fuermich"]') };
  if (!eri.zeit || !eri.mich || !auf.zeit || auf.mich) rot.push({ g, was: "GÊNES", art: "heure/für-mich", sur: JSON.stringify({ eri, auf }) });
  await typ("^Nachricht");
  // ⑦ Verweis ouvrable (Ganzes Team)
  await zurListe(); await zeile("Ganzes Team"); await typ("^Verweis");
  await p.evaluate(() => { const k = document.querySelector('#komm-maquette form.comp button[aria-label="Baustelle"]'); if (k) k.click(); }); await p.waitForTimeout(500);
  const gewaehlt = await p.evaluate(() => { const o = [...document.querySelectorAll('[role="listbox"] [role="option"]')].find((x) => x.textContent.trim() && !/wählen|—/.test(x.textContent)); if (o) o.click(); return o ? o.textContent.trim().slice(0, 40) : ""; }); await p.waitForTimeout(400);
  if (!gewaehlt) rot.push({ g, was: "Verweis", art: "aucune-Baustelle-à-choisir" });
  else {
    await p.evaluate(() => { const go = document.querySelector("#komm-maquette #go"); if (go) go.click(); }); await p.waitForTimeout(1500);
    const vor = await p.evaluate(() => location.pathname);
    const karte = p.locator("#komm-maquette :is(button.refcard, .km-verweis-link)").last();
    const frei = (await karte.count()) && !(await karte.isDisabled());
    if (!frei) rot.push({ g, was: "Verweis", art: "carte-absente-ou-inerte", sur: gewaehlt });
    else { await karte.click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(1500);
      const nach = await p.evaluate(() => location.pathname);
      if (nach === vor) rot.push({ g, was: "Verweis", art: "ne-s-ouvre-pas", sur: vor + "→" + nach });
      await p.goBack().catch(() => {}); await p.waitForTimeout(1500); }
  }
  // ⑤ Lesebestätigung (groupe d'Unterweisung géré par moi)
  await zurListe(); await zeile("Unterweisung Gleisbereich");
  const best = await sicht(p, '[data-anker="team.gruppe.mitbest"]');
  if (!best) rot.push({ g, was: "Lesebestätigung", art: "absente-dans-Unterweisung" });
  if (fehler.length) rot.push({ g, was: "page", art: "erreur", sur: fehler.join(" | ") });
  console.log(g, rot.filter((r) => r.g === g).map((r) => r.was + ":" + r.art + (r.sur ? "@" + r.sur : "")).join(" ; ") || "ok");
  await ctx.close();
}
await b.close();
console.log(`TEAM_PARITAET ${rot.length ? "ROUGE" : "VERT"} ${rot.length}${MUTANT ? " · mutant " + MUTANT : ""}`);
process.exit(rot.length ? 1 : 0);
