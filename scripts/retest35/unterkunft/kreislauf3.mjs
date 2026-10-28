// RETEST 3.5 · Teil B · Kreislauf 3 „Unterkunft“ gegen Staging (Ziel 6553202c3).
//   node scripts/retest35/unterkunft/kreislauf3.mjs unterkunft   (Desktop 1280, schreibt)
//   node scripts/retest35/unterkunft/kreislauf3.mjs master       (Telefon 390, liest nach)
// Selbst angelegte Einträge tragen „RETEST35“. Ergebnis: ergebnis-<rolle>.json im Beleg-Ordner.
import { writeFileSync } from "node:fs";
import { oeffnen, BELEG } from "./lib.mjs";

const rolle = process.argv[2] || "unterkunft";
const telefon = rolle === "master";
const { browser, page } = await oeffnen(rolle, telefon ? { breite: 390, hoehe: 844 } : {});
const HAUS = "RETEST35 Haus";
const erg = { rolle, ansicht: telefon ? "Telefon 390" : "Desktop 1280", schritte: [] };
const schritt = (s) => { erg.schritte.push(s); console.log(JSON.stringify(s)); };
const bild = async (name) => { const p = `${BELEG}/${rolle}-${name}.png`; await page.screenshot({ path: p, fullPage: false }); return p; };
const warte = (ms) => page.waitForTimeout(ms);
const text = () => page.evaluate(() => document.body.innerText);
const aufToast = async (re, ms = 15000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const m = (await text()).match(re); if (m) return m[0]; await warte(300); } return null; };
const seg = async (s) => { await page.click(`[data-anker="unterkunft.seg-${s}"]`); await warte(2500); };
const karte = (name) => page.locator('[data-anker="unterkunft.haeuser.karte"]').filter({ has: page.locator(".uk-name", { hasText: name }) }).first();

erg.bundle = await page.evaluate(() => [...document.scripts].map((s) => s.src).find((s) => /assets\/index-/.test(s))?.split("/").pop());

// Menü: auf dem Telefon liegt die Seitenleiste außerhalb des Bildschirms; der
// Menüeintrag wird dann per DOM-Klick ausgelöst (gleicher onClick wie am Desktop).
const unterkunftOeffnen = async () => {
  const eintrag = page.getByText("Unterkunft", { exact: true }).first();
  if (telefon) await eintrag.evaluate((e) => e.click()); else await eintrag.click();
  await page.waitForSelector('[data-anker="unterkunft.seg-uebersicht"]', { timeout: 30000 });
};
await unterkunftOeffnen();

