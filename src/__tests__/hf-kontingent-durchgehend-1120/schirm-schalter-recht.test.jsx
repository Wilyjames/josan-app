// ============================================================
//  HF 20.11 · ② L'ÉCRAN « PLANUNG NACH VERTRAG » — l'interrupteur et la tolérance, AVEC et
//  SANS le droit (HF3 20.11, ordre du propriétaire : sonder.vollzugriff OU
//  sonder.vertrag_kontingent_freigabe — Administrator, Geschäftsführung, Einsatzleitung) ; le tableau
//  « Woche » ; les requêtes. Vrai composant, vrai Chromium, monde inventé, dates relatives.
//   · GF : « An » → relecture fraîche PUIS écriture (sperre, an) ; tolérance 20 → écrite ;
//     tolérance 101 → refusée à l'écran, rien d'écrit ; état changé ailleurs → rien d'écrit ;
//   · Einsatzleitung (HF3) : pilote comme la GF — An, tolérance, Freigabe, h/Woche ;
//   · Lohn, Teamleiter : boutons et champ inactifs, ligne « … Recht „Wochenkontingent
//     überschreiten freigeben“ … » ; Lohn ne voit pas « Für diese Woche freigeben » ;
//   · Woche : une ligne par Mitarbeiter actif, source en clair, état ; filtres ; Freigabe et
//     retrait ; champ h/Woche pour « kein Vertrag » ;
//   · requêtes : repliée → 0 ; ouverte → 1 (les Freigaben de la semaine) ; semaine suivante → +1.
//  Rouge sans le correctif : l'écran n'existait pas.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buendeln, chromiumOeffnen } from "../mod-gemeinsam-1111/_chromium.js";
import { css } from "../../styles.js";
import { BUEHNE, mitParam } from "./_buehne.js";
import { umschalten, toleranzEingabe, regelungAusKarte } from "../../modules/stammdaten/planungNachVertragQuellen.js";

const AN = { "planung:vertrag_kontingent_1119": "an", "planung:vertrag_kontingent_durchgehend_1120": "an" };
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });
const seite = async (p) => {
  if (!c.browser) throw new Error("[hf-kontingent] kein Chromium — ce banc ne prouve rien sans navigateur : " + c.grund);
  const page = await c.seite(mitParam(skript, { modus: "schirm", karte: AN, ...p }), { css });
  await page.waitForSelector("[data-anker='stammdaten.planung_nach_vertrag.regelung']");
  return page;
};

describe("② réglages : avec et sans droit (Chromium)", () => {
  for (const drole of ["chefin", "master", "einsatzleiter"]) {
    it(`${drole} : An → relu frais puis écrit ; tolérance 20 écrite ; 101 refusée`, async () => {
      const page = await seite({ drole, offen: false });
      expect(await page.locator("[data-testid='pnv-nur-lesen']").count()).toBe(0);
      await page.click("[data-testid='pnv-sperre-an']");
      await page.waitForFunction(() => (window.__gesetzt || []).length === 1);
      expect(await page.evaluate(() => [window.__frisch, window.__gesetzt])).toEqual([1, [["sperre", "an"]]]);
      expect(await page.locator("[data-testid='pnv-stand']").innerText()).toContain("Sperre an · Toleranz 15 %");
      await page.fill("[data-testid='pnv-toleranz']", "101");
      await page.click("[data-testid='pnv-toleranz-speichern']");
      expect(await page.locator("[role=alert]").innerText()).toContain("ganze Zahl von 0 bis 100");
      await page.fill("[data-testid='pnv-toleranz']", "20");
      await page.click("[data-testid='pnv-toleranz-speichern']");
      await page.waitForFunction(() => (window.__gesetzt || []).length === 2);
      expect(await page.evaluate(() => window.__gesetzt[1])).toEqual(["toleranz", 20]);
      expect(await page.locator("[data-testid='pnv-stand']").innerText()).toContain("Toleranz 20 %");
      expect(page.fehler).toEqual([]);
    }, 90000);
  }
  it("GF : changé ailleurs entre-temps → le stand frais s'affiche, RIEN n'est écrit", async () => {
    const page = await seite({ drole: "chefin", offen: false, frischAnders: true });
    await page.click("[data-testid='pnv-sperre-an']");
    await page.waitForFunction(() => window.__frisch === 1);
    await page.waitForSelector("text=Inzwischen anders gespeichert");
    expect(await page.evaluate(() => window.__gesetzt || [])).toEqual([]);
    expect(await page.locator("[data-testid='pnv-stand']").innerText()).toContain("Sperre an");
  }, 90000);
  for (const drole of ["lohn", "teamleiter"]) {
    it(`${drole} : lecture seule (boutons et champ inactifs, ligne qui le dit)`, async () => {
      const page = await seite({ drole, offen: false, sperreStand: true, toleranzStand: 20 });
      for (const t of ["pnv-sperre-an", "pnv-sperre-aus", "pnv-toleranz", "pnv-toleranz-speichern"]) expect(await page.locator(`[data-testid='${t}']`).isDisabled(), t).toBe(true);
      expect(await page.locator("[data-testid='pnv-nur-lesen']").innerText()).toContain("Recht „Wochenkontingent überschreiten freigeben“");
      expect(await page.locator("[data-testid='pnv-stand']").innerText()).toContain("Sperre an · Toleranz 20 %");
    }, 90000);
  }
});

