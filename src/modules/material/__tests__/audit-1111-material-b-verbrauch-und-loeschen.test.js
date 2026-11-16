// ============================================================
//  AUDIT 1111 · MATERIAL — banc ROUGE (rouge sur la prod 32i @c15b37dde7).
//  Fautes A1-A6, C3, E3 du rapport docs/AUDIT-1111/material.md.
//  Données inventées. Ce banc ne corrige rien.
// ============================================================
import { describe, expect, it, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { artikelStand } from "../logic.js";
import { meldungStand, NICHT_ERHALTEN_STAND } from "../nichterhalten.js";
import { materialRepository as R, MATERIAL_KEY } from "../repository.js";
import { _resetDemo as resetNotifications } from "../../notifications/repository.js";

const OPT = { rolle: "material" };
const TAG = "2026-11-03";
const ART = { id: "mat-aud-band", name: "Aud-Band", bestand: 20, kategorie: "sonstiges",
  standort: "Lager", einheit: "Stück" };
const aus = (id, menge, baustelle, ma = "jo", extra = {}) => ({ id, artikelId: ART.id, typ: "ausgabe", menge,
  baustelle, empfaenger: `MA ${ma}`, empfaengerId: `ma-${ma}`, uebergabeArt: "direkt", wer: "lager@test",
  ts: "2026-11-02T08:00:00.000Z", ...extra });
const setze = (bewegungen, artikel = ART) => {
  MEM[MATERIAL_KEY] = { inventar: [{ ...artikel }], bewegungen: bewegungen.map((b) => ({ ...b })),
    rueckgaben: [], verbrauch: [], nichtErhalten: [], vorschlagEntscheidungen: {}, audit: [] };
};
const zustand = () => artikelStand(MEM[MATERIAL_KEY].inventar[0], MEM[MATERIAL_KEY].bewegungen,
  { verbrauch: MEM[MATERIAL_KEY].verbrauch || [] });
const verbrauch = (menge, baustelle, ereignisId) => R.verbrauchBuchen({ artikelId: ART.id, menge,
  schicht: { baustelle, tag: TAG }, akteur: "MA jo", ereignisId, ...OPT });
const fehlerVon = async (p) => { try { await p; return null; } catch (e) { return e; } };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  resetNotifications();
});

describe("AUDIT-MAT A1 · un Verbrauch consommé ne revient pas au Lager par un retour direct", () => {
  it("8 sortis, 6 consommés : un retour de 8 est refusé (seuls 2 sont dehors)", async () => {
    setze([aus("a1", 8, "AUD-WEST")], { ...ART, verbrauchsart: "verbrauchbar" });
    await verbrauch(6, "AUD-WEST", "ev-1");
    expect(zustand().draussen).toBe(2);
    const err = await fehlerVon(R.bewegungBuchen({ artikelId: ART.id, typ: "rueckgabe", baustelle: "AUD-WEST",
      menge: 8, wer: "lager@test", zustand: "einsatzbereit" }));
    expect(err, "le retour de 8 a été accepté").not.toBeNull();
  });
});

describe("AUDIT-MAT A2 · le plafond « Mehr verbraucht als ausgegeben »", () => {
  // BA-05 : le cas M2 « 50 consommés sans aucune sortie → refus » est RETIRÉ de cette
  // copie : il contredit l'oracle vt2609 (vt2609-welt, mois clos) et S177-7, qui
  // acceptent un Verbrauch sans sortie préalable. Décision demandée à M1/M2.
  it("la casse de la Baustelle ne lève pas le plafond (2 sortis, 9 consommés)", async () => {
    setze([aus("a1", 2, "AUD-WEST")]);
    const err = await fehlerVon(verbrauch(9, "aud-west", "ev-3"));
    expect(err, "9 consommés sur 2 sortis : accepté").not.toBeNull();
  });
});

describe("AUDIT-MAT A3 · effacer une seule jambe d'un transfert", () => {
  it("ne crée pas de stock dehors fantôme (refus, ou draussen inchangé)", async () => {
    setze([aus("a1", 5, "AUD-NORD")]);
    const t = await R.transferBuchen({ artikelId: ART.id, vonBaustelle: "AUD-NORD", nachBaustelle: "AUD-SUED",
      menge: 5, wer: "lager@test", grund: "Umzug", empfaenger: "MA lu", empfaengerId: "ma-lu", uebergabeArt: "direkt" });
    expect(zustand().draussen).toBe(5);
    const err = await fehlerVon(R.bewegungLoeschen(t.rueck.id, "lager@test", "Doppelt"));
    if (err) return;
    expect(zustand().draussen).toBe(5);
  });
});

describe("AUDIT-MAT A4 · effacer la contre-écriture d'un Storno", () => {
  it("ne remet pas dehors une sortie annulée (refus, ou draussen 0)", async () => {
    setze([aus("a1", 5, "AUD-NORD")]);
    await R.ausgabeStornieren("a1", "lager@test", "Fehlbuchung", OPT);
    expect(zustand().draussen).toBe(0);
    const ret = MEM[MATERIAL_KEY].bewegungen.find((b) => b.stornoVon === "a1");
    expect(ret).toBeTruthy();
    const err = await fehlerVon(R.bewegungLoeschen(ret.id, "lager@test", "aufräumen"));
    if (err) return;
    expect(zustand().draussen).toBe(0);
  });
});