if (rolle === "unterkunft") {
  // Vorbereitung: eigenes Zielhaus „RETEST35 Haus“ (nur Name, kein Vertrag).
  await seg("haeuser");
  if (!(await karte(HAUS).count())) {
    const neu = page.locator('[data-anker="unterkunft.haeuser.neu"]');
    await neu.locator("label", { hasText: "Name" }).first().locator("input").fill(HAUS);
    await neu.locator("label", { hasText: "Adresse" }).first().locator("input").fill("RETEST35 Teststraße 1, Mannheim");
    await page.click('[data-anker="unterkunft.haeuser.neu.anlegen"]');
    await warte(3000);
  }
  erg.hausAngelegt = (await karte(HAUS).count()) > 0;

  // ① SUCHEN-Zeile → „Haus zuordnen“
  await seg("uebersicht");
  const vorher = (await page.$eval('[data-anker="unterkunft.uebersicht.suche"]', (e) => e.innerText).catch(() => "—")).trim();
  const eintrag = page.locator('[data-anker="unterkunft.uebersicht.suche.eintrag"]').filter({ hasText: "Andrei Popescu" }).first();
  await eintrag.locator('[data-anker="unterkunft.uebersicht.suche.zeile"]').click(); await warte(800);
  const knopf = eintrag.locator('[data-anker="unterkunft.uebersicht.suche.haus-zuordnen"]');
  const knopfDa = await knopf.count() > 0;
  const gesperrtOhneWahl = knopfDa ? await knopf.isDisabled() : null;
  await eintrag.locator('[data-anker="unterkunft.uebersicht.suche.haus-wahl"]').first().click(); await warte(500);
  await page.locator('[role=option]', { hasText: HAUS }).first().click(); await warte(500);
  await eintrag.scrollIntoViewIfNeeded();
  const p1a = await bild("1a-suchzeile-haus-gewaehlt");
  await knopf.click();
  const toast1 = await aufToast(/Haus zugeordnet[^\n]*/);
  await warte(2500);
  const p1b = await bild("1b-nach-zuordnen");
  const nachher = (await page.$eval('[data-anker="unterkunft.uebersicht.suche"]', (e) => e.innerText).catch(() => "UNTERKUNFT SUCHEN (0)")).trim();
  const zeileWeg = !(await page.locator('[data-anker="unterkunft.uebersicht.suche.eintrag"]').filter({ hasText: "Andrei Popescu" }).count());
  await seg("haeuser");
  const k = karte(HAUS); await k.scrollIntoViewIfNeeded();
  const belegt = /Andrei Popescu/.test(await k.innerText());
  const p1c = await bild("1c-retest35-haus-belegung");
  schritt({ nr: 1, rolle, schritt: "SUCHEN-Zeile Andrei Popescu → Haus „RETEST35 Haus“ wählen → „Haus zuordnen“",
    gesehen: { knopfDa, gesperrtOhneWahl, toast: toast1, sucheVorher: vorher, sucheNachher: nachher, zeileWeg, belegungAmHaus: belegt },
    ok: knopfDa && gesperrtOhneWahl === true && !!toast1 && belegt, bilder: [p1a, p1b, p1c] });

  // ② lebender Vertrag sperrt Miete/von/bis in „Ändern“ (ECRAN-TEST Haus 2, Vertrag Aktiv 650 €)
  const pruefeAendern = async (name, tag) => {
    const kk = karte(name); await kk.scrollIntoViewIfNeeded();
    await kk.locator('[data-anker="unterkunft.haeuser.karte.aendern"]').click(); await warte(800);
    const feld = (lab) => kk.locator("label", { hasText: lab }).first().locator("input, button").first();
    const zu = { miete: await feld("€/Monat").isDisabled(), von: await feld("Vertrag von").isDisabled(), bis: await kk.locator("label").filter({ hasText: /^bis/ }).first().locator("input, button").first().isDisabled() };
    const hinweis = await kk.locator('[data-anker="unterkunft.haeuser.aendern.vertrag-gesperrt"]').innerText().catch(() => null);
    await kk.locator('[data-anker="unterkunft.haeuser.aendern.speichern"]').scrollIntoViewIfNeeded();
    const p = await bild(tag);
    await kk.getByRole("button", { name: "Abbrechen" }).click(); await warte(500);
    return { zu, hinweis, p };
  };
  const a = await pruefeAendern("ECRAN-TEST Haus 2", "2a-aendern-lebender-vertrag-gesperrt");
  const b = await pruefeAendern(HAUS, "2b-aendern-ohne-vertrag-offen");
  schritt({ nr: 2, rolle, schritt: "„Ändern“ an ECRAN-TEST Haus 2 (lebender Vertrag 650 €); Gegenprobe RETEST35 Haus ohne Vertrag",
    gesehen: { mitVertrag: { gesperrt: a.zu, hinweis: a.hinweis }, ohneVertrag: { gesperrt: b.zu, hinweis: b.hinweis } },
    ok: a.zu.miete && a.zu.von && a.zu.bis && /Miete ändern/.test(a.hinweis || "") && !b.zu.miete && !b.zu.von && !b.zu.bis && !b.hinweis,
    bilder: [a.p, b.p] });

  // ③ Altbestand „Als Vertrag übernehmen“ (ECRAN-TEST Haus, aus Hausdaten 600 €)
  await seg("vertraege");
  const alt = page.locator('[data-anker="verwaltung-unterkunft-vertrag-aus-hausdaten"]').filter({ hasText: "ECRAN-TEST Haus" }).filter({ hasNotText: "Haus 2" }).first();
  const altDa = await alt.count() > 0;
  const altText = altDa ? (await alt.innerText()).replace(/\s+/g, " ") : null;
  let toast3 = null, p3a = null;
  if (altDa) { await alt.scrollIntoViewIfNeeded(); p3a = await bild("3a-altbestand-vorher");
    await alt.locator('[data-anker="verwaltung-unterkunft-vertrag-uebernehmen"]').click();
    toast3 = await aufToast(/Vertrag angelegt[^\n]*/); await warte(2500); }
  const altWeg = !(await page.locator('[data-anker="verwaltung-unterkunft-vertrag-aus-hausdaten"]').filter({ hasText: "ECRAN-TEST Haus" }).filter({ hasNotText: "Haus 2" }).count());
  const neuV = page.locator('[data-anker="verwaltung-unterkunft-vertrag"]').filter({ hasText: /ECRAN-TEST Haus ·/ }).first();
  const neuText = (await neuV.count()) ? (await neuV.innerText()).replace(/\s+/g, " ").slice(0, 200) : null;
  if (neuText) await neuV.scrollIntoViewIfNeeded();
  const p3b = await bild("3b-vertrag-uebernommen");
  await seg("haeuser");
  const c = await pruefeAendern("ECRAN-TEST Haus", "3c-aendern-nach-uebernahme-gesperrt");
  schritt({ nr: 3, rolle, schritt: "Verträge: Altbestand „ECRAN-TEST Haus“ (aus Hausdaten) → „Als Vertrag übernehmen“",
    gesehen: { altDa, altText, toast: toast3, altKarteWeg: altWeg, neuerVertrag: neuText, danachAendernGesperrt: c.zu, hinweis: c.hinweis },
    ok: altDa && !!toast3 && altWeg && !!neuText && /600/.test(neuText || "") && c.zu.miete && c.zu.von && c.zu.bis,
    bilder: [p3a, p3b, c.p].filter(Boolean) });
} else {
  // master, Telefon 390: Nachlese derselben drei Stellen.
  await seg("uebersicht");
  const suche = (await page.$eval('[data-anker="unterkunft.uebersicht.suche"]', (e) => e.innerText).catch(() => "UNTERKUNFT SUCHEN (0)")).trim();
  const andrei = await page.locator('[data-anker="unterkunft.uebersicht.suche.eintrag"]').filter({ hasText: "Andrei Popescu" }).count();
  const rest = page.locator('[data-anker="unterkunft.uebersicht.suche.eintrag"]').first();
  let knopfDa = null;
  if (await rest.count()) { await rest.locator('[data-anker="unterkunft.uebersicht.suche.zeile"]').click(); await warte(800);
    knopfDa = await rest.locator('[data-anker="unterkunft.uebersicht.suche.haus-zuordnen"]').count() > 0; await rest.scrollIntoViewIfNeeded(); }
  const p1 = await bild("1-suchzeile-telefon");
  await seg("haeuser");
  const k = karte(HAUS); const hausDa = await k.count() > 0; let belegt = false;
  if (hausDa) { await k.scrollIntoViewIfNeeded(); belegt = /Andrei Popescu/.test(await k.innerText()); }
  const p1b = await bild("1b-retest35-haus-telefon");
  schritt({ nr: 1, rolle, schritt: "Nachlese SUCHEN / Zuordnung", gesehen: { suche, andreiNochOffen: andrei, hausZuordnenAnErsterZeile: knopfDa, retest35Haus: hausDa, belegungAndrei: belegt },
    hinweis: "SUCHEN-Zeile bleibt bis „gebucht“ stehen (planFreigabe.js: Aufgabe schließt erst bei gebucht)", ok: hausDa && belegt && knopfDa === true, bilder: [p1, p1b] });
  const pr = async (name, tag) => {
    const kk = karte(name); await kk.scrollIntoViewIfNeeded();
    await kk.locator('[data-anker="unterkunft.haeuser.karte.aendern"]').click(); await warte(800);
    const feld = (lab) => kk.locator("label", { hasText: lab }).first().locator("input, button").first();
    const zu = { miete: await feld("€/Monat").isDisabled(), von: await feld("Vertrag von").isDisabled(), bis: await kk.locator("label").filter({ hasText: /^bis/ }).first().locator("input, button").first().isDisabled() };
    const h = kk.locator('[data-anker="unterkunft.haeuser.aendern.vertrag-gesperrt"]');
    const hinweis = await h.innerText().catch(() => null); if (hinweis) await h.scrollIntoViewIfNeeded();
    const p = await bild(tag); await kk.getByRole("button", { name: "Abbrechen" }).click(); await warte(500);
    return { zu, hinweis, p };
  };
  const a = await pr("ECRAN-TEST Haus 2", "2-aendern-gesperrt-telefon");
  const c = await pr("ECRAN-TEST Haus", "3a-aendern-nach-uebernahme-telefon");
  schritt({ nr: 2, rolle, schritt: "„Ändern“ an ECRAN-TEST Haus 2 (lebender Vertrag)", gesehen: a.zu, hinweis: a.hinweis, ok: a.zu.miete && a.zu.von && a.zu.bis && !!a.hinweis, bilder: [a.p] });
  await seg("vertraege");
  const alt = await page.locator('[data-anker="verwaltung-unterkunft-vertrag-aus-hausdaten"]').filter({ hasText: "ECRAN-TEST Haus" }).filter({ hasNotText: "Haus 2" }).count();
  const neuV = page.locator('[data-anker="verwaltung-unterkunft-vertrag"]').filter({ hasText: /ECRAN-TEST Haus ·/ }).first();
  const neuText = (await neuV.count()) ? (await neuV.innerText()).replace(/\s+/g, " ").slice(0, 200) : null;
  if (neuText) await neuV.scrollIntoViewIfNeeded();
  const p3 = await bild("3b-vertrag-telefon");
  schritt({ nr: 3, rolle, schritt: "Nachlese Altbestand → Vertrag", gesehen: { altKarteNochDa: alt, neuerVertrag: neuText, aendernGesperrt: c.zu, hinweis: c.hinweis },
    ok: alt === 0 && !!neuText && c.zu.miete && c.zu.von && c.zu.bis, bilder: [p3, c.p] });
}
erg.ok = erg.schritte.every((s) => s.ok);
writeFileSync(`${BELEG}/ergebnis-${rolle}.json`, JSON.stringify(erg, null, 2) + "\n");
console.log("GESAMT", erg.ok ? "OK" : "BEFUND");
await browser.close();
