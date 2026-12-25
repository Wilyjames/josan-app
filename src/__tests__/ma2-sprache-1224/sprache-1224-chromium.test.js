// MA-2 (24.12.2026) — les phrases courtes dans l'écran monté (AssistentFrage) : écrire, toucher « Fragen », lire. Rien ne part, aucun réseau, noms inventés.
import { it, expect, beforeAll, afterAll } from "vitest";
import { chromiumOeffnen } from "../mod-gemeinsam-1111/_chromium.js";
import { szeneBauen, sagen } from "../ma2-unterhaltung-1224/_szene.js";

let B = null, page = null;
beforeAll(async () => { B = await chromiumOeffnen(); if (!B.browser) return; page = await B.seite(await szeneBauen({ ressourcen: true })); await page.waitForFunction(() => window.__bereit === true); }, 120000);
afterAll(async () => { if (B && B.browser) await B.browser.close(); });
const SAETZE = {
  fuhrpark: [["tüv caddy", /Caddy.*TÜV.*10\.01\.2028/], ["wer sitzt grad im sprinter", /Sprinter\) fährt mit Max Muster/], ["caddy an anna musterfrau ab montag", /Fahrzeug (?:zuweisen|ab einem Tag).*Anna Musterfrau/]],
  material: [["hamwa noch absperrband", /Absperrband 3 Rollen im Lager/], ["bestell 20 warnbaken", /Material nachbestellen.*Warnbake/]],
  unterkunft: [["wo pennt max", /Max Muster wohnt.*Haus Muster/], ["is die miete bezahlt", /2 Mieten sind offen/]],
  fahrgemeinschaft: [["freie plätze", /2 Plätze sind noch frei/], ["anna fährt morgen bei max mit", /Mitfahrer eintragen/]],
  kraftstoff: [["wer schuldet uns noch geld", /1 Person einen Betrag/], ["max kriegt kein tankgeld", /Tankanfrage entscheiden/]],
  qm: [["wieviel mängel haben wir", /3 Abweichungen sind offen/], ["neue abweichung: helm fehlt, bahnhof muster", /Abweichung erfassen.*Bahnhof Muster.*Helm fehlt/]],
  projektmanager: [["aufträge von muster ag", /Muster AG 1 Projekt ist angelegt/], ["nachtrag für muster-projekt 10 stunden mehr", /Nachtrag erfassen/]],
};
for (const [drole, l] of Object.entries(SAETZE)) it(drole, async ({ skip }) => {
  if (!page) return skip();
  await page.evaluate((x) => { window.__gesendet = []; window.__zeigen(x); }, { drole, konto: `k-spr-${drole}` });
  for (const [satz, soll] of l) { const x = await sagen(page, satz); expect(x.text, `${drole} · ${satz}`).toMatch(soll); expect(x.frage).toBe(satz); if (process.env.BILD) await page.screenshot({ path: `${process.env.BILD}/${drole}-${l.findIndex((z) => z[0] === satz)}.png` }); }
  expect(await page.evaluate(() => window.__gesendet)).toEqual([]); expect(page.fehler).toEqual([]);
}, 60000);
