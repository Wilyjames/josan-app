// ============================================================
//  VT10F · G5 · MODULE 19 — MATERIAL (Inventar, QR, Ausgabe, Rückgabe,
//  Verlust, Schaden, Radar).
//
//  Cadre : docs/AUTOPILOT/VT10F/CONTRAT.md §3 (module 19) et §4 (chaîne C4,
//  couverte séparément par vt10f-g5-c4-material.test.js). Ce banc exerce les
//  PORTES du repository (grep des `export` de src/modules/material/
//  repository.js), sous un acteur nommé (`AKTEURE` du monde partagé), dans
//  le monde VT10F (`weltBauen`, comme VT-LNS). Il crée ses propres fixtures
//  (article + mouvements) plutôt que de dépendre des nombres précis du
//  semis — le semis P1/kalender appartient au monde partagé, pas à ce banc.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { verlaufListe } from "../../../lib/verlauf.js";
import { materialRepository } from "../../../modules/material/repository.js";
import { weltBauen, alsAkteur, AKTEURE, maVon, baustelleName } from "../welt/welt.js";

/** T05 (PL) — Material/Fahrzeug, QR/Rückgabe/Verlust-Schaden (cahier §2). */
const t05 = () => maVon("t05");

let ARTIKEL = null;

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 25, 8, 0, 0), toFake: ["Date"] });
  await weltBauen();
}, 120000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  ① INVENTAR — l'article existe, saisi/édité par la porte.
// ============================================================
describe("① Material · Inventar — l'article se pose par la porte, pas ailleurs", () => {
  it("inventarSpeichern crée l'article, uebersicht() le rend", async () => {
    ARTIKEL = await alsAkteur(AKTEURE.material, () => materialRepository.inventarSpeichern({ rolle: "material",
      name: "VT10F-G5 Helm", kategorie: "Schutz", einheit: "Stk",
      bestand: 20, mindest: 5, preis: 12.5, standort: "Lager B01",
    }));
    expect(ARTIKEL.id).toBeTruthy();
    const S = await materialRepository.uebersicht();
    const gefunden = S.inventar.find((a) => a.id === ARTIKEL.id);
    expect(gefunden, "l'article doit apparaître dans l'inventaire").toBeTruthy();
    expect(gefunden.bestand).toBe(20);
  });
});

// ============================================================
//  ② QR — catégorie suivie pièce par pièce ou en vrac.
// ============================================================
describe("② Material · QR — la catégorie décide du suivi pièce par pièce", () => {
  it("qrEinzelKategorieSetzen bascule la catégorie et se relit", async () => {
    await alsAkteur(AKTEURE.material, () => materialRepository.qrEinzelKategorieSetzen("Schutz", true, AKTEURE.material.name));
    const S = await materialRepository.uebersicht();
    expect(S.qrEinzelKategorien.Schutz, "la catégorie « Schutz » est marquée QR-Einzel").toBe(true);
  });
});

// ============================================================
//  ③ AUSGABE → RÜCKGABE (Teilrückgabe) — le stock bouge, tracé.
// ============================================================
describe("③ Material · Ausgabe/Rückgabe — le stock suit le mouvement, au Verlauf", () => {
  it("bewegungBuchen (Ausgabe) fait sortir 8 pièces vers B01, pour T05", async () => {
    const before = (await materialRepository.uebersicht()).inventar.find((a) => a.id === ARTIKEL.id).bestand;
    await alsAkteur(AKTEURE.material, () => materialRepository.bewegungBuchen({
      artikelId: ARTIKEL.id, typ: "ausgabe", baustelle: baustelleName("B01"), menge: 8,
      wer: AKTEURE.material.name, empfaenger: t05().name, empfaengerId: t05().id,
    }));
    const S = await materialRepository.uebersicht();
    expect(S.inventar.find((a) => a.id === ARTIKEL.id).bestand, "le Gesamtbestand ne bouge pas à l'Ausgabe")
      .toBe(before);
    const verlauf = await verlaufListe("material");
    expect(verlauf.some((e) => e.ref === ARTIKEL.id || (e.details && e.details.artikelId === ARTIKEL.id)),
      "un mouvement Material laisse une trace").toBeTruthy();
  });

  it("rueckgabeEinreichen puis rueckgabeEntscheiden (angenommen) referme une Teilrückgabe de 5", async () => {
    const rg = await alsAkteur(AKTEURE.ma.t05, () => materialRepository.rueckgabeEinreichen({
      artikelId: ARTIKEL.id, baustelle: baustelleName("B01"), menge: 5,
      maId: t05().id, maName: t05().name, notiz: "VT10F-G5 Teilrückgabe",
      fotoId: "vt10f-g5-foto-rueckgabe", fotoName: "rueckgabe.jpg",
    }));
    expect(rg.id).toBeTruthy();
    const decided = await alsAkteur(AKTEURE.material, () => materialRepository.rueckgabeEntscheiden({ rolle: "material",
      id: rg.id, status: "akzeptiert", wer: AKTEURE.material.name, notiz: "geprüft",
    }));
    expect(decided.status).toBe("akzeptiert");
  });
});

