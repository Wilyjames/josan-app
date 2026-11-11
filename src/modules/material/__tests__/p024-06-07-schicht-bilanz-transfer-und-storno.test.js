// ============================================================
//  11.11.2026 · M1.c-material · P024-06 + P024-07 (parcours 024, Einsatzleiter,
//  « Lage & Verbrauch » d'une Schicht) — le bilan de Schicht comptait faux ce
//  qui est encore dehors. Ce bilan nourrit aussi Checkliste et Leistungsnachweis.
//
//  P024-06 — sorti 10, rendu 4, transféré 4 → « Noch draußen 6 », « 3 Scans /
//  2 Ereignisse ». Le retour de 4 et la jambe « départ » du transfert de 4
//  (deux ids, deux gestes) portaient la même empreinte (`ereignisSchluessel`)
//  et `bewegungenEntdoppeln` les fusionnait. Attendu : 2 dehors, 3 événements.
//  P024-07 — sorti 2, « Ganze Position stornieren », puis sorti 1 → « Noch
//  draußen 0 ». La sortie annulée était écartée, mais son retour de
//  compensation (`quelle: "storno"`, `stornoVon`) comptait en « Zurück » :
//  l'annulation était retirée deux fois. Attendu : 1 dehors.
//
//  Les lignes ci-dessous ont la forme EXACTE qu'écrit repository.js
//  (transferBuchen l.1654-1670, stornoMaterial l.1733-1738).
//  ROUGE sur ac82d59cc (train 29), VERT après bewegung.js.
// ============================================================
import { describe, it, expect } from "vitest";
import { bewegungenLesen, bewegungenEntdoppeln, schichtBilanz } from "../bewegung.js";

const SCHICHT = { sid: "sh-p024", baustelle: "Karlsruhe Gbf", tag: "2026-11-11" };
const roh = (o) => ({ artikelId: "art-fa", name: "FA Normal", baustelle: "Karlsruhe Gbf", wer: "Einsatzleitung",
  schicht: SCHICHT, einheitNr: null, ...o });
const zeile = (bewegungen, id) => schichtBilanz({ bedarf: [], bewegungen: bewegungenLesen(bewegungen).bewegungen, schicht: SCHICHT })
  .zeilen.find((z) => z.artikelId === id);

describe("P024-06 — un retour et la jambe d'un transfert ne sont pas deux scans du même geste", () => {
  const LISTE = [
    roh({ id: "a1", typ: "ausgabe", menge: 10, empfaenger: "MA 1", ts: "2026-11-11T07:00:00.000Z" }),
    roh({ id: "r1", typ: "rueckgabe", menge: 4, zustand: "einsatzbereit", ts: "2026-11-11T09:00:00.000Z" }),
    roh({ id: "t1", typ: "rueckgabe", menge: 4, zustand: "einsatzbereit", quelle: "transfer", transferId: "tr-1",
      notiz: "Transfer Karlsruhe Gbf → Mannheim Hbf — Bedarf", ts: "2026-11-11T10:00:00.000Z" }),
  ];
  it("les deux mouvements restent deux événements", () => {
    const { bewegungen, zusammengefasst } = bewegungenEntdoppeln(bewegungenLesen(LISTE).bewegungen);
    expect(bewegungen).toHaveLength(3);
    expect(zusammengefasst).toEqual([]);
  });
  it("« Noch draußen » dit 2 : 10 sortis − 4 rendus − 4 transférés", () => {
    const z = zeile(LISTE, "art-fa");
    expect(z.ausgegeben).toBe(10);
    expect(z.zurueck).toBe(8);
    expect(z.offen).toBe(2);
    expect(z.ereignisse).toBe(3);
    expect(z.scans).toBe(3);
  });
  it("le double envoi du MÊME geste reste fusionné (règle du propriétaire, f1-die-recette-des-acht-sh2:190)", () => {
    const doppelt = [...LISTE, roh({ id: "r1b", typ: "rueckgabe", menge: 4, zustand: "einsatzbereit", ts: "2026-11-11T09:03:00.000Z" })];
    const { bewegungen, zusammengefasst } = bewegungenEntdoppeln(bewegungenLesen(doppelt).bewegungen);
    expect(bewegungen).toHaveLength(3);
    expect(zusammengefasst).toHaveLength(1);
    expect(zeile(doppelt, "art-fa").offen).toBe(2);
  });
  it("deux transferts identiques (deux transferId) sont deux faits", () => {
    const zwei = [
      roh({ id: "a1", typ: "ausgabe", menge: 10, ts: "2026-11-11T07:00:00.000Z" }),
      roh({ id: "t1", typ: "rueckgabe", menge: 4, quelle: "transfer", transferId: "tr-1", ts: "2026-11-11T10:00:00.000Z" }),
      roh({ id: "t2", typ: "rueckgabe", menge: 4, quelle: "transfer", transferId: "tr-2", ts: "2026-11-11T11:00:00.000Z" }),
    ];
    expect(zeile(zwei, "art-fa").offen).toBe(2);
  });
});

