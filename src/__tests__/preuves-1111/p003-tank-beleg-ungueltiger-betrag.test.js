// BANC (vert sur la prod 145305cc56, la faute est corrigée) : « Beleg senden » envoie l'ancien Betrag valide quand le champ affiche une saisie refusée (« 🚗 », « -3 », « 25,555 ») — à verdir par la correction dans src/modules/maB3/TankBlattBeleg.jsx (l. 79-85 et 158-160 : suivre `onGueltig` des deux ZahlFeld et refuser l'envoi tant qu'une saisie est invalide)
// ============================================================
//  PARCOURS 003 (11.11.2026) · Mitarbeiter · Tank — F2 (MAJEUR).
//
//  JOUÉ DANS L'APP (build local, monde de banc) : Anfrage payée 25 €, feuille
//  « Tankbeleg senden », pièce jointe, Betrag « 25 » puis « 🚗 ». Le champ
//  affiche « 🚗 » et « Keine gültige Zahl … », le bouton reste actif ; le tap
//  envoie le Beleg avec belegBetrag = 25 (lu en base). ZahlFeld garde la
//  dernière valeur VALIDE chez le parent et la rétablit au blur
//  (« Wert unverändert ») ; TankBlattBeleg ne lit pas `onGueltig` : le
//  montant parti n'est pas celui que l'homme voyait. Ce montant fait la
//  Belegdifferenz (débit du Kraftstoff-Konto, retenue sur salaire).
//
//  CE QUE LE BANC TIENT (vrai TankBlattBeleg, Chromium) : une saisie refusée
//  n'envoie RIEN. Témoin vert : « 25 » seul part avec 25.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { Buffer } from "node:buffer";
import { buehneStarten } from "./tank-buehne.mjs";

let b = null;
beforeAll(async () => { b = await buehneStarten(); }, 180000);
afterAll(async () => { if (b && b.schliessen) await b.schliessen(); });

// Une image PNG grise de 2×2 (inventée) : la pièce exigée avant l'envoi.
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAEklEQVR4nGO4cuUKAwMDA5gGAEQnBkXgjYqMAAAAAElFTkSuQmCC", "base64");

async function belegMit(saisies) {
  const s = await b.seite("beleg");
  await s.page.locator(".mx-sheet.on input[type=file]").setInputFiles({ name: "beleg.png", mimeType: "image/png", buffer: PNG });
  await s.page.locator(".mx-sheet.on").getByText(/Datei angehängt/).waitFor({ timeout: 15000 });
  const betrag = s.page.locator(".mx-sheet.on input[inputmode=decimal]").nth(1);
  for (const t of saisies) { await betrag.fill(t); await s.page.waitForTimeout(150); }
  const knopf = s.page.locator(".mx-sheet.on [data-a=belegSenden]");
  const aktiv = await knopf.isEnabled();
  if (aktiv) await knopf.tap();
  await s.page.waitForTimeout(1200);
  const eingereicht = await s.page.evaluate(() => window.__eingereicht);
  await s.ctx.close();
  return { eingereicht, aktiv };
}

describe("PARCOURS 003 · F2 · le Betrag envoyé est celui qu'on voit", () => {
  it("témoin : « 25 » part avec 25", async () => {
    if (b.grund) { console.warn("banc muet : " + b.grund); return; }
    const r = await belegMit(["25"]);
    expect(r.aktiv).toBe(true);   // la pièce est bien jointe : le bouton s'ouvre
    expect(r.eingereicht).toEqual([{ belegBetrag: 25, kmStand: "" }]);
  }, 60000);

  for (const falsch of ["🚗", "-3", "25,555"]) {
    it(`« 25 » puis « ${falsch} » (refusé, affiché) : rien n'est envoyé`, async () => {
      if (b.grund) { console.warn("banc muet : " + b.grund); return; }
      expect((await belegMit(["25", falsch])).eingereicht).toEqual([]);
    }, 60000);
  }
});
