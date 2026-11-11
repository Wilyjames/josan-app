// VERDI le 11.11.2026 par la fenêtre « Correctifs antraege » (branche a/corr-antraege-1111) pour les cas du domaine
// antraege : (d) plus de 403 ma_status_lesen à l'ouverture (déjà couvert par P015-F5, commit 7aff8b7675 — repris vert,
// sans autre changement) et la moitié « décideur » de (a) (075-2 : antragZiel("abwesend"), logic.js:948). Banc repris de
// a/parcours-075-1111 (antraege-qm-browser.rouge.test.js), même scène (buehne.mjs), assertions de (d) et du témoin
// inchangées. Le libellé « Urlaub » de (a), (b) et (c) sont dans App.jsx (Lot C) : ils restent dans le banc rouge d'origine.
// En-tête d'origine : ROUGE VOULU : QM › Anträge — (a) la Krankmeldung masquée (typ « abwesend ») s'affiche « 🏖 Urlaub / Abwesenheit »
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
import { start } from "./buehne.mjs";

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

describe("PARCOURS 075 · QM, Anträge (lecture seule) — cas du domaine antraege", { timeout: 120000 }, () => {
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

  it("(a, part antraege) la Krankmeldung masquée n'est pas sans décideur", async () => {
    const z = await zeile(QM.page, "demo2");   // le serveur la livre au QM en typ « abwesend » (spec 040770)
    expect(z).toBeTruthy();
    expect(z).not.toMatch(/Entscheidung:\s*$/m);
    expect(z).toMatch(/Entscheidung: Geschäftsführung · Administrator/);
  });
});
