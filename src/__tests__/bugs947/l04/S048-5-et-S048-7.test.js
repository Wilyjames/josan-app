// ============================================================
//  BUGS-947 · L04 · S048-5 / S048-7 — LA SCHICHT DE NUIT N ETAIT JAMAIS EN
//  CONFLIT.  `src/lib/diagnose.js` ueberschneidet.
//
//  Les deux bornes se comparaient en minutes depuis minuit, sans voir qu un
//  poste 22:00-06:00 FINIT LE LENDEMAIN : `bis` (360) etait plus petit que
//  `von` (1320), l intervalle devenait vide, et le meme homme pose a deux
//  endroits la meme nuit ne declenchait RIEN. C est le poste le plus courant
//  d un chantier ferroviaire.
// ============================================================
import { describe, it, expect } from "vitest";
import { diagnose } from "../../../lib/diagnose.js";

const befund = (r, id) => r.befunde.find((b) => b.pruefung === id);
const nacht = (baustelle, von, bis) => ({ maName: "Anna Weber", datum: "2026-08-11", von, bis, baustelle });

describe("BUGS-947 L04 · S048-5 / S048-7 · deux endroits la meme nuit", () => {
  it("① 22:00-06:00 et 23:00-02:00 sur deux chantiers : c est une contradiction", () => {
    const r = diagnose({ schichten: [nacht("Speyer", "22:00", "06:00"), nacht("Mannheim", "23:00", "02:00")] });
    const b = befund(r, "widerspruechliche_schichten");
    expect(b.schwere, "le meme homme ne peut pas etre aux deux").toBe("fehler");
    expect(b.betroffen.join(" ")).toContain("Anna Weber");
  });

  it("② la nuit qui touche le matin suivant d un AUTRE poste compte aussi", () => {
    const r = diagnose({ schichten: [nacht("Speyer", "22:00", "06:00"), nacht("Mannheim", "05:00", "13:00")] });
    expect(befund(r, "widerspruechliche_schichten").schwere).toBe("fehler");
  });

  it("③ et la garde ne crie pas pour deux postes qui NE se touchent pas", () => {
    const r = diagnose({ schichten: [nacht("Speyer", "06:00", "14:00"), nacht("Mannheim", "15:00", "22:00")] });
    expect(befund(r, "widerspruechliche_schichten").schwere, "un refus a tort finit desarme").toBe("hinweis");
  });

  it("④ deux nuits qui se suivent sans se chevaucher ne sont pas un conflit", () => {
    const r = diagnose({ schichten: [nacht("Speyer", "22:00", "02:00"), nacht("Mannheim", "02:00", "06:00")] });
    expect(befund(r, "widerspruechliche_schichten").schwere).toBe("hinweis");
  });
});
