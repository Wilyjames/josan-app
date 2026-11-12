// ============================================================
//  Q28 · UN DOCUMENT QUI EXPIRE LE DIT — 03.09.2026, LE PROPRIÉTAIRE TRANCHE.
//
//  CE QUI L'A FAIT NAÎTRE. `vollstaendigkeit` (dateien/qualitaet.js) sait
//  juger un `gueltigBis` depuis le 02.09, et le sait même en heure LOCALE
//  (R21 A12). Mais l'écran qui l'appelle — DokumentPruefung, §12.2 — ne lui
//  passait que `{ typ }` : la fonction n'avait jamais rien à juger. Toute
//  pièce présente comptait « vorhanden », périmée ou non. En amont, `dok()`
//  (datencenter/logic.js) ne reprenait AUCUNE des trois dates de validité
//  que les sources écrivent pourtant :
//      · `maDokumente[].ablaufAm`  — BÜP, SiPO, G25, Erste-Hilfe (celle-là
//        même qui bloque la planification à J-30/J-7) ;
//      · `qualis[].ablauf`         — les Nachweise de ZertPflege ;
//      · `fahrzeuge[].tuevBis`     — pour un rapport TÜV du Fahrzeugpostfach.
//
//  LA MESURE DE LA DÉCISION : Sicherheitsplan valable jusqu'au 01.03.2027,
//  écran ouvert le 02.03.2027 → « abgelaufen », 3/4, vollständig = false.
//
//  CE QUE CE BANC NE PRÉTEND PAS. Il n'y a pas de rendu React ici (le dépôt
//  n'a ni jsdom ni testing-library) : le §12.2 est REJOUÉ comme l'écran le
//  calcule — même barème `ERWARTET_JE_BAUSTELLE`, même forme de ligne — et
//  trois assertions de texte tiennent l'écran à ce calcul, exactement comme
//  le fait n250 pour les Baustellen-Fotos.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { sammleDokumente } from "../logic.js";
import { vollstaendigkeit } from "../../dateien/qualitaet.js";

const SCREEN = readFileSync(
  new URL("../components/DokumentPruefung.jsx", import.meta.url), "utf8");

// Le barème §12.2, recopié depuis `DokumentPruefung.jsx` — c'est la spec de
// l'écran, pas le calcul mesuré (même geste que n250).
const ERWARTET_JE_BAUSTELLE = ["ln", "rechnung", "tankbeleg", "foto"];

/** Le verdict §12.2 d'un chantier, calculé comme l'écran le calcule — la
 *  ligne porte désormais `{ typ, gueltigBis }`. */
const pruefung = (baustelle, dokumente) => vollstaendigkeit({
  baustelle,
  erwartet: ERWARTET_JE_BAUSTELLE.map((typ) => ({ typ })),
  vorhanden: dokumente.map((d) => ({ typ: d.kategorie, gueltigBis: d.gueltigBis || null })),
});

// ------------------------------------------------------------
//  ① LA MESURE DE LA DÉCISION — 01.03.2027 / 02.03.2027.
//
//  Le chantier a bien ses quatre pièces. Celle qui porte une date de
//  validité — le Sicherheitsplan, déposé dans le dossier du chantier — a
//  expiré hier. « Présent » et « périmé » ne peuvent plus se lire pareil.
//
//  L'horloge est posée à 00 h 30 heure LOCALE : c'est l'heure exacte à
//  laquelle un jour lu en UTC rendait encore la veille (règle n°252). La
//  date est construite par composantes locales, donc le banc dit la même
//  chose sous n'importe quel fuseau.
// ------------------------------------------------------------
describe("Q28 · le §12.2 distingue « périmé » de « présent »", () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date(2027, 2, 2, 0, 30)); });
  afterEach(() => { vi.useRealTimers(); });

  const chantier = (gueltigBis) => [
    { id: "d1", kategorie: "ln", name: "LN KW09", bezug: "Kita Nord" },
    { id: "d2", kategorie: "rechnung", name: "Rechnung 2027-114", bezug: "Kita Nord" },
    { id: "d3", kategorie: "tankbeleg", name: "Tankbeleg", bezug: "Kita Nord" },
    // La pièce qui expire. Le Datencenter classe par ORIGINE : le plan de
    // sécurité déposé dans le dossier LN du chantier arrive en « ln » — ce
    // qui compte ici n'est pas sa case, c'est qu'il porte une échéance.
    { id: "d4", kategorie: "foto", name: "Sicherheitsplan", bezug: "Kita Nord", gueltigBis },
  ];

  it("valable jusqu'au 01.03.2027, ouvert le 02.03.2027 : « abgelaufen », 3/4, incomplet", () => {
    const v = pruefung("Kita Nord", chantier("2027-03-01"));
    expect(v.zeilen).toHaveLength(4);
    expect(v.zeilen.find((z) => z.typ === "foto").zustand).toBe("abgelaufen");
    expect(v.vorhanden, "trois pièces valent encore").toBe(3);
    expect(v.abgelaufen).toBe(1);
    expect(v.vollstaendig, "un chantier avec un plan périmé n'est pas en règle").toBe(false);
    expect(v.text).toMatch(/foto \(Abgelaufen\)/);
  });

  it("valable jusqu'au 02.03.2027 (aujourd'hui) : encore « vorhanden », 4/4", () => {
    const v = pruefung("Kita Nord", chantier("2027-03-02"));
    expect(v.vorhanden).toBe(4);
    expect(v.vollstaendig, "le dernier jour de validité est un jour VALIDE").toBe(true);
  });

  it("sans date, la pièce reste « vorhanden » — aucune péremption inventée", () => {
    const v = pruefung("Kita Nord", chantier(null));
    expect(v.abgelaufen).toBe(0);
    expect(v.vollstaendig).toBe(true);
  });
});

