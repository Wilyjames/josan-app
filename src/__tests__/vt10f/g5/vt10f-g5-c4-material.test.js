// ============================================================
//  VT10F · G5 · CHAÎNE C4 — MATERIAL.
//
//  Cadre : docs/AUTOPILOT/VT10F/CONTRAT.md §4 :
//    « Ausgabe → Rückgabe → Teilrückgabe → Schaden/Verlust → Bestand →
//      Nachbestellvorschlag → Kosten → Statistik (pas de double écriture). »
//  T05 (PL) est l'homme de cette chaîne (cahier §2 : « Material/Fahrzeug,
//  QR, Rückgabe, Verlust/Schaden »).
//
//  CE QUE « PAS DE DOUBLE ÉCRITURE » VEUT DIRE ICI, CONCRÈTEMENT (mesuré sur
//  le code, pas supposé) :
//    · une Rückgabe acceptée booke EXACTEMENT UNE `bewegung` typ=rueckgabe
//      (materialRepository.rueckgabeEntscheiden, garde anti-double-retour) ;
//    · un Schaden/Verlust écrit EXACTEMENT UNE ligne de Verlauf, avec SA
//      valeur (`wert = preis × menge`), jamais fondue avec une autre ;
//    · à chaque étape, `artikelStand` reste l'identité comptable :
//      bestand = draußen + imLager + defekt (Bestand/Verfügbarkeit cohérents).
//
//  NOTE D'ADAPTATION : voir la note dans vt10f-g5-material.test.js.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { verlaufListe } from "../../../lib/verlauf.js";
import { materialRepository } from "../../../modules/material/repository.js";
import { artikelStand } from "../../../modules/material/logic.js";
import { weltBauen, alsAkteur, AKTEURE, maVon, baustelleName } from "../welt/welt.js";

const t05 = () => maVon("t05");

let ARTIKEL = null;
const PREIS = 15;

const stand = async () => {
  const S = await materialRepository.uebersicht();
  const a = S.inventar.find((x) => x.id === ARTIKEL.id);
  return { artikel: a, ...artikelStand(a, S.bewegungen) };
};

/** L'IDENTITÉ COMPTABLE que le module doit tenir à CHAQUE étape. */
const assertCoherent = (st) => {
  expect(st.artikel.bestand, "bestand = draußen + imLager + defekt, toujours")
    .toBe(Math.round((st.draussen + st.imLager + st.defekt) * 100) / 100);
};

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 25, 8, 0, 0), toFake: ["Date"] });
  await weltBauen();
  ARTIKEL = await alsAkteur(AKTEURE.material, () => materialRepository.inventarSpeichern({ rolle: "material",
    name: "VT10F-G5-C4 Bohrhammer", kategorie: "Werkzeug", einheit: "Stk",
    bestand: 30, mindest: 10, preis: PREIS, standort: "Lager",
  }));
}, 120000);

afterAll(() => vi.useRealTimers());

describe("C4 · Ausgabe — le matériel sort, le patrimoine ne bouge pas", () => {
  it("bewegungBuchen (ausgabe, 12) : draußen=12, imLager=18, bestand=30", async () => {
    await alsAkteur(AKTEURE.material, () => materialRepository.bewegungBuchen({
      artikelId: ARTIKEL.id, typ: "ausgabe", baustelle: baustelleName("B02"), menge: 12,
      wer: AKTEURE.material.name, empfaenger: t05().name, empfaengerId: t05().id,
    }));
    const st = await stand();
    expect(st.draussen).toBe(12);
    expect(st.imLager).toBe(18);
    expect(st.artikel.bestand).toBe(30);
    assertCoherent(st);
  });
});

describe("C4 · Rückgabe → Teilrückgabe — une seule bewegung par retour accepté", () => {
  it("rueckgabeEinreichen(7) puis rueckgabeEntscheiden(angenommen) : draußen=5, bestand intact", async () => {
    const avant = (await materialRepository.uebersicht()).bewegungen.length;
    const rg = await alsAkteur(AKTEURE.ma.t05, () => materialRepository.rueckgabeEinreichen({
      artikelId: ARTIKEL.id, baustelle: baustelleName("B02"), menge: 7,
      maId: t05().id, maName: t05().name, zustand: "einsatzbereit", notiz: "VT10F-G5-C4",
      fotoId: "vt10f-g5-c4-foto-rueckgabe", fotoName: "rueckgabe.jpg",
    }));
    await alsAkteur(AKTEURE.material, () => materialRepository.rueckgabeEntscheiden({ rolle: "material",
      id: rg.id, status: "akzeptiert", wer: AKTEURE.material.name, notiz: "geprüft",
    }));
    const apres = (await materialRepository.uebersicht()).bewegungen.length;
    expect(apres - avant, "exactement UNE bewegung ajoutée par le retour accepté").toBe(1);
    const st = await stand();
    expect(st.draussen).toBe(5);
    expect(st.artikel.bestand, "une Rückgabe normale ne touche pas le patrimoine").toBe(30);
    assertCoherent(st);
  });
});

