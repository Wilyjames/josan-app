// ============================================================
//  AUDIT MODUL bestaetigung · 11.11.2026 · M3 — UNE VALEUR ILLISIBLE DANS
//  `state:wa` BLANCHISSAIT TOUTE LA DISPO.
//
//  `unbestaetigteZeilen` calculait la deadline par
//  `new Date(new Date(gesendetAm).getTime() + 24 h).toISOString()` : sur une
//  date illisible, `toISOString()` LÈVE (RangeError). Or ce calcul tourne dans
//  le rendu du header Dispo (`useUnbestaetigt`, badge) : une seule entrée
//  abîmée (import, ancienne forme « iso|canal ») et l'écran entier tombait.
//  `vorZeit` rendait de son côté « vor NaN T ».
//  Après : la ligne reste (le plan EST noté envoyé — `schichtFreigegeben` lit
//  la même clé), sans deadline ni retard inventés ; l'ancienneté se tait.
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../lib/woche.js";
import { wKey, wochenStatus } from "../../modules/bestaetigung/logic.js";
import { unbestaetigteZeilen, vorZeit } from "../../modules/bestaetigung/rueck.js";

const TAG = "12.10-18.10.26";
function woche() {
  const b = emptyBlock();
  b.titles[2] = "Bf Beispielstadt";
  b.days[2] = { ...b.days[2], uhrzeit: "07:00-15:00", kunde: "Kunde" };
  const row = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
  row.perDay[2] = { funktion: "100 SI", gemeldet: "Ada Beispiel", abgerechnet: "", auto: "" };
  b.pers.push(row);
  return { tag: TAG, monday: new Date(2026, 9, 12).toISOString(), blocks: [b] };
}
const jetzt = new Date(2026, 9, 13, 8, 0);

describe("M3 · un tampon d'envoi illisible ne fait pas tomber le board", () => {
  for (const kaputt of ["kaputt", "2026-10-12T08:00:00.000Z|whatsapp", "0000-99-99"]) {
    it(`« ${kaputt} » : la ligne reste, sans deadline ni retard`, () => {
      const w = woche();
      let zeilen;
      expect(() => { zeilen = unbestaetigteZeilen(w, wochenStatus(w, {}, {}),
        { waState: { [wKey(TAG, "Ada Beispiel")]: kaputt }, jetzt }); }).not.toThrow();
      expect(zeilen).toHaveLength(1);
      expect(zeilen[0].gesendetAm).toBe(kaputt);            // l'envoi reste noté
      expect(zeilen[0].deadline).toBe(null);
      expect(zeilen[0].ueberfaellig).toBe(false);
    });
  }

  it("`vorZeit` ne dit pas « vor NaN T »", () => {
    expect(vorZeit("kaputt", jetzt)).toBe("");
  });

  it("GARDE · un tampon lisible garde sa deadline de 24 h et son retard", () => {
    const w = woche();
    const am = new Date(2026, 9, 12, 7, 0).toISOString();
    const [z] = unbestaetigteZeilen(w, wochenStatus(w, {}, {}),
      { waState: { [wKey(TAG, "Ada Beispiel")]: am }, jetzt });
    expect(z.deadline).toBe(new Date(2026, 9, 13, 7, 0).toISOString());
    expect(z.ueberfaellig).toBe(true);
    expect(vorZeit(am, jetzt)).toBe("vor 25 h");
  });
});