// ------------------------------------------------------------
//  ② `dok()` REPREND LA DATE QUE LA SOURCE ÉCRIT — ET RIEN D'AUTRE.
//
//  Les formes sont celles des écrivains réels, pas des formes commodes :
//    · ZertPflege        (App.jsx l.8501) : `ablauf:abl||""`
//    · dokumentSpeichern (verwaltung/repository.js) : `ablaufAm`
//    · fahrzeugDokumentAnlegen (fuhrpark/repository.js) : aucune date propre
// ------------------------------------------------------------
describe("Q28 · la date de validité vient de la source", () => {
  it("un Nachweis porte son `ablauf`", () => {
    const [d] = sammleDokumente({ qualis: [{ id: "q1", maId: "m1", name: "Sehtest G25",
      ablauf: "2027-01-31", fileId: "f7", fname: "Sehtest.pdf", von: "Disposition" }] });
    expect(d.gueltigBis).toBe("2027-01-31");
  });

  it("un Nachweis saisi SANS échéance (`ablauf:\"\"`) ne périme pas", () => {
    const [d] = sammleDokumente({ qualis: [{ id: "q1", maId: "m1", name: "Einweisung",
      ablauf: "", fileId: "f8", fname: "Einweisung.pdf", von: "Disposition" }] });
    expect(d.gueltigBis).toBeNull();
  });

  it("un Mitarbeiter-Dokument porte son `ablaufAm`", () => {
    const [d] = sammleDokumente({ verwaltung: { maDokumente: [{ id: "md1",
      mitarbeiterId: "m1", typId: "dt-buep", ausgestelltAm: "2024-01-10",
      ablaufAm: "2026-08-24", dateiId: "f1", fname: "BUEP.pdf" }] } });
    expect(d.gueltigBis).toBe("2026-08-24");
  });

  it("un Arbeitsvertrag (`ablaufAm: null`) reste sans échéance", () => {
    const [d] = sammleDokumente({ verwaltung: { maDokumente: [{ id: "md2",
      mitarbeiterId: "m1", typId: "dt-vertrag", ablaufAm: null, dateiId: "f2",
      fname: "Vertrag.pdf" }] } });
    expect(d.gueltigBis).toBeNull();
  });

  it("un rapport TÜV du Fahrzeugpostfach prend l'échéance du véhicule ; une autre pièce, non", () => {
    const fuhrpark = {
      fahrzeuge: [{ id: "fz1", kennzeichen: "S-JO 100", name: "Corsa", tuevBis: "2027-03-01" }],
      dokumente: [
        { id: "x1", fahrzeugId: "fz1", art: "tuev", titel: "HU-Bericht", dateiId: "f9", ts: "2026-03-02T08:00:00Z" },
        { id: "x2", fahrzeugId: "fz1", art: "versicherung", titel: "Police", dateiId: "f10", ts: "2026-03-02T08:00:00Z" },
      ],
    };
    const alle = sammleDokumente({ fuhrpark });
    const tuev = alle.find((d) => d.id === "fz:x1");
    const vers = alle.find((d) => d.id === "fz:x2");
    expect(tuev.gueltigBis).toBe("2027-03-01");
    expect(vers.gueltigBis, "une police d'assurance n'a pas la date du TÜV").toBeNull();
  });

  it("une pièce sans notion de validité (LN, Tankbeleg, Foto) n'en reçoit pas", () => {
    const alle = sammleDokumente({
      lnState: { "24.08-30.08.26|0|1": { fileId: "f1", fname: "LN.pdf", ts: "2026-08-25T07:00:00Z" } },
      fuelreq: { belege: [{ id: "b1", dateiId: "f2", fname: "Tankbeleg.pdf", createdAt: "2026-08-25T07:00:00Z" }] },
      fotos: { "24.08-30.08.26|0": [{ id: "p1", fileId: "f3", name: "Baustelle.jpg", ts: "2026-08-25T07:00:00Z" }] },
    });
    expect(alle).toHaveLength(3);
    for (const d of alle) expect(d.gueltigBis, `${d.id} a reçu une péremption inventée`).toBeNull();
  });

  it("un jour reste un jour : il ne repart pas d'un fuseau (règle n°252)", () => {
    // `iso()` aurait rendu « 2026-08-23T22:00:00.000Z » pour le 24.08 à Berlin.
    const [d] = sammleDokumente({ qualis: [{ id: "q9", maId: "m1", name: "SiPO",
      ablauf: "2026-08-24", fileId: "f1", fname: "SiPO.pdf" }] });
    expect(d.gueltigBis).toBe("2026-08-24");
  });
});