describe("C4 · Schaden puis Verlust — deux dettes distinctes, deux lignes, pas de fusion", () => {
  it("verlustBuchen(schaden, 3) : defekt monte, bestand INTACT, une ligne de Verlauf avec SON wert", async () => {
    await alsAkteur(AKTEURE.material, () => materialRepository.verlustBuchen({
      artikelId: ARTIKEL.id, art: "schaden", baustelle: baustelleName("B02"), menge: 3,
      grund: "VT10F-G5-C4 chute d'échafaudage", wer: AKTEURE.material.name,
      empfaenger: t05().name, rolle: "material", schreibRechte: null,
    }));
    const st = await stand();
    expect(st.defekt).toBe(3);
    expect(st.draussen).toBe(2);            // 5 - 3 transférées vers defekt
    expect(st.artikel.bestand, "Schaden ne creuse PAS le bestand").toBe(30);
    assertCoherent(st);
    const verlauf = await verlaufListe("material");
    const lignes = verlauf.filter((e) => e.aktion === "material_schaden");
    expect(lignes, "une seule ligne pour ce Schaden").toHaveLength(1);
    expect(lignes[0].details.wert, "la valeur = preis × menge, chiffrée une fois").toBe(PREIS * 3);
  });

  it("verlustBuchen(verlust, 2) : bestand se creuse VRAIMENT, une ligne avec SON wert propre", async () => {
    const avant = await stand();
    await alsAkteur(AKTEURE.material, () => materialRepository.verlustBuchen({
      artikelId: ARTIKEL.id, art: "verlust", baustelle: baustelleName("B02"), menge: 2,
      grund: "VT10F-G5-C4 égaré", wer: AKTEURE.material.name,
      empfaenger: t05().name, rolle: "material", schreibRechte: null,
    }));
    const st = await stand();
    expect(st.artikel.bestand, "Verlust creuse le patrimoine réel").toBe(avant.artikel.bestand - 2);
    expect(st.draussen).toBe(0);            // les 2 dernières unités dehors sont soldées
    assertCoherent(st);
    const verlauf = await verlaufListe("material");
    const schadenLignes = verlauf.filter((e) => e.aktion === "material_schaden");
    const verlustLignes = verlauf.filter((e) => e.aktion === "material_verlust");
    expect(schadenLignes, "le Schaden d'avant n'a pas été touché par le Verlust").toHaveLength(1);
    expect(verlustLignes, "une seule ligne pour ce Verlust — pas fondue avec le Schaden").toHaveLength(1);
    expect(verlustLignes[0].details.wert).toBe(PREIS * 2);
    // La somme des deux dettes ne se confond jamais : deux motifs, deux montants.
    expect(schadenLignes[0].details.wert + verlustLignes[0].details.wert,
      "les DEUX dettes distinctes — jamais une somme muette").toBe(PREIS * 3 + PREIS * 2);
  });
});

describe("C4 · Nachbestellvorschlag — le radar décide, sans mouvoir le stock deux fois", () => {
  it("vorschlagEntscheiden(nachbestellen, akzeptiert) ne touche ni bestand ni draußen", async () => {
    const avant = await stand();
    await alsAkteur(AKTEURE.material, () => materialRepository.vorschlagEntscheiden({
      vorschlag: { key: `vt10f-g5-c4:${ARTIKEL.id}:nachbestellen`, titel: "VT10F-G5-C4 Nachbestellung",
        aktion: { typ: "nachbestellen", artikelId: ARTIKEL.id } },
      status: "akzeptiert", wer: AKTEURE.material.name, notiz: "radar rouge, imLager sous mindest",
    }));
    const apres = await stand();
    expect(apres.artikel.bestand).toBe(avant.artikel.bestand);
    expect(apres.draussen).toBe(avant.draussen);
    assertCoherent(apres);
  });
});

describe("C4 · Bestand/Verfügbarkeit/Kosten — le bilan final tient au centime", () => {
  it("30 posés − 2 perdus = 28 ; 3 défectueux hors disponible ; 25 disponibles ; 5×15€ de dette tracée", async () => {
    const st = await stand();
    expect(st.artikel.bestand, "30 − 2 (Verlust)").toBe(28);
    expect(st.defekt, "3 en Schaden, toujours au dépôt").toBe(3);
    expect(st.draussen, "plus rien dehors — tout est rentré, cassé ou perdu").toBe(0);
    expect(st.imLager, "disponible = bestand − draußen − defekt").toBe(25);
    assertCoherent(st);
    const verlauf = await verlaufListe("material");
    const detteTotale = verlauf
      .filter((e) => e.aktion === "material_schaden" || e.aktion === "material_verlust")
      .reduce((s, e) => s + (e.details && e.details.wert || 0), 0);
    expect(detteTotale, "5 unités perdues/cassées × 15 € — comptées UNE fois chacune").toBe(75);
  });
});
