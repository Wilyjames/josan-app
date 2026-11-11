// ROUGE VOULU : quatre fautes vues en jouant le Teamleiter (plan en LECTURE SEULE,
// darfSchreiben("plan","teamleiter") = false) dans Plan / Einsätze / Einsatzsteuerung —
// à verdir par la correction dans src/legacy/App.jsx :
//   ① Kasten « Nur lesen » : Treffpunkt, Uhrzeit (et 7 autres GeduldigesFeld) acceptent
//     la frappe, rien n'est écrit, aucun motif, la saisie disparaît à la fermeture
//     (l.9997, 10000, 10235, 10247, 10282, 10285, 10288, 10717, 10720 : pas de readOnly={nurLesen} ;
//     `mut` l.8052 avale l'écriture en silence) ;
//   ② Cockpit « Einsätze heute » / « Heute im Einsatz » compte une Schicht STORNIERT
//     (l.6233 : pas de geplanteSchicht) — la Lage et le Josan-Assistent disent « niemand » ;
//   ③ Wochenplan « ✓ x/y bestätigt » : y = noms bruts de TOUTES les Einsätze (l.11148,
//     `withE`), x = personnes comptées par wochenBilanz — une personne dont la seule
//     Schicht est stornierte gonfle y : l'écran Bestätigungen dit 0/5, le plan 0/6 ;
//   ④ « Reihenfolge der Vorschläge » s'ouvre et accepte un choix, qui retombe en silence
//     (l.11372-11373 : JosanWahl sans disabled ; strategieWaehlen l.7698 sort si nurLesen).
//
// Parcours 011 (Teamleiter · Plan, Einsätze, Schichten, Einsatzsteuerung), 11.11.2026.
// L'app CONSTRUITE dans Chromium, monde de banc local (PGlite), horloge de la page fixée
// au mercredi 11.11.2026 10:00 (Berlin). Données inventées. Durée : quelques minutes
// (build compris ; PARCOURS_DIST=<dossier> réutilise un build fait avec l'adresse factice).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { appStarten } from "./p011-app-im-browser.mjs";

const MITTWOCH = "2026-11-11T09:00:00Z";   // mercredi 11.11.2026, 10:00 à Berlin — KW 46
const KW46 = "09.11-15.11.26";
let app;

beforeAll(async () => { app = await appStarten(); }, 900000);
afterAll(async () => { if (app) await app.aufraeumen(); });

async function kastenKarlsruhe(page) {
  // La carte du Kasten de Karlsruhe (bloc 0) sur la grille de la semaine.
  const karte = page.locator("[id^='kasten-0-'], [id*='kasten-0']").first();
  if (await karte.count()) { await karte.scrollIntoViewIfNeeded(); await karte.click(); }
  else { const n = page.getByText("Dorian Hellmann").locator("visible=true").first(); await n.scrollIntoViewIfNeeded(); await n.click(); }
  await page.waitForSelector("[data-testid='kasten.nur-lesen']", { timeout: 20000 });
  await page.waitForTimeout(800);
}

