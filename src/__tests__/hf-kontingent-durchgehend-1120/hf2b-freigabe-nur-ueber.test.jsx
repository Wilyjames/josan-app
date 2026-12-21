// ============================================================
//  HF2b 20.11 · ORDRE DU PROPRIÉTAIRE (20.11, ~16:00Z) : « à chaque fois on demande für diese Woche
//  freigeben. Ce n'est pas normal. Le Freigabe, c'est quand les 15 % ne sont pas respectés. Mais tout
//  doit se faire automatiquement. […] Le Freigabe n'intervient que quand les conditions ne sont pas
//  réunies et quand le pourcentage de tolérance est dépassé. »
//   · panneau de la pastille et écran « Planung nach Vertrag » : « Für diese Woche freigeben » SEULEMENT
//     au-delà de la tolérance (über) ; dans le contrat ou la tolérance : « keine Freigabe nötig … automatisch » ;
//   · le Mitarbeiter (pas de profil Disposition) ne lit pas les Freigaben : aucune requête, aucun 403.
//  Rouge sans le correctif : le bouton s'offrait pour CHAQUE personne sous contrat, et chaque poste de
//  Mitarbeiter lisait les Freigaben (403 au serveur).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buendeln, chromiumOeffnen } from "../mod-gemeinsam-1111/_chromium.js";
import { css } from "../../styles.js";
import { BUEHNE, mitParam } from "./_buehne.js";

const AN = { "planung:vertrag_kontingent_1119": "an", "planung:vertrag_kontingent_sperre_1119": "an", "planung:vertrag_kontingent_durchgehend_1120": "an" };
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });
const seite = async (p, warte) => {
  if (!c.browser) throw new Error("[hf2b] kein Chromium — ce banc ne prouve rien sans navigateur : " + c.grund);
  const page = await c.seite(mitParam(skript, p), { css });
  await page.waitForSelector(warte);
  return page;
};

describe("HF2b · la Freigabe ne se propose qu'au-delà de la tolérance (Chromium)", () => {
  it("pastille : Toleranz → « automatisch », pas de bouton ; über → bouton", async () => {
    const page = await seite({ modus: "marke", drole: "einsatzleiter", karte: AN }, "[data-anker='plan.vertrag-kontingent']");
    await page.click("[data-anker='plan.vertrag-kontingent'][data-stufe='toleranz']");
    const panel = page.locator("[data-anker='plan.vertrag-kontingent.panel']");
    await panel.waitFor();
    expect(await page.locator("[data-testid='kontingent-panel-freigeben']").count()).toBe(0);
    expect(await page.locator("[data-testid='kontingent-panel-automatisch']").innerText()).toMatch(/keine Freigabe nötig/);
    await page.keyboard.press("Escape");
    await page.click("[data-anker='plan.vertrag-kontingent'][data-stufe='ueber']");
    await page.waitForSelector("[data-testid='kontingent-panel-freigeben']");
    expect(await page.locator("[data-testid='kontingent-panel-automatisch']").count()).toBe(0);
    expect(page.fehler).toEqual([]);
  }, 90000);
  it("écran Woche : bouton seulement sur la ligne über ; Toleranz et frei disent « automatisch »", async () => {
    const page = await seite({ modus: "schirm", drole: "einsatzleiter", karte: AN }, "[data-anker='stamm.pnv-zeile']");
    expect(await page.locator("tr[data-stufe='ueber'] [data-testid='pnv-freigeben']").count()).toBe(1);
    expect(await page.locator("[data-testid='pnv-freigeben']").count()).toBe(1);
    for (const s of ["toleranz", "frei"]) {
      const z = page.locator(`tr[data-stufe='${s}']`).first();
      expect(await z.locator("[data-testid='pnv-automatisch']").innerText(), s).toMatch(/keine Freigabe nötig/);
    }
  }, 90000);
});

describe("HF2b · le Mitarbeiter ne lit pas les Freigaben", () => {
  it("clé AN : dispo:false → aucune lecture ; Disposition → une lecture", async () => {
    const F = await import("../../data/backendFlag.js"); F._readFromFuerBank(AN);
    const { kontingentDurchgehendMerken, _durchgehendFuerBank } = await import("../../lib/planung/kontingentDurchgehend.js");
    const lu = [];
    _durchgehendFuerBank({ lesen: async (w) => { lu.push(w); return []; } });
    const weeks = [{ tag: "23.11-29.11.26" }];
    expect(kontingentDurchgehendMerken({ sd: {}, weeks, dispo: false })).toBe(null);
    expect(lu).toEqual([]);
    await kontingentDurchgehendMerken({ sd: {}, weeks, dispo: true });
    expect(lu).toEqual([["23.11-29.11.26"]]);
  });
});