describe("② tableau « Woche » et requêtes (Chromium)", () => {
  it("repliée : 0 requête ; ouverte : 1 ; semaine suivante : +1", async () => {
    const page = await seite({ drole: "einsatzleiter", offen: false });
    await page.waitForTimeout(150);
    expect(await page.evaluate(() => window.__lesen || 0)).toBe(0);
    expect(await page.locator("[data-testid='pnv-tabelle']").count()).toBe(0);
    await page.click("[data-testid='pnv-woche-schalter']");
    await page.waitForSelector("[data-testid='pnv-tabelle']");
    await page.waitForFunction(() => window.__lesen === 1);
    await page.click("[data-testid='pnv-vor']");
    await page.waitForFunction(() => window.__lesen === 2);
    await page.waitForSelector("[data-testid='pnv-nicht-geladen']");
  }, 90000);
  it("lignes, sources, états, filtres ; Einsatzleitung : freigeben puis zurücknehmen", async () => {
    const page = await seite({ drole: "einsatzleiter" });
    await page.waitForSelector("[data-testid='pnv-tabelle']");
    const zeilen = page.locator("tr[data-anker='stamm.pnv-zeile']");
    expect(await zeilen.count()).toBe(5);
    const txt = await page.locator("[data-testid='pnv-tabelle']").innerText();
    for (const s of ["Lohnbuchhaltung (gültig ab", "Vertragsart Geringfügig 40 h", "Wochenkontingent (Plan)", "kein Vertrag", "+20 %", "+5 %"]) expect(txt, s).toContain(s);
    const stufen = await zeilen.evaluateAll((tr) => tr.map((x) => [x.cells[0].innerText, x.dataset.stufe]));
    expect(stufen).toEqual([["Anna Beispiel", "frei"], ["Ben Muster", "ueber"], ["Carla Probe", "toleranz"], ["Dora Vorlage", "frei"], ["Emil Platzhalter", "ohne_vertrag"]]);
    await page.click("[data-testid='pnv-filter-ueber']");
    expect(await zeilen.count()).toBe(1);
    await page.click("[data-testid='pnv-filter-ohne']");
    expect(await zeilen.count()).toBe(1);
    expect(await zeilen.locator("input").count()).toBe(1);                 // le champ h/Woche « kein Vertrag »
    expect(await zeilen.locator("input").isDisabled()).toBe(false);         // HF3 : l'Einsatzleitung le saisit
    await zeilen.locator("input").fill("8");
    await zeilen.locator("input").press("Enter");
    await page.waitForFunction(() => (window.__mutiert || []).length === 1);
    expect(await page.evaluate(() => window.__mutiert[0].mitarbeiter.find((m) => m.id === "ma-5").planKontingentH)).toBe(8);
    await page.click("[data-testid='pnv-filter-toleranz']");
    expect(await zeilen.count()).toBe(1);
    await page.click("[data-testid='pnv-filter-alle']");
    const ben = page.locator("tr[data-stufe='ueber']");
    await ben.locator("[data-testid='pnv-freigeben']").click();
    await ben.locator("[data-testid='pnv-freigegeben']").waitFor();
    expect(await ben.locator("[data-testid='pnv-freigegeben']").innerText()).toMatch(/^freigegeben von Geschäftsführung Muster am /);
    await ben.locator("[data-testid='pnv-zuruecknehmen']").click();
    await ben.locator("[data-testid='pnv-freigeben']").waitFor();
    expect(await page.evaluate(() => window.__zeilen.map((z) => [z.ma_ref, !!z.weg]))).toEqual([["ma-2", true]]);
  }, 90000);
  it("une Freigabe donnée ailleurs est relue à l'ouverture ; Lohn la voit sans bouton", async () => {
    const page = await seite({ drole: "lohn", freigabeVorab: true });
    const ben = page.locator("tr[data-stufe='ueber']");
    await ben.locator("[data-testid='pnv-freigegeben']").waitFor();
    expect(await ben.locator("[data-testid='pnv-freigegeben']").innerText()).toContain("freigegeben von Einsatzleitung Muster am");
    expect(await page.locator("[data-testid='pnv-zuruecknehmen'], [data-testid='pnv-freigeben']").count()).toBe(0);
  }, 90000);
});

