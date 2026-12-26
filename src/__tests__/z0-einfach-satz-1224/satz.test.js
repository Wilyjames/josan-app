// Z0 · 24.12.2026 — die einfache Phrase über den Zahlen : dieselben Zahlen wie die Zeile darunter, in Worten ; nicht gelesen : nichts.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { einfachSatz, mitlesenStand } from "../../components/zeilenWorte.js";
describe("einfachSatz", () => {
  it("sagt die Zeilen und die dringenden, in ganzen Sätzen", () => {
    expect(einfachSatz({ offen: 35, rot: 14, faelle: 170 })).toBe("Bei dir liegen 35 Sachen. 14 davon sind dringend: Fang dort an.");
    expect(einfachSatz({ offen: 5, rot: 1 })).toBe("Bei dir liegen 5 Sachen. Eine davon ist dringend: Fang dort an.");
    expect(einfachSatz({ offen: 5, rot: 0 })).toBe("Bei dir liegen 5 Sachen. Keine davon ist dringend.");
    expect(einfachSatz({ offen: 3, rot: 3 })).toBe("Bei dir liegen 3 Sachen. Alle sind dringend.");
    expect(einfachSatz({ offen: 1, rot: 1 })).toBe("Bei dir liegt 1 Sache. Sie ist dringend."); expect(einfachSatz({ offen: 1, rot: 0 })).toBe("Bei dir liegt 1 Sache. Sie ist nicht dringend.");
  });
  it("nichts offen : das sagt sie ; nicht gelesen, oder nur weitere Punkte : sie schweigt ; nie mehr dringende als Zeilen", () => {
    expect(einfachSatz({ offen: 0, rot: 0 })).toBe("Bei dir liegt gerade nichts."); expect(einfachSatz(null)).toBe(""); expect(einfachSatz(undefined)).toBe(""); expect(einfachSatz({ offen: 0, rot: 0, weitere: 2 })).toBe("");
    // Unterkunft, 26.12. : eine Zeile im Kompass, eine Karte daneben, und nur die Karte ist dringend
    expect(einfachSatz({ offen: 1, rot: 1, weitere: 1, weitereRot: 1 })).toBe("Bei dir liegt 1 Sache. Sie ist nicht dringend. Dazu 1 weiterer Punkt, dringend.");
    expect(einfachSatz({ offen: 2, rot: 2, weitere: 3, weitereRot: 1 })).toBe("Bei dir liegen 2 Sachen. Eine davon ist dringend: Fang dort an. Dazu 3 weitere Punkte, 1 dringend.");
    expect(einfachSatz({ offen: 35, rot: 10, weitere: 3, weitereRot: 1 })).toBe("Bei dir liegen 35 Sachen. 10 davon sind dringend: Fang dort an.");
    expect(einfachSatz({ offen: 2, rot: 9 })).toBe("Bei dir liegen 2 Sachen. Alle sind dringend.");
  });
  it("solange noch etwas lädt und bisher nichts der Person gehört : nur, was gelesen ist ; nie erst « Bei dir liegen » und dann « Dir selbst ist nichts zugeteilt » (25.12.)", () => {
    const fremd = [{ meins: false }, { meins: false }], b = { offen: 3, rot: 1 };
    expect(einfachSatz(b, mitlesenStand(fremd, false))).toBe("Bisher gelesen: 3 Sachen, zuständig sind andere. Der Rest wird noch geladen."); expect(einfachSatz({ offen: 1, rot: 0 }, mitlesenStand(fremd, false))).toBe("Bisher gelesen: 1 Sache, zuständig sind andere. Der Rest wird noch geladen.");
    expect(einfachSatz(b, mitlesenStand(fremd, true))).toBe("Dir selbst ist nichts zugeteilt. Du siehst 3 Sachen mit, zuständig sind andere. Eine davon ist dringend.");
    for (const ganz of [true, false]) { expect(einfachSatz(b, mitlesenStand([...fremd, { meins: true }], ganz))).toBe("Bei dir liegen 3 Sachen. Eine davon ist dringend: Fang dort an."); expect(mitlesenStand([{ id: "ohne Angabe" }], ganz)).toEqual({ mitlesen: false, offen: false }); expect(mitlesenStand([], ganz)).toEqual({ mitlesen: false, offen: false }); }
    for (const f of ["src/modules/assistent/components/HeuteListe.jsx", "src/modules/smart/components/LageNeu.jsx", "src/modules/zwillingNeu/mein/MeinZwillingNeu.jsx", "src/modules/wilyPlattform1224/daten/liste.js"]) { const q = fs.readFileSync(f, "utf8"); expect(q, f).toContain("mitlesenStand("); expect(q, f).not.toMatch(/einfachSatz\([^)]*\{ mitlesen:/); }
  });
  it("Mein digitaler Zwilling : die Phrase steht im Kopf vor den Zahlen, hinter dem Schalter, und nur wenn gelesen", () => {
    const q = fs.readFileSync("src/modules/zwillingNeu/mein/MeinZwillingNeu.jsx", "utf8"), i = q.indexOf('data-anker="zn.satz"'), j = q.indexOf('className="zn-tafel-zahl"');
    expect(i).toBeGreaterThan(0); expect(i).toBeLessThan(j); expect(q).toContain("const satzDa = !!(bestand && zwillingEinsAn() && einfachSatz(bestand, mitlesenStand(karten, ganz)))"); expect(q).toContain("satzDa ? nurFaelle(bestand.faelle) : zeilenFaelle(bestand.offen, bestand.faelle, bestand.rot)");   // CSS-BUERO : unter der Phrase nur, was sie nicht sagt ; JUMEAU-2 : avec « nur mitlesen »
    expect(q).toContain("faelleDa = !satzDa || (bestand.faelle && bestand.faelle !== bestand.offen) || bestand.spaeter");   // MA-TELEFON : « 23 Fälle » sous « 23 Sachen » ne dit rien de plus : la ligne tombe
  });
});
