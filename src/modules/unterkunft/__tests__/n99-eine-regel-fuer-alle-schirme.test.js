// ============================================================
//  12.08 · DÉFAUT n°99 — LE QUATRIÈME LECTEUR DU MÊME FAIT.
//
//  Mesuré à l'écran, onglet « Unterkünfte », sur FINALTEST-UK-01 (12 places,
//  3 geplant / 0 tatsächlich) :
//
//      pastille        « 0/12 BELEGT »        ← et AMBRE, parce que sa couleur
//                                               vient de max(geplant,tats.) = 3
//      dix pixels plus bas  « 🛏 9 Plätze frei »   ← 0 + 9 ≠ 12
//
//  Le n°97 avait nommé `geplant` dans TROIS panneaux. Ce quatrième ne l'avait
//  pas reçu. C'est la troisième fois qu'une correction doit voyager à la main
//  (n°50 → n°96, puis n°97 → ici), et la troisième fois qu'elle reste en
//  chemin. On arrête de la recopier : `belegungSagen` devient la seule façon
//  de dire une occupation, et les écrans l'appellent.
//
//  Ce banc ne garde pas des libellés — il garde l'INVARIANT :
//      belegt + (geplant − belegt, s'il y a réservation) + frei = kapazität
//  Un écran ne peut plus afficher deux nombres qui ne ferment pas, à moins de
//  ne pas appeler cette fonction — et cela se lit dans le code.
// ============================================================
import { describe, it, expect } from "vitest";
import { belegungSagen, belegungsAnzeige, kapazitaetsBilanz } from "../logic.js";

const HEUTE = new Date("2026-08-12T12:00:00");
const UK = { id: "u1", name: "FINALTEST-UK-01", plaetze: 12, kostenMonat: 3000, status: "Aktiv" };
const zuo = (geplant, tatsaechlich) => [{ id: "z1", unterkunftId: "u1",
  baustelle: "BAU-1", von: "2026-08-11", bis: "", geplant, tatsaechlich, beendet: false }];

/** Ce que le lecteur additionne à l'écran, dans l'ordre où il le lit. */
const summeAmSchirm = (a) => a.belegt + (a.zeigeGeplant ? a.geplant - a.belegt : 0) + a.frei;

describe("n°99 · une seule règle pour dire une occupation", () => {
  it("① le cas du défaut : 3 réservées, 0 occupées — les nombres ferment", () => {
    const a = belegungsAnzeige(UK, zuo(3, 0), HEUTE);
    expect(a.belegt).toBe(0);
    expect(a.geplant).toBe(3);
    expect(a.frei).toBe(9);
    expect(a.zeigeGeplant, "sans lui, 0 + 9 ne fait pas 12").toBe(true);
    expect(summeAmSchirm(a)).toBe(12);
  });

  it("② prévu = réel : on se tait, pas de troisième nombre pour rien", () => {
    const a = belegungsAnzeige(UK, zuo(8, 8), HEUTE);
    expect(a.zeigeGeplant).toBe(false);
    expect(a.belegt).toBe(8);
    expect(summeAmSchirm(a)).toBe(12);
  });

  it("③ occupation partielle : les deux se disent, et la somme tient", () => {
    const a = belegungsAnzeige(UK, zuo(8, 2), HEUTE);
    expect(a.belegt).toBe(2);
    expect(a.geplant).toBe(8);
    expect(a.frei).toBe(4);
    expect(summeAmSchirm(a)).toBe(12);
  });

  it("④ maison vraiment vide : rien à nommer", () => {
    const a = belegungsAnzeige(UK, [], HEUTE);
    expect(a.belegt).toBe(0);
    expect(a.zeigeGeplant).toBe(false);
    expect(a.frei).toBe(12);
    expect(summeAmSchirm(a)).toBe(12);
  });

  it("⑤ la carte connaît des occupants nommés que le bilan ignore", () => {
    // `belegungAm` lit les Belegungen écrites à la main ; la carte passe leur
    // nombre en plancher. Il ne doit jamais être écrasé par un tatsächlich
    // plus petit — sinon on efface des gens à l'écran.
    const a = belegungsAnzeige(UK, zuo(3, 0), HEUTE, 2);
    expect(a.belegt, "deux personnes sont nommées : elles comptent").toBe(2);
    expect(a.zeigeGeplant, "3 réservées > 2 nommées").toBe(true);
    const b = belegungsAnzeige(UK, zuo(3, 3), HEUTE, 1);
    expect(b.belegt, "le tatsächlich l'emporte s'il est plus grand").toBe(3);
    expect(b.zeigeGeplant).toBe(false);
  });

  it("⑥ le KPI global agrège des bilans — la MÊME fonction les dit", () => {
    // C'est le point du n°99 : l'écran d'ensemble et la carte ne doivent pas
    // avoir deux façons de parler. On lui donne une somme, pas une maison.
    const b1 = kapazitaetsBilanz(UK, zuo(3, 0), HEUTE);
    const b2 = kapazitaetsBilanz({ ...UK, id: "u2", plaetze: 6 },
      [{ id: "z2", unterkunftId: "u2", von: "2026-08-01", bis: "", geplant: 2, tatsaechlich: 2 }], HEUTE);
    const gesamt = belegungSagen({
      kapazitaet: b1.kapazitaet + b2.kapazitaet,
      geplant: b1.geplant + b2.geplant,
      tatsaechlich: b1.tatsaechlich + b2.tatsaechlich,
      frei: b1.frei + b2.frei,
    });
    expect(gesamt.kapazitaet).toBe(18);
    expect(gesamt.belegt).toBe(2);
    expect(gesamt.geplant).toBe(5);
    expect(gesamt.frei).toBe(13);
    expect(summeAmSchirm(gesamt), "18 places, et rien ne se perd").toBe(18);
  });

  it("⑦ un bilan absent ne fait pas tomber l'écran", () => {
    const a = belegungSagen(null);
    expect(a).toEqual({ belegt: 0, kapazitaet: 0, geplant: 0, frei: 0, zeigeGeplant: false });
  });
});