describe("② réglages : la logique (sans navigateur)", () => {
  it("toleranzEingabe : entiers 0–100 seulement", () => {
    expect(["0", "15", "100", " 20 "].map(toleranzEingabe)).toEqual([0, 15, 100, 20]);
    expect(["", "abc", "101", "-1", "12.5", null].map(toleranzEingabe)).toEqual([null, null, null, null, null, null]);
  });
  it("regelungAusKarte : invalide ou absente → 15 ; sperre seulement « an »", () => {
    expect(regelungAusKarte({})).toEqual({ sperre: false, toleranz: 15 });
    expect(regelungAusKarte({ "planung:vertrag_kontingent_sperre_1119": "ein", "planung:vertrag_kontingent_toleranz_1120": "x" })).toEqual({ sperre: false, toleranz: 15 });
    expect(regelungAusKarte({ "planung:vertrag_kontingent_sperre_1119": "an", "planung:vertrag_kontingent_toleranz_1120": "8" })).toEqual({ sperre: true, toleranz: 8 });
  });
  it("umschalten : relit frais AVANT d'écrire ; frais ≠ affiché → rien d'écrit ; lecture tombée → rien d'écrit", async () => {
    const appels = [];
    const setzen = async (f, w) => { appels.push([f, w]); };
    expect(await umschalten({ angezeigt: { sperre: false, toleranz: 15 }, feld: "sperre", neu: true, lesen: async () => ({ sperre: false, toleranz: 15 }), setzen }))
      .toEqual({ stand: { sperre: true, toleranz: 15 }, geschrieben: true, geaendert: false });
    expect(appels).toEqual([["sperre", "an"]]);
    expect(await umschalten({ angezeigt: { sperre: false, toleranz: 15 }, feld: "toleranz", neu: 20, lesen: async () => ({ sperre: false, toleranz: 12 }), setzen }))
      .toMatchObject({ geschrieben: false, geaendert: true, stand: { toleranz: 12 } });
    await expect(umschalten({ angezeigt: { sperre: false, toleranz: 15 }, feld: "sperre", neu: true, lesen: async () => { throw new Error("netz"); }, setzen })).rejects.toThrow("netz");
    expect(appels).toHaveLength(1);
  });
});