// ------------------------------------------------------------
//  ③ L'ÉCRAN EST TENU À CE CALCUL.
//  Ce sont les trois lignes sans lesquelles la décision resterait morte :
//  la ligne §12.2 qui porte la date, la liste des périmés (les catégories
//  qui expirent ne sont PAS rattachées à un chantier), et la couleur qui
//  sépare « périmé » de « absent ».
// ------------------------------------------------------------
describe("Q28 · DokumentPruefung passe et montre la validité", () => {
  it("le §12.2 reçoit { typ, gueltigBis }", () => {
    expect(SCREEN, "la ligne du chantier ne porte pas la date de validité")
      .toContain("orte.get(b).push({ typ: d.kategorie, gueltigBis: d.gueltigBis || null });");
  });

  it("les pièces périmées ont leur propre liste, jugée par `vollstaendigkeit`", () => {
    expect(SCREEN).toContain("const abgelaufen = useMemo(");
    expect(SCREEN).toContain("vorhanden: [{ typ: d.kategorie, gueltigBis: d.gueltigBis }]");
    expect(SCREEN).toContain('.filter((x) => x.v.abgelaufen > 0)');
    // Aucune deuxième règle de date dans la maison : l'écran ne compare pas
    // lui-même un jour à `new Date()`.
    expect(SCREEN, "l'écran recalcule une échéance au lieu de la demander au §12.2")
      .not.toMatch(/gueltigBis[^\n]*<[^\n]*new Date\(\)/);
  });

  it("« abgelaufen » ne se peint pas comme « fehlt »", () => {
    expect(SCREEN).toContain('z.zustand === "abgelaufen" || z.zustand === "abgelehnt" ? "rot" : "orange"');
  });
});

// ------------------------------------------------------------
//  ④ RENVOI #23 — LA CASCADE DU RETRAIT, RELUE AVEC LA DATE.
//
//  Posé le 03.09 au § (8) de `sammleDokumente` : un Nachweis archivé par la
//  cascade (`deletedAt` + `archiviertGrund`) quitte le centre, et ceux qui
//  restent gardent `maId` — sinon un Nachweis d'homme retiré ne nommerait
//  plus personne. Ce qui suit ne redit pas la preuve (elle vit dans
//  agenten-r22-nachweise-des-entfernten.test.js) : il vérifie que Q28 ne
//  l'a pas défaite — une pièce archivée ne doit pas revenir par la porte de
//  la validité, et une pièce restante doit porter les DEUX faits.
// ------------------------------------------------------------
describe("Renvoi #23 · la cascade tient encore avec la date de validité", () => {
  const nachweis = (extra = {}) => ({ id: "q1", maId: "fv4sfx5", name: "Sehtest G25",
    ablauf: "2027-01-31", fileId: "f7", fname: "Sehtest.pdf", von: "Disposition", ...extra });

  it("un Nachweis archivé par le retrait ne rentre pas — pas même comme pièce périmée", () => {
    const d = sammleDokumente({ qualis: [nachweis({ ablauf: "2020-01-01",
      deletedAt: "2026-09-02T22:10:00Z", archiviertGrund: "mitarbeiter_entfernt" })] });
    expect(d, "archivé chez la Verwaltung, revenu au centre par la validité").toHaveLength(0);
  });

  it("un Nachweis qui reste porte son porteur ET son échéance", () => {
    const [d] = sammleDokumente({ qualis: [nachweis()] });
    expect(d.herkunft.maId, "maId perdu à l'agrégation").toBe("fv4sfx5");
    expect(d.gueltigBis).toBe("2027-01-31");
  });
});
