// ============================================================
//  AUDIT M2.a2-plan (13.11.2026) — banc ROUGE, duplication d'un jour.
//
//  FAUTE-A2-plan-06 : « Tag duplizieren » en mode « überschreiben » remplace
//  la personne du jour cible sans la nommer. `tagDuplizieren` ne rend que
//  `kopiert` ; l'écran (App.jsx dupAusfuehren) n'appelle donc pas
//  `meldeEntfernt` : la personne retirée (même confirmée) n'est pas prévenue.
//  Exigence : le geste jumeau `aenderungUebertragen` rend `bericht.entfernt`
//  (aenderungUebertragen.js:39, :239) et l'écran prévient chaque retiré
//  (App.jsx:8218) ; « Un MA CONFIRMÉ retiré/remplacé doit être PRÉVENU —
//  sinon il se présente au chantier » (App.jsx, au-dessus de meldeEntfernt).
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../lib/woche.js";
import { tagDuplizieren, DUP_MODUS } from "../../lib/tagDuplizieren.js";
import { aenderungUebertragen } from "../../lib/aenderungUebertragen.js";

const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
function kasten() {
  const b = emptyBlock();
  for (const d of [0, 1]) { b.titles[d] = "Musterstadt"; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "Musterbahn" }; }
  const zeile = { perDay: Array.from({ length: 7 }, () => leer()) };
  zeile.perDay[0] = { ...leer(), funktion: "100 SI", gemeldet: "Person Neu", maId: "ma-neu" };
  zeile.perDay[1] = { ...leer(), funktion: "100 SI", gemeldet: "Person Alt", maId: "ma-alt" };
  b.pers = [zeile];
  return b;
}

describe("FAUTE-A2-plan-06 — la duplication qui écrase nomme qui elle retire", () => {
  it("le jumeau `aenderungUebertragen` nomme le retiré (référence)", () => {
    const r = aenderungUebertragen(kasten(), 0, 1, { posten: ["team:0"], modus: "ueberschreiben" });
    // référence seulement : on documente la forme du jumeau, sans en dépendre pour le rouge
    expect(r && (r.refus || r.bericht)).toBeTruthy();
  });

  it("lundi → mardi en « überschreiben » : la personne de mardi remplacée est rendue", () => {
    const r = tagDuplizieren(kasten(), 0, 1, { modus: DUP_MODUS.UEBERSCHREIBEN });
    expect(r.refus).toBeUndefined();
    expect(r.block.pers[0].perDay[1].gemeldet).toBe("Person Neu");   // mardi écrasé
    const entfernt = (r.kopiert && r.kopiert.entfernt) || r.entfernt || (r.bericht && r.bericht.entfernt) || [];
    // ROUGE : rien ne dit que « Person Alt » a perdu son mardi — l'écran ne peut pas la prévenir.
    expect(entfernt.map((e) => e.gemeldet || e.name)).toContain("Person Alt");
  });
});
