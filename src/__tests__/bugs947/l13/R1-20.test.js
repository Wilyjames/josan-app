// ============================================================
//  BUGS-947 · L13 · R1-20 — LES VERSEMENTS REELS NE REMONTAIENT PAS.
//
//  La Statistik lisait `state:unterkunft`, les Zuordnungen et les
//  Vertraege, et JAMAIS `state:unterkunft_zahlungen` (§5D) : seul
//  dokumentation la lisait. Un loyer encaisse sur un mois que ni contrat
//  ni champ legacy ne chiffre valait donc 0 € dans les couts.
//
//  LA REGLE QUI NE BOUGE PAS : le Soll est l'autorite. Un mois DEJA
//  chiffre par son Soll ne recoit AUCUNE seconde position — « le suivi des
//  paiements est un autre regard sur la meme somme ».
// ============================================================
import { describe, it, expect } from "vitest";
import { kostenAusUnterkunft, abgeleiteteKosten } from "../../../modules/statistik/sammler.js";

// Une maison sans contrat et sans `kostenMonat` : son Soll vaut 0 partout.
// Les echeances de la cle soeur, elles, portent de l'argent reellement sorti.
const HAUS = { id: "uk-1", name: "Pension Speyer", baustelle: "Speyer Bf",
  plaetze: 4, vertragsBeginn: "2026-08-01" };
const ZAHL = (o = {}) => ({ id: "z-1", unterkunftId: "uk-1", vertragId: null,
  monat: "2026-08", betragSoll: 0, betragIst: 450.5, bezahltAm: "2026-08-05", ...o });

describe("R1-20 — un loyer paye est un cout, meme sans Soll", () => {
  it("le versement reel produit sa position, marquee (bezahlt)", () => {
    const out = kostenAusUnterkunft({ unterkuenfte: [HAUS] },
      { bisMonat: "2026-09", unterkunftZahlungen: [ZAHL()] });
    expect(out.map((p) => p.id)).toEqual(["unterkunft:ist:uk-1:2026-08"]);
    expect(out[0].betrag).toBe(450.5);
    expect(out[0].baustelle).toBe("Speyer Bf");
    expect(out[0].bezeichnung).toContain("(bezahlt)");
  });

  it("deux echeances du meme mois s'additionnent", () => {
    const out = kostenAusUnterkunft({ unterkuenfte: [HAUS] },
      { bisMonat: "2026-09",
        unterkunftZahlungen: [ZAHL(), ZAHL({ id: "z-2", betragIst: 49.5 })] });
    expect(out.length).toBe(1);
    expect(out[0].betrag).toBe(500);
  });

  it("un mois DEJA chiffre par son Soll n'a pas de seconde position", () => {
    const mitSoll = { ...HAUS, kostenMonat: 3000 };
    const out = kostenAusUnterkunft({ unterkuenfte: [mitSoll] },
      { bisMonat: "2026-08", unterkunftZahlungen: [ZAHL()] });
    expect(out.map((p) => p.id)).toEqual(["unterkunft:uk-1:2026-08"]);
    expect(out[0].betrag).toBe(3000);
  });

  it("une echeance jamais payee (betragIst 0) ne cree rien", () => {
    const out = kostenAusUnterkunft({ unterkuenfte: [HAUS] },
      { bisMonat: "2026-09", unterkunftZahlungen: [ZAHL({ betragIst: 0 })] });
    expect(out).toEqual([]);
  });

  it("un mois au-dela de `bisMonat` n'entre pas", () => {
    const out = kostenAusUnterkunft({ unterkuenfte: [HAUS] },
      { bisMonat: "2026-07", unterkunftZahlungen: [ZAHL()] });
    expect(out).toEqual([]);
  });

  it("le versement s'eclate par Baustelle quand une Zuordnung court", () => {
    const out = kostenAusUnterkunft({ unterkuenfte: [HAUS] },
      { bisMonat: "2026-08", unterkunftZahlungen: [ZAHL()],
        unterkunftZuordnungen: [{ id: "zo-1", unterkunftId: "uk-1",
          baustelle: "Mannheim Nord", von: "2026-08-01", bis: "",
          geplant: 4, tatsaechlich: 4 }] });
    expect(out.map((p) => p.id)).toEqual(["unterkunft:ist:zuordnung:zo-1:2026-08"]);
    expect(out[0].baustelle).toBe("Mannheim Nord");
  });

  it("`abgeleiteteKosten` transmet bien les Zahlungen", () => {
    const out = abgeleiteteKosten({ unterkunft: { unterkuenfte: [HAUS] },
      bisMonat: "2026-09", unterkunftZahlungen: [ZAHL()] });
    expect(out.some((p) => p.id === "unterkunft:ist:uk-1:2026-08")).toBe(true);
  });
});
