// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : un envoi en conflit (deux onglets, ou deux personnes) affiche « Kollision: state:notifv2 » — à verdir par la correction dans src/lib/fehlerKlartext.js (l.79)
// ============================================================
//  PARCOURS 028 (11.11.2026) — Einsatzleitung · Dokumentation › « Senden ».
//
//  JOUÉ AU NAVIGATEUR (monde de banc local) : la même Dokumentation envoyée
//  depuis deux onglets au même moment. Un onglet lit « ✓ Dokumentation an
//  Geschäftsführung gesendet », l'autre lit le toast rouge
//  « Kollision: state:notifv2 » — le nom interne d'une clé du magasin, sans
//  dire si la pièce est partie ni quoi faire.
//
//  CAUSE : `sSet` (src/supabase.js:386) lève `Error("Kollision: " + key)` ;
//  le toast passe par `toastText` → `fehlerKlartext` (App.jsx:3688), dont la
//  règle de collision (src/lib/fehlerKlartext.js:79) ne reconnaît que le mot
//  nu « kollision » (Haltegrund), pas « Kollision: <clé> » ni
//  « Kollision (veraltet): <clé> » (src/lib/storage.js:809).
//
//  ATTENDU : la phrase de la maison, KOLLISION_MELDUNG.
//  Témoins (verts) : le mot nu reste traduit ; une phrase allemande qui
//  contient « Kollision » (planning) n'est pas touchée.
// ============================================================
import { describe, it, expect } from "vitest";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";
import { KOLLISION_MELDUNG } from "../../lib/storage.js";

describe("Parcours 028 · le conflit d'écriture se dit en allemand", () => {
  it("témoin : le Haltegrund nu « kollision » est déjà traduit", () => {
    expect(fehlerKlartext("kollision")).toBe(KOLLISION_MELDUNG);
  });
  it("témoin : une phrase métier avec « Kollision » reste telle quelle", () => {
    expect(fehlerKlartext("Kollision mit Schicht am Montag")).toBe("Kollision mit Schicht am Montag");
    expect(fehlerKlartext("Kollision: Dokument 7 wurde inzwischen von jemand anderem geändert — die wartende Änderung wurde NICHT darübergeschrieben"))
      .toContain("Dokument 7 wurde inzwischen");
  });
  it("P028-3 · « Kollision: state:notifv2 » (sSet) devient la phrase de la maison", () => {
    const t = fehlerKlartext(new Error("Kollision: state:notifv2"));
    expect(t, "nom de clé interne montré à l'utilisateur").not.toMatch(/state:/);
    expect(t).toBe(KOLLISION_MELDUNG);
  });
  it("P028-3 · « Kollision (veraltet): state:dokumentationen » aussi", () => {
    expect(fehlerKlartext("Kollision (veraltet): state:dokumentationen")).toBe(KOLLISION_MELDUNG);
  });
});
