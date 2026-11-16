// ROUGE VOULU : l'étape ② de « Neue Kraftstoff-Anfrage » montre au Mitarbeiter un numéro de ticket interne « (n°76) » — à verdir par la correction dans src/modules/kraftstoff/components/KraftstoffAnfrage.jsx (l. 872 : retirer « (n°76) » du texte affiché)
// ============================================================
//  PARCOURS 003 (11.11.2026) · Mitarbeiter · Tank — F4 (mineur).
//  Tank → « Neue Anfrage » → étape ② : « … Straße UND Ort sind Pflicht
//  (n°76), sonst kann die Anfrage nicht gesendet werden. » « n°76 » est un
//  numéro de l'inventaire des défauts (commentaires du code), pas un mot pour
//  le Mitarbeiter ; aucune autre phrase de l'app n'en montre.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buehneStarten } from "./tank-buehne.mjs";

let b = null;
beforeAll(async () => { b = await buehneStarten(); }, 180000);
afterAll(async () => { if (b && b.schliessen) await b.schliessen(); });

describe("PARCOURS 003 · F4 · aucun numéro interne dans l'assistant Tank", () => {
  it("étape ② : le texte affiché ne contient aucun « n°<chiffre> »", async () => {
    if (b.grund) { console.warn("banc muet : " + b.grund); return; }
    const s = await b.seite("neu");
    await s.page.locator(".kfs-motiv", { hasText: "Materialabholung" }).tap();
    await s.page.locator("button.kfs-weiter").tap();
    await s.page.waitForSelector("[data-anker='kraftstoff.ziel-adresse']");
    const text = await s.page.locator(".mx-sheet.on").innerText();
    expect(text).toContain("Straße UND Ort sind Pflicht");   // le bon écran
    expect(text).not.toMatch(/n°\s*\d/);
    await s.ctx.close();
  }, 60000);
});
