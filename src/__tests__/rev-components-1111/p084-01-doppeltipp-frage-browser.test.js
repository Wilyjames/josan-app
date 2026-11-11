// (repris de a/parcours-084-1111, vert depuis rev-components 21) — était ROUGE VOULU : un double tap sur un bouton qui pose une question (« Rückgabe bestätigen », « Stornieren ») ouvre la boîte et la referme aussitôt — à verdir par la correction dans
// src/components/Bestaetigen.jsx (l. 76-77 : le voile ne doit pas prendre un clic arrivé dans les ~400 ms qui suivent l'ouverture).
// ============================================================
//  PARCOURS 084 (11.11.2026) · P084-01 — LA BOÎTE QUI CLIGNE.
//  Mesuré au navigateur (profil Material / Lager, 1366 × 768 ; le même au
//  téléphone) : Mietmaterial › carte « Stromaggregat » › « ↩ Rückgabe
//  bestätigen » › date › double clic sur « ✓ Rückgabe bestätigen ». Le
//  premier clic ouvre la boîte « Rückgabe bestätigen » (FrageHost) ; le
//  second tombe sur son voile `.frage-bg`, dont le clic = « Abbrechen ». La
//  boîte disparaît, rien n'est écrit, aucun message : le geste « ne fait
//  rien ». Toutes les questions de la maison ont ce voile.
//  Attendu : après un double clic, la boîte est là et attend la réponse.
//  Sans Chromium, le harnais rend null et le banc se tait.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { starten, materialWelt, warten, CHROME } from "./harnisch-084.mjs";

let h = null;
beforeAll(async () => { h = await starten(); }, 600000);
afterAll(async () => { if (h) await h.schliessen(); }, 60000);

const miete = [{ id: "mi-2", bezeichnung: "Stromaggregat", menge: 2, vermieter: { name: "Verleih Erfunden" }, baustelle: "Baustelle Süd",
  beginn: "2026-10-21", rueckgabeGeplant: "2026-11-07", preisArt: "woche", preis: 120, nebenkosten: [], status: "im_einsatz" }];

describe("PARCOURS 084 · Material / Lager · Mietmaterial (1366 × 768)", () => {
  it.skipIf(!CHROME)("P084-01 · double clic sur « Rückgabe bestätigen » : la question reste ouverte", async () => {
    await h.saeen(materialWelt({ miete }));
    const page = await h.seite();
    await page.getByText("Mietmaterial").filter({ hasText: /^Mietmaterial/ }).first().click();
    await page.waitForSelector("[data-anker=material-miete]", { timeout: 30000 });
    const karte = page.locator("[data-anker=material-miete-karte]", { hasText: "Stromaggregat" }).first();
    await karte.locator("[data-anker=material-miete-rueckgabe]").click();
    await karte.locator("[data-anker=material-miete-rueckgabe-form] input").first().fill("2026-11-05");
    await karte.locator("[data-anker=material-miete-rueckgabe-bestaetigen]").dblclick();
    await warten(800);
    expect(await page.locator("[role=dialog].frage-bg").count()).toBe(1);
    // témoin : la boîte répond toujours ; « Rückgabe bestätigen » écrit le retour
    await page.locator("[role=dialog] button", { hasText: "Rückgabe bestätigen" }).last().click();
    await warten(1500);
    const m = (await h.magazin()).miete.find((x) => x.id === "mi-2");
    expect(m.rueckgabeIst).toBe("2026-11-05");
  }, 300000);
});
