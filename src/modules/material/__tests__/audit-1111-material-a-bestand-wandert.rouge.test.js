// ============================================================
//  AUDIT 1111 · MATERIAL — banc ROUGE (rouge sur la prod 32i @c15b37dde7).
//  Chaque cas prouve une faute du rapport docs/AUDIT-1111/material.md.
//  Invariant de stock : bestand = imLager + draussen, et une écriture ne
//  fait jamais entrer au Lager ce qui n'y est pas (ni l'inverse).
//  Données inventées. Lecture seule du code : ce banc ne corrige rien.
// ============================================================
import { describe, expect, it, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { artikelStand } from "../logic.js";
import { materialRepository as R, MATERIAL_KEY } from "../repository.js";
import { _resetDemo as resetNotifications } from "../../notifications/repository.js";

const ART = { id: "mat-aud-weste", name: "Aud-Weste", bestand: 24,
  kategorie: "sonstiges", standort: "Lager", einheit: "Stück" };
const OPT = { rolle: "material" };
const TS = "2026-11-02T08:00:00.000Z";

const aus = (id, menge, baustelle, ma, art = "depot", ts = TS) => ({ id, artikelId: ART.id,
  typ: "ausgabe", menge, baustelle, empfaenger: `MA ${ma}`, empfaengerId: `ma-${ma}`,
  uebergabeArt: art, wer: "lager@test", ts });

const zustand = () => artikelStand(MEM[MATERIAL_KEY].inventar.find((a) => a.id === ART.id),
  MEM[MATERIAL_KEY].bewegungen, { verbrauch: MEM[MATERIAL_KEY].verbrauch || [] });

const setze = (bewegungen, artikel = ART) => {
  MEM[MATERIAL_KEY] = { inventar: [{ ...artikel }], bewegungen: bewegungen.map((b) => ({ ...b })),
    rueckgaben: [], verbrauch: [], vorschlagEntscheidungen: {}, audit: [] };
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  resetNotifications();
});

describe("AUDIT-MAT B1 · la contre-sortie « strittig » d'un transfert n'est pas au Lager", () => {
  it("un Fehlschlag sur la ligne strittig ne remet pas les 6 pièces au Lager", async () => {
    setze([aus("a1", 6, "AUD-NORD", "kowa", "direkt")]);
    const t = await R.transferBuchen({ artikelId: ART.id, vonBaustelle: "AUD-NORD", nachBaustelle: "AUD-SUED",
      menge: 6, wer: "lager@test", grund: "Umzug", empfaenger: "MA lena", empfaengerId: "ma-lena" });
    await R.uebergabeBestaetigen(t.aus.id, "MA lena", { annahme: "abgelehnt", notiz: "nicht da" });
    expect(zustand().imLager).toBe(18);
    const strittig = MEM[MATERIAL_KEY].bewegungen.find((b) => b.quelle === "transfer_strittig");
    expect(strittig).toBeTruthy();
    await R.fehlschlagVerbuchen(strittig.id, "System (automatisch)", "14 Tage ohne Antwort");
    // Soll : rien n'est revenu physiquement au Lager.
    expect(zustand().imLager).toBe(18);
  });
});

describe("AUDIT-MAT B2 · Storno d'une Ausgabe déjà fehlgeschlagen", () => {
  it("est refusé, ou ne rend rien une seconde fois (les 3 pièces de Y restent dehors)", async () => {
    setze([aus("x", 4, "AUD-NORD", "piet", "depot", "2026-11-02T08:00:00.000Z"),
      aus("y", 3, "AUD-NORD", "piet", "direkt", "2026-11-02T09:00:00.000Z")]);
    await R.fehlschlagVerbuchen("x", "lager@test", "nie angekommen");
    expect(zustand().imLager).toBe(24 - 3);
    let err = null;
    try { await R.ausgabeStornieren("x", "lager@test", "Fehlbuchung", OPT); } catch (e) { err = e; }
    if (err) return; // un refus est une issue juste
    expect(zustand().imLager).toBe(21);
    expect(zustand().jeBaustelle["AUD-NORD"]).toBe(3);
  });
});

describe("AUDIT-MAT B3 · annahmeKorrigieren sans plafond « draußen »", () => {
  it("corriger en « abgelehnt » une remise déjà rendue au comptoir ne rembourse pas une seconde fois", async () => {
    setze([aus("u", 4, "AUD-NORD", "marek")]);
    await R.uebergabeBestaetigen("u", "MA marek", { annahme: "voll" });
    await R.bewegungBuchen({ artikelId: ART.id, typ: "rueckgabe", baustelle: "AUD-NORD", menge: 4,
      wer: "lager@test", zustand: "einsatzbereit" });
    expect(zustand().imLager).toBe(24);
    let err = null;
    try { await R.annahmeKorrigieren("u", { annahme: "abgelehnt", grund: "Irrtum" }, "lager@test", OPT); }
    catch (e) { err = e; }
    if (err) return;
    // La faute se voit à la sortie suivante : elle est avalée par le reste négatif.
    await R.bewegungBuchen({ artikelId: ART.id, typ: "ausgabe", baustelle: "AUD-NORD", menge: 3,
      wer: "lager@test", empfaenger: "MA nora", empfaengerId: "ma-nora", uebergabeArt: "direkt" });
    expect(zustand().imLager).toBe(21);
    expect(zustand().draussen).toBe(3);
  });
});

describe("AUDIT-MAT B4 · corriger la Menge d'un Verlust", () => {
  it("2 → 5 : le Lager ne garde pas 3 pièces fantômes", async () => {
    setze([aus("v0", 5, "AUD-NORD", "jan", "direkt")], { ...ART, bestand: 10 });
    await R.verlustBuchen({ artikelId: ART.id, art: "verlust", baustelle: "AUD-NORD", menge: 2,
      grund: "gestohlen", wer: "lager@test", ...OPT });
    const st0 = zustand();
    expect(st0.imLager).toBe(5);
    const v = MEM[MATERIAL_KEY].bewegungen.find((b) => b.typ === "verlust");
    expect(v).toBeTruthy();
    let err = null;
    try { await R.bewegungMengeKorrigieren(v.id, 5, "falsch gezählt", "lager@test", OPT); } catch (e) { err = e; }
    if (err) return;
    // 5 sortis, 5 perdus : le Lager garde ses 5, ni plus ni moins.
    expect(zustand().imLager).toBe(5);
  });
});

describe("AUDIT-MAT B5 · fehlschlagAufheben d'un transfert déjà rendu au comptoir", () => {
  it("est refusé (la ligne strittig est soldée par la Rückgabe)", async () => {
    setze([aus("a1", 6, "AUD-NORD", "kowa", "direkt")]);
    const t = await R.transferBuchen({ artikelId: ART.id, vonBaustelle: "AUD-NORD", nachBaustelle: "AUD-SUED",
      menge: 6, wer: "lager@test", grund: "Umzug", empfaenger: "MA lena", empfaengerId: "ma-lena" });
    await R.fehlschlagVerbuchen(t.aus.id, "lager@test", "nie angekommen");
    await R.bewegungBuchen({ artikelId: ART.id, typ: "rueckgabe", baustelle: "AUD-NORD", menge: 6,
      wer: "lager@test", zustand: "einsatzbereit" });
    expect(zustand().imLager).toBe(24);
    let err = null;
    try { await R.fehlschlagAufheben(t.aus.id, "lager@test", "doch angekommen", OPT); } catch (e) { err = e; }
    if (err) return;
    expect(zustand().imLager).toBe(24);
  });
});