describe("Parcours 011 · Teamleiter, Wochenplan en lecture seule", () => {
  it("① Kasten : un champ qu'il ne peut pas écrire ne prend pas sa frappe (ou la garde)", async () => {
    const { page, ctx } = await app.anmelden("teamleiter", { jetzt: MITTWOCH });
    try {
      await app.oeffnen(page, "Disposition", "Wochenplan");
      await kastenKarlsruhe(page);
      expect(await page.getByTestId("kasten.nur-lesen").innerText()).toMatch(/Nur lesen/);
      const ergebnis = {};
      for (const [name, sel, wert] of [["Treffpunkt", "input[data-anker='kasten-treffpunkt']", "Tor 3 Nord"],
        ["Uhrzeit", "input.k2-in.t", "05:00-13:00"], ["Adresse", "input[data-anker='kasten-adresse']", "Bankweg 1, 76131 Karlsruhe"]]) {
        const f = page.locator(sel).first();
        await f.scrollIntoViewIfNeeded();
        const vorher = await f.inputValue();
        const gesperrt = (await f.evaluate((e) => e.readOnly || e.disabled));
        if (!gesperrt) { await f.click(); await f.fill(""); await f.type(wert); await page.keyboard.press("Tab"); await page.waitForTimeout(800); }
        const angezeigt = await f.inputValue();
        ergebnis[name] = { vorher, gesperrt, angezeigt };
      }
      // fermer et rouvrir le Kasten : ce qui était affiché comme accepté doit être là
      await page.getByText("Zuklappen").locator("visible=true").first().click();
      await page.waitForTimeout(800);
      await kastenKarlsruhe(page);
      for (const [name, sel] of [["Treffpunkt", "input[data-anker='kasten-treffpunkt']"], ["Uhrzeit", "input.k2-in.t"], ["Adresse", "input[data-anker='kasten-adresse']"]]) {
        const e = ergebnis[name];
        const danach = await page.locator(sel).first().inputValue();
        // Soit le champ est fermé (readOnly/disabled) et n'a rien pris, soit ce qu'il a montré tient.
        expect(e.gesperrt || danach === e.angezeigt,
          `${name} : champ ouvert en lecture seule, frappe « ${e.angezeigt} » affichée puis perdue (rouvert : « ${danach} »)`).toBe(true);
      }
      const kv = (await app.db.query("select value from public.app_state where key = $1", ["plan:week:" + KW46])).rows[0].value;
      expect(kv.includes("Tor 3 Nord"), "rien n'a été écrit (le droit tient)").toBe(false);
    } finally { await ctx.close(); }
  }, 300000);

  it("④ « Reihenfolge der Vorschläge » n'offre pas un choix qu'il ne peut pas poser", async () => {
    const { page, ctx } = await app.anmelden("teamleiter", { jetzt: MITTWOCH, telefon: false });
    try {
      await app.oeffnen(page, "Disposition", "Wochenplan");
      const knopf = page.locator("button.jw-knopf[title^='Ändert nur die Reihenfolge']").first();
      await knopf.scrollIntoViewIfNeeded();
      const vorher = await knopf.innerText();
      const zu = await knopf.evaluate((e) => e.disabled || e.getAttribute("aria-disabled") === "true");
      let nachher = vorher;
      if (!zu) {
        await knopf.click(); await page.waitForTimeout(500);
        const opt = page.locator("[role=option]:visible").filter({ hasNotText: vorher.trim() }).first();
        await opt.click(); await page.waitForTimeout(1200);
        nachher = await knopf.innerText();
      }
      expect(zu || nachher !== vorher, `choix offert puis retombé sans un mot (« ${vorher.trim()} » → « ${nachher.trim()} »)`).toBe(true);
    } finally { await ctx.close(); }
  }, 300000);
});

describe("Parcours 011 · Teamleiter, les chiffres d'un écran à l'autre", () => {
  it("② Cockpit « Einsätze heute » ne compte pas une Schicht stornierte (comme la Lage)", async () => {
    const { page, ctx } = await app.anmelden("teamleiter", { jetzt: MITTWOCH });
    try {
      // Le mercredi de Karlsruhe est « Storniert » dans le monde (Dorian Hellmann, 08:00-16:00).
      const lage = await page.locator("[data-anker='lage.schirm']").innerText();
      expect(lage, "la Lage : personne aujourd'hui").toMatch(/Heute ist niemand eingeplant/);
      await app.oeffnen(page, "Disposition", "Cockpit");
      const kpi = await page.evaluate(() => {
        const l = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && /^Einsätze heute$/i.test(e.textContent.trim()));
        const k = l && l.parentElement; return k ? k.innerText : null;
      });
      expect(kpi, "la tuile « Einsätze heute » existe").toBeTruthy();
      expect(kpi.match(/\d+/)[0], `Cockpit : « ${kpi.replace(/\s+/g, " ")} » alors que la seule Schicht du jour est stornierte`).toBe("0");
    } finally { await ctx.close(); }
  }, 300000);

  it("③ Wochenplan « bestätigt » : même dénominateur que l'écran Bestätigungen", async () => {
    // Une personne (inventée) dont la SEULE Schicht de la semaine est stornierte.
    const r = await app.wocheAendern(KW46, (w) => { w.blocks[0].p[3][2] = ["100 SI", "Bank Storno Person", "Bank Storno Person", ""]; });
    expect(r && r.ok, "la semaine est réécrite par la vraie RPC : " + JSON.stringify(r)).toBe(true);
    const { page, ctx } = await app.anmelden("teamleiter", { jetzt: MITTWOCH });
    try {
      await app.oeffnen(page, "Disposition", "Wochenplan");
      const pille = await page.locator(".conf-pill").first().innerText();
      await app.oeffnen(page, "Kommunikation", null);
      await page.getByText("Bestätigungen", { exact: true }).locator("visible=true").first().click();
      await page.waitForTimeout(3000);
      const body = await page.innerText("body");
      const stand = (body.match(/Stand der ganzen Woche\s*(\d+\/\d+)/) || [])[1];
      expect(stand, "l'écran Bestätigungen donne son compte").toBeTruthy();
      const pDen = (pille.match(/(\d+)\/(\d+)/) || [])[2];
      expect(pDen, `Wochenplan « ${pille.trim()} » contre Bestätigungen « ${stand} »`).toBe(stand.split("/")[1]);
    } finally { await ctx.close(); }
  }, 300000);
});
