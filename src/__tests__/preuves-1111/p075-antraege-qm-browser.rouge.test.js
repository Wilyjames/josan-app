// ROUGE VOULU : QM › Anträge — (a) la Krankmeldung masquée (typ « abwesend ») s'affiche « 🏖 Urlaub / Abwesenheit »
// avec « ⏳ Entscheidung: » VIDE ; (b) « ☎ Abwesenheit erfassen » est offert et « Erfassen » ne dit RIEN (exception
// non rattrapée « Keine Berechtigung … Abwesenheiten ») ; (c) la Lage lui demande « Anträge entscheiden » alors qu'il
// ne décide rien ; (d) l'ouverture d'Anträge tire un 403 (ma_status_lesen) — à verdir par la correction dans
// src/legacy/App.jsx (ANTRAG_META l.13146, Sec telefonisch l.13504 / telErfassen l.13314, Lage l.5683)
// et src/modules/antraege/components/SonstigeAntraegeBereich.jsx (StatusHeute l.448).
//
// PARCOURS 075 (QM · Anträge et Abwesenheit), 11.11.2026. Banc de COMPORTEMENT : l'app bâtie, dans Chromium,
// connectée comme le compte QM du monde de banc (scripts/r33/boot-bank) ; le serveur est PGlite avec toutes
// les migrations et la RLS du compte. Témoin : la Geschäftsführung voit la même ligne comme Krankmeldung.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { start, txt } from "./p075-buehne.mjs";

let W = null, QM = null, GF = null;
const zuAnsicht = (page, titel) => page.evaluate((t) => {
  const b = [...document.querySelectorAll("nav button, nav a")].find((x) => x.innerText.trim().replace(/\d+$/, "").trim() === t);
  if (b) b.click(); return !!b;
}, titel);
const zeile = (page, id) => page.evaluate((id) => {
  const z = document.querySelector(`[data-anker="teamleiter-antrag-urlaub"][data-id="${id}"]`); return z ? z.innerText : null;
}, id);

beforeAll(async () => {
  W = await start();
  QM = await W.konto("qm");
  GF = await W.konto("chefin");
}, 300000);
afterAll(async () => { if (W) await W.close(); });

describe("PARCOURS 075 · QM, Anträge (lecture seule)", { timeout: 120000 }, () => {
  it("(c) la Lage du QM ne lui demande pas de décider des Anträge", async () => {
    const t = await txt(QM.page);
    expect(t).toContain("Jetzt erledigen");
    expect(t).not.toContain("Anträge entscheiden");
  });

  it("(d) ouvrir Anträge ne tire aucune requête refusée", async () => {
    const n0 = QM.log.reqs.length;
    expect(await zuAnsicht(QM.page, "Anträge")).toBe(true);
    await QM.page.waitForSelector('[data-anker="antr"]', { timeout: 30000 });
    await QM.page.waitForTimeout(2500);
    expect(QM.log.reqs.slice(n0).filter((r) => r.st >= 400).map((r) => `${r.st} ${r.m} ${r.p}`)).toEqual([]);
  });

  it("témoin : la GF voit demo2 comme Krankmeldung, avec ses décideurs", async () => {
    expect(await zuAnsicht(GF.page, "Anträge")).toBe(true);
    await GF.page.waitForSelector('[data-anker="antr"]', { timeout: 30000 });
    const z = await zeile(GF.page, "demo2");
    expect(z).toContain("Krankmeldung");
  });

  it("(a) la Krankmeldung masquée n'est ni « Urlaub » ni sans décideur", async () => {
    const z = await zeile(QM.page, "demo2");   // le serveur la livre au QM en typ « abwesend » (spec 040770)
    expect(z).toBeTruthy();
    expect(z).not.toContain("Urlaub");
    expect(z).not.toMatch(/Entscheidung:\s*$/m);
  });

  it("(b) le QM n'a pas de saisie téléphonique ; aucune exception non rattrapée", async () => {
    const offen = await QM.page.getByText("Abwesenheit erfassen").count();
    if (offen) {   // si l'écran l'offre quand même, « Erfassen » doit DIRE quelque chose et ne rien lever
      await QM.page.getByText("Abwesenheit erfassen").first().click();
      await QM.page.locator(".tel-form .jw-knopf").first().click();
      await QM.page.locator("[role=option]").nth(1).click();
      await QM.page.locator(".tel-form input[type=date]").nth(0).fill("2026-11-24");
      await QM.page.getByText("Erfassen", { exact: false }).last().click();
      await QM.page.waitForTimeout(2500);
    }
    expect(QM.log.konsole.filter((k) => k.startsWith("PAGEERROR"))).toEqual([]);
    expect(offen).toBe(0);
  });
});