describe("AUDIT-MAT A5 · bewegungenLeeren et les Verbrauch", () => {
  it("après la remise à zéro, le stock ne remonte pas de 6 consommés", async () => {
    setze([aus("a1", 8, "AUD-WEST")], { ...ART, verbrauchsart: "verbrauchbar" });
    await verbrauch(6, "AUD-WEST", "ev-4");
    const bestandVorher = zustand().bestand;   // 20 - 6 consommés
    expect(bestandVorher).toBe(14);
    await R.bewegungenLeeren("lager@test", "Neustart");
    // Soll : les 6 pièces consommées ne reviennent pas au stock.
    expect(zustand().bestand).toBe(14);
  });
});

describe("AUDIT-MAT A6 · un « nicht erhalten » ne se ferme pas sur une sortie annulée ou future", () => {
  const meldung = { id: "ne-1", schluessel: "ne-1", baustelle: "AUD-WEST", artikel: "Aud-Band", artikelId: ART.id,
    menge: 2, person: "MA jo", gemeldetAm: "2026-11-02T07:00:00.000Z" };
  it("une sortie stornierte ne règle pas le manque", () => {
    const b = [aus("a1", 2, "AUD-WEST", "jo", { storniert: true })];
    expect(meldungStand(meldung, b, { inventar: [ART] })).toBe(NICHT_ERHALTEN_STAND.OFFEN);
  });
  it("une sortie seulement planifiée (2099) ne règle pas le manque", () => {
    const b = [aus("a1", 2, "AUD-WEST", "jo", { geplantFuer: "2099-01-05" })];
    expect(meldungStand(meldung, b, { inventar: [ART] })).toBe(NICHT_ERHALTEN_STAND.OFFEN);
  });
});

describe("AUDIT-MAT C3 · defektErledigen et la demi-pièce", () => {
  it("jeter 0,5 pièce d'un article en Stück est refusé", async () => {
    setze([], { ...ART, bestand: 4 });
    await R.bewegungBuchen({ artikelId: ART.id, typ: "ausgabe", baustelle: "AUD-WEST", menge: 1, wer: "lager@test",
      empfaenger: "MA jo", empfaengerId: "ma-jo", uebergabeArt: "direkt" });
    await R.bewegungBuchen({ artikelId: ART.id, typ: "rueckgabe", baustelle: "AUD-WEST", menge: 1, wer: "lager@test",
      zustand: "defekt" });
    expect(zustand().defekt).toBe(1);
    const err = await fehlerVon(R.defektErledigen({ artikelId: ART.id, menge: 0.5, art: "verschrottet",
      grund: "kaputt", wer: "lager@test", ...OPT }));
    expect(err, `bestand ${zustand().bestand}`).not.toBeNull();
  });
});

describe("AUDIT-MAT E3 · un transfert ne prend pas les pièces déjà rendues en Prüfung", () => {
  it("5 sur AUD-NORD, Rückgabe de 5 en Prüfung : le transfert de 5 est refusé", async () => {
    setze([aus("a1", 5, "AUD-NORD", "jo")]);
    await R.rueckgabeEinreichen({ artikelId: ART.id, baustelle: "AUD-NORD", menge: 5, maId: "ma-jo",
      maName: "MA jo", fotoId: "file:aud", fotoName: "r.jpg", zustand: "einsatzbereit" });
    const err = await fehlerVon(R.transferBuchen({ artikelId: ART.id, vonBaustelle: "AUD-NORD",
      nachBaustelle: "AUD-SUED", menge: 5, wer: "lager@test", grund: "Umzug", empfaenger: "MA lu",
      empfaengerId: "ma-lu", uebergabeArt: "direkt" }));
    expect(err, "transfert accepté : la Rückgabe du MA ne peut plus être validée").not.toBeNull();
  });
});

describe("BA-05 · B1 suite — la veille des 14 jours ne prend pas la ligne en litige", () => {
  it("fehlgeschlageneKandidaten ignore transfer_strittig", async () => {
    const { fehlgeschlageneKandidaten } = await import("../logic.js");
    const alt = "2026-10-01T08:00:00.000Z";
    const l = fehlgeschlageneKandidaten([
      { id: "s", artikelId: ART.id, typ: "ausgabe", menge: 2, baustelle: "AUD-NORD", quelle: "transfer_strittig", empfaenger: "MA x", uebergabeArt: "depot", ts: alt },
      { id: "n", artikelId: ART.id, typ: "ausgabe", menge: 2, baustelle: "AUD-NORD", empfaenger: "MA y", uebergabeArt: "depot", ts: alt },
    ], new Date("2026-11-11T08:00:00Z"));
    expect(l.map((b) => b.id)).not.toContain("s");
  });
});
