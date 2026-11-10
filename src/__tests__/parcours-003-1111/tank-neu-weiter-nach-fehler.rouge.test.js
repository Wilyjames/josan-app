// ROUGE VOULU : après un refus de l'assistant « Neue Kraftstoff-Anfrage », « Weiter » glisse sous le bord de la feuille et le doigt tombe sur « Abbrechen » — à verdir par la correction dans src/modules/kraftstoff/components/KraftstoffAnfrage.jsx (l. 443-449 et 1086-1095 : ramener la rangée .kfs-nav dans la vue quand `fehler` naît)
// ============================================================
//  PARCOURS 003 (11.11.2026) · Mitarbeiter · Tank — F1 (MAJEUR).
//
//  JOUÉ DANS L'APP (build de prod local, monde de banc, compte mitarbeiter) :
//  Tank → « Neue Anfrage » → « Sonstiges » sans mot → « Weiter » : le refus
//  « Sonstiges: ein Wort zum Grund ist Pflicht » s'insère AU-DESSUS de la
//  rangée Zurück/Weiter, qui vit dans le corps défilant de la feuille
//  (.mx-sh-b). La rangée passe sous le bord visible ; au point où était
//  « Weiter », il y a le pied fixe de la feuille : « Abbrechen ». Mesuré :
//  390×844, Weiter 759..807 sous le pied 760..844 ; 1366×768, Weiter
//  invisible, pied 627..707. Un second tap ferme la feuille (le brouillon
//  survit, il faut tout rouvrir). Même chose à l'étape ② (« Lager » refusé).
//
//  CE QUE LE BANC TIENT (vrais composants, vraie feuille de style,
//  Chromium) : après chaque refus, le centre de « Weiter » est « Weiter ».
//  Témoin vert : avant tout refus, le premier tap atteint bien « Weiter ».
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buehneStarten, amPunkt } from "./tank-buehne.mjs";

let b = null;
beforeAll(async () => { b = await buehneStarten(); }, 180000);
afterAll(async () => { if (b && b.schliessen) await b.schliessen(); });

const FENSTER = [{ breite: 390, hoehe: 844 }, { breite: 1366, hoehe: 768 }];
const tippen = async (s, sel) => { const l = s.page.locator(sel).first(); if (s.mobil) await l.tap(); else await l.click(); };

describe("PARCOURS 003 · F1 · « Weiter » reste sous le doigt après un refus", () => {
  for (const f of FENSTER) {
    it(`${f.breite}×${f.hoehe} · témoin : avant tout refus, « Weiter » est touchable`, async () => {
      if (b.grund) { console.warn("banc muet : " + b.grund); return; }
      const s = await b.seite("neu", f);
      expect(await amPunkt(s.page, "button.kfs-weiter")).toBe("Weiter ›");
      await s.ctx.close();
    }, 60000);

    it(`${f.breite}×${f.hoehe} · étape ① « Sonstiges » sans mot : le refus se lit ET « Weiter » reste touchable`, async () => {
      if (b.grund) { console.warn("banc muet : " + b.grund); return; }
      const s = await b.seite("neu", f);
      await tippen(s, ".kfs-motiv:has-text('Sonstiges')");
      await tippen(s, "button.kfs-weiter");
      await s.page.waitForSelector(".errbox");
      await s.page.waitForTimeout(300);
      expect(await s.page.locator(".errbox").innerText()).toContain("Sonstiges");
      expect(await amPunkt(s.page, ".errbox")).not.toBe("Abbrechen");
      expect(await amPunkt(s.page, "button.kfs-weiter")).toBe("Weiter ›");
      await s.ctx.close();
    }, 60000);

    it(`${f.breite}×${f.hoehe} · étape ② Ziel « Lager » refusé : « Weiter » reste touchable`, async () => {
      if (b.grund) { console.warn("banc muet : " + b.grund); return; }
      const s = await b.seite("neu", f);
      await tippen(s, ".kfs-motiv:has-text('Materialabholung')");
      await tippen(s, "button.kfs-weiter");
      await s.page.waitForSelector("[data-anker='kraftstoff.ziel-adresse']");
      await s.page.fill("[data-anker='kraftstoff.ziel-adresse']", "Lager");
      await s.page.keyboard.press("Tab");
      await s.page.waitForTimeout(800);
      await tippen(s, "button.kfs-weiter");
      await s.page.waitForSelector(".errbox");
      await s.page.waitForTimeout(300);
      expect(await amPunkt(s.page, "button.kfs-weiter")).toBe("Weiter ›");
      await s.ctx.close();
    }, 60000);
  }
});