// ============================================================
//  ④ VERLUST / SCHADEN — le trou est nommé, motivé, et son autrice traçable.
// ============================================================
describe("④ Material · Verlust/Schaden — la perte est motivée et tracée", () => {
  it("verlustBuchen (Verlust) exige un motif et creuse le bestand", async () => {
    const before = (await materialRepository.uebersicht()).inventar.find((a) => a.id === ARTIKEL.id).bestand;
    await alsAkteur(AKTEURE.material, () => materialRepository.verlustBuchen({
      artikelId: ARTIKEL.id, art: "verlust", baustelle: baustelleName("B01"), menge: 1,
      grund: "VT10F-G5 égaré sur chantier", wer: AKTEURE.material.name,
      rolle: "material", schreibRechte: null,
    }));
    const after = (await materialRepository.uebersicht()).inventar.find((a) => a.id === ARTIKEL.id).bestand;
    expect(after, "le Verlust creuse le bestand réel").toBe(before - 1);
  });

  it("verlustBuchen refuse sans motif — la garde parle avant d'écrire", async () => {
    await expect(alsAkteur(AKTEURE.material, () => materialRepository.verlustBuchen({
      artikelId: ARTIKEL.id, art: "schaden", baustelle: baustelleName("B01"), menge: 1,
      grund: "", wer: AKTEURE.material.name, rolle: "material", schreibRechte: null,
    }))).rejects.toThrow(/Pflicht/i);
  });
});

// ============================================================
//  ⑤ RADAR — le radar propose, quelqu'un tranche, c'est tracé.
// ============================================================
describe("⑤ Material · Radar — une décision sur un Vorschlag laisse un Verlauf", () => {
  it("vorschlagEntscheiden (nachbestellen, akzeptiert) trace la décision sans mouvement de stock", async () => {
    const before = (await materialRepository.uebersicht()).inventar.find((a) => a.id === ARTIKEL.id).bestand;
    const r = await alsAkteur(AKTEURE.material, () => materialRepository.vorschlagEntscheiden({
      vorschlag: { key: `vt10f-g5:${ARTIKEL.id}:nachbestellen`, titel: "VT10F-G5 Nachbestellung Helm",
        aktion: { typ: "nachbestellen", artikelId: ARTIKEL.id } },
      status: "akzeptiert", wer: AKTEURE.material.name, notiz: "radar rouge",
    }));
    expect(r.status).toBe("akzeptiert");
    const after = (await materialRepository.uebersicht()).inventar.find((a) => a.id === ARTIKEL.id).bestand;
    expect(after, "nachbestellen ne bouge aucun stock — la décision suffit").toBe(before);
  });
});

// ============================================================
//  ⑥ NEGATIVE RIGHT — un mauvais acteur est refusé À LA FRONTIÈRE repository.
// ============================================================
describe("⑥ Material · droit — un acteur hors MATERIAL_SCHREIBT est refusé", () => {
  it("verlustBuchen refuse un rôle « statistiker » (hors MATERIAL_SCHREIBT), sans écrire", async () => {
    const before = (await materialRepository.uebersicht()).inventar.find((a) => a.id === ARTIKEL.id).bestand;
    await expect(alsAkteur(AKTEURE.statistiker, () => materialRepository.verlustBuchen({
      artikelId: ARTIKEL.id, art: "verlust", baustelle: baustelleName("B01"), menge: 1,
      grund: "tentative refusée", wer: AKTEURE.statistiker.name,
      rolle: "statistiker", schreibRechte: null,
      // 17.09.2026 — LE REFUS VIENT DÉSORMAIS D'UN CRAN PLUS HAUT, et il dit
      // la même chose autrement : la garde de la porte (lib/torwache.js) juge
      // le domaine AVANT le geste, et son message nomme le DROIT — « Rolle
      // „Statistiker“ darf im Bereich „Material“ nicht schreiben » — au lieu
      // du métier. C'est mot pour mot la doctrine S19 (« le refus nomme le
      // droit, pas le métier »). Ce que ce banc protège n'a pas bougé d'un
      // pouce : le geste est REFUSÉ, et rien n'est écrit.
    }))).rejects.toThrow(/Material/i);
    const after = (await materialRepository.uebersicht()).inventar.find((a) => a.id === ARTIKEL.id).bestand;
    expect(after, "le refus n'a rien écrit — pas de silent overwrite").toBe(before);
  });
});