describe("P024-07 — la sortie annulée ET son retour de compensation ne comptent pas", () => {
  const E = { artikelId: "art-erd", name: "Erdungsgarnitur" };
  const LISTE = [
    roh({ ...E, id: "a1", typ: "ausgabe", menge: 2, storniert: true, storniertGrund: "falsche Position", ts: "2026-11-11T07:00:00.000Z" }),
    roh({ ...E, id: "s1", typ: "rueckgabe", menge: 2, zustand: "einsatzbereit", quelle: "storno", stornoVon: "a1",
      notiz: "Storno der Ausgabe — falsche Position", ts: "2026-11-11T07:05:00.000Z" }),
    roh({ ...E, id: "a2", typ: "ausgabe", menge: 1, ts: "2026-11-11T07:10:00.000Z" }),
  ];
  it("« Noch draußen » dit 1, rien n'est « zurück »", () => {
    const z = zeile(LISTE, "art-erd");
    expect(z.ausgegeben).toBe(1);
    expect(z.zurueck).toBe(0);
    expect(z.offen).toBe(1);
  });
  it("le storno reste visible dans la provenance (rien n'est effacé)", () => {
    const z = zeile(LISTE, "art-erd");
    expect(z.ereignisse).toBe(3);
    expect(z.herkunft.filter((h) => h.quelle === "storno")).toHaveLength(2);
  });
  it("un retour ordinaire AVANT le storno partiel reste compté", () => {
    // sorti 5, rendu 2, storno du reste (repository : m = min(menge, draußen) = 3)
    const teil = [
      roh({ ...E, id: "a1", typ: "ausgabe", menge: 5, storniert: true, ts: "2026-11-11T07:00:00.000Z" }),
      roh({ ...E, id: "r1", typ: "rueckgabe", menge: 2, ts: "2026-11-11T08:00:00.000Z" }),
      roh({ ...E, id: "s1", typ: "rueckgabe", menge: 3, quelle: "storno", stornoVon: "a1", ts: "2026-11-11T08:05:00.000Z" }),
      roh({ ...E, id: "a2", typ: "ausgabe", menge: 4, ts: "2026-11-11T09:00:00.000Z" }),
    ];
    const z = zeile(teil, "art-erd");
    expect(z.ausgegeben).toBe(4);
    expect(z.zurueck).toBe(2);
    expect(z.offen).toBe(2);
  });
  it("un retour qui cite une sortie NON annulée compte comme avant", () => {
    const ohne = [
      roh({ ...E, id: "a1", typ: "ausgabe", menge: 2, ts: "2026-11-11T07:00:00.000Z" }),
      roh({ ...E, id: "s1", typ: "rueckgabe", menge: 2, quelle: "storno", stornoVon: "a1", ts: "2026-11-11T07:05:00.000Z" }),
    ];
    expect(zeile(ohne, "art-erd").zurueck).toBe(2);
  });
});
