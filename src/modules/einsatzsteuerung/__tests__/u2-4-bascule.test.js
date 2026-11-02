// ============================================================
//  E2 · U2.4 — LA BASCULE MESURÉE AVANT D'ÊTRE FAITE.
//
//  D1-④ : « afficher les deux classements côte à côte et regarder où ils
//  divergent. S'ils divergent partout, ce n'est pas le nouveau qui est faux :
//  c'est que l'ancien pilotait la maison depuis des mois. Il faut le savoir
//  AVANT de basculer, pas le découvrir dans le premier planning raté. »
//
//  LA MESURE DU 14.08, SUR LA PRODUCTION — 69 Mitarbeiter :
//    ★ anciennes renseignées ...... 0  (0 %)
//    événements de notation ....... 3  (4,3 %)
//  La divergence est NULLE — et le motif n'est PAS la concordance : ni l'une
//  ni l'autre note ne pilote. `GEWICHT.note = 8` multiplie zéro pour tout le
//  monde depuis toujours.
//
//   F1  divergence nulle quand AUCUN système n'a de données — et la sortie
//       dit POURQUOI, sinon un 0 se lit « tout va bien ».
//   F2  le cas que le concept redoutait est détectable : si l'ancien avait
//       des ★ et le nouveau pas, la bascule RETIRE un classement actif.
//   F3  quand les deux sont peuplés, les changements de rang se comptent.
//   F4  la dimension éteinte met le nouveau à 0 pour tout le monde.
// ============================================================
import { describe, it, expect } from "vitest";
import { bascheVergleich } from "../logic.js";

const ev = (d) => ({ quelle: "manuell", delta: d, ts: "2026-08-01T08:00:00Z" });

describe("U2.4 — la bascule mesurée", () => {
  it("F1 · divergence nulle SANS données — et la sortie dit pourquoi", () => {
    // L'etat reel de la production : 0 etoile, couverture de notation trop
    // faible. Les deux classements sont plats.
    const k = [{ maId: "a", ereignisse: [] }, { maId: "b", ereignisse: [] },
      { maId: "c", ereignisse: [ev(-5)] }];
    const v = bascheVergleich(k, { alteNoten: {} });
    expect(v.platzwechsel).toBe(0);
    // …et les deux nombres qui empechent de lire ce 0 comme « tout va bien »
    expect(v.alteNotenGesetzt).toBe(0);
    expect(v.abdeckung).toEqual({ mitDaten: 1, gesamt: 3 });
    expect(v.dimensionAktiv, "1 sur 3 : sous le seuil").toBe(false);
  });

  it("F2 · le cas redouté est détectable : basculer RETIRE un classement actif", () => {
    // Si l'ancien pilotait vraiment (des etoiles partout) et que le nouveau
    // n'a pas de donnees, la bascule ferait disparaitre un classement.
    const k = [{ maId: "a", ereignisse: [] }, { maId: "b", ereignisse: [] }];
    const v = bascheVergleich(k, { alteNoten: { a: 5, b: 1 } });
    expect(v.alteNotenGesetzt, "l ancien pilotait").toBe(2);
    expect(v.dimensionAktiv, "le nouveau n a rien").toBe(false);
    expect(v.zeilen.find((z) => z.maId === "a").altPunkte).toBe(40);
    expect(v.zeilen.find((z) => z.maId === "a").neuPunkte).toBe(0);
    // la difference est NEGATIVE et visible : c est le signal d alerte
    expect(v.zeilen.find((z) => z.maId === "a").differenz).toBe(-40);
  });

  it("F3 · quand les deux sont peuplés, les changements de rang se comptent", () => {
    const k = [
      { maId: "a", ereignisse: [ev(-30)] },   // note 70 -> 28
      { maId: "b", ereignisse: [ev(-2)] },    // note 98 -> 39,2
    ];
    const v = bascheVergleich(k, { alteNoten: { a: 5, b: 1 } }); // a=40, b=8
    expect(v.dimensionAktiv).toBe(true);
    expect(v.altRang).toEqual(["a", "b"]);
    expect(v.neuRang, "le nouveau inverse l ordre").toEqual(["b", "a"]);
    expect(v.platzwechsel).toBeGreaterThan(0);
  });

  it("F4 · dimension éteinte → le nouveau vaut 0 pour tout le monde", () => {
    const k = [{ maId: "a", ereignisse: [] }, { maId: "b", ereignisse: [] },
      { maId: "c", ereignisse: [] }];
    const v = bascheVergleich(k, { alteNoten: {} });
    expect(v.dimensionAktiv).toBe(false);
    expect(v.zeilen.every((z) => z.neuPunkte === 0)).toBe(true);
  });
});
