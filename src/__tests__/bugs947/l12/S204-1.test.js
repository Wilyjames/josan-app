// ============================================================
//  BUGS-947 / L12 · S204-1, S204-6, S204-8 (MEDIUM) — « LA GARDE DU MOIS
//  CLOS NE JUGEAIT QUE LA DATE NEUVE ».
//
//  Trois portes ecrivantes de la Verwaltung portent un montant et une date :
//  `schulungSpeichern` (kosten d'une formation), `kostenSpeichern` (une
//  position de cout) et `psaBestellungSpeichern` (une commande). Chacune
//  appelait `monatsWache` sur la date de l'envoi — c'est-a-dire sur la
//  NOUVELLE. Aucune ne regardait celle de la piece DEJA posee.
//
//  Consequence, la meme pour les trois : une piece inscrite dans un mois
//  ARRETE pouvait en SORTIR, et son montant partir avec elle. Il suffisait
//  de lui donner une date dans un mois ouvert. La cloture d'un mois promet
//  que ses chiffres ne bougent plus ; la moitie de la porte le tenait.
//
//  S204-1 ajoute en plus la FIN de la periode : une Schulung qu'on allonge
//  jusque dans un mois clos y pose des journees non planifiables et des
//  heures de paie.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../../../modules/verwaltung/repository.js";
import { abschlussRepository, ABSCHLUSS_KEY } from "../../../modules/abschluss/repository.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
});

const monatSchliessen = async (monat) => {
  await sSet(ABSCHLUSS_KEY, { [monat]: { monat, status: "geschlossen",
    von: "le propriétaire", ts: new Date().toISOString() } });
  expect(await abschlussRepository.istGeschlossen(monat)).toBe(true);
};
const leer = { maDokumente: [], dokumentTypen: [], schulungen: [], kostenPositionen: [],
  psaArtikel: [], psaBestellungen: [], urlaubKonto: {}, urlaubFreigaben: {},
  maFunktionen: {}, medizinischZugriffe: [] };

describe("S204-1 · une Schulung ne sort pas d'un mois clos", () => {
  it("la formation de septembre (clos) ne se deplace pas en octobre", async () => {
    await sSet(VERWALTUNG_KEY, { ...leer, schulungen: [{ id: "s1", thema: "SiGe",
      von: "2026-09-14", bis: "2026-09-14", datum: "2026-09-14", bisDatum: "2026-09-14",
      kosten: 350, bezahlt: "offen", mitarbeiterId: "m1" }] });
    await monatSchliessen("2026-09");
    await expect(verwaltungRepository.schulungSpeichern({ id: "s1", thema: "SiGe",
      von: "2026-10-14", bis: "2026-10-14", kosten: 350 }))
      .rejects.toThrow(/2026-09 ist abgeschlossen/);
    const S = await sGet(VERWALTUNG_KEY, {});
    expect(S.schulungen[0].von, "elle reste dans son mois").toBe("2026-09-14");
  });

  it("…et son cout ne change pas non plus", async () => {
    await sSet(VERWALTUNG_KEY, { ...leer, schulungen: [{ id: "s1", thema: "SiGe",
      von: "2026-09-14", bis: "2026-09-14", datum: "2026-09-14", bisDatum: "2026-09-14",
      kosten: 350, bezahlt: "offen" }] });
    await monatSchliessen("2026-09");
    await expect(verwaltungRepository.schulungSpeichern({ id: "s1", thema: "SiGe",
      von: "2026-09-14", bis: "2026-09-14", kosten: 1240 }))
      .rejects.toThrow(/2026-09 ist abgeschlossen/);
    const S = await sGet(VERWALTUNG_KEY, {});
    expect(S.schulungen[0].kosten).toBe(350);
  });

  it("une periode qu'on allonge JUSQUE dans un mois clos est refusee", async () => {
    await sSet(VERWALTUNG_KEY, { ...leer, schulungen: [{ id: "s1", thema: "SiGe",
      von: "2026-11-27", bis: "2026-11-27", datum: "2026-11-27", bisDatum: "2026-11-27",
      kosten: 100, bezahlt: "offen" }] });
    await monatSchliessen("2026-12");
    await expect(verwaltungRepository.schulungSpeichern({ id: "s1", thema: "SiGe",
      von: "2026-11-27", bis: "2026-12-02", kosten: 100 }))
      .rejects.toThrow(/2026-12 ist abgeschlossen/);
  });

  it("un mois ouvert passe toujours : la garde juge, elle ne bloque pas tout", async () => {
    await sSet(VERWALTUNG_KEY, { ...leer, schulungen: [{ id: "s1", thema: "SiGe",
      von: "2026-11-14", bis: "2026-11-14", datum: "2026-11-14", bisDatum: "2026-11-14",
      kosten: 350, bezahlt: "offen" }] });
    await monatSchliessen("2026-09");
    const neu = await verwaltungRepository.schulungSpeichern({ id: "s1", thema: "SiGe",
      von: "2026-11-20", bis: "2026-11-20", kosten: 400 });
    expect(neu.kosten).toBe(400);
    expect(neu.von).toBe("2026-11-20");
  });
});

describe("S204-6 · un cout ne sort pas d'un mois clos", () => {
  it("la position de septembre (clos) ne se deplace pas, et son montant ne bouge pas", async () => {
    await sSet(VERWALTUNG_KEY, { ...leer, kostenPositionen: [{ id: "k1",
      kategorie: "leasing", bezeichnung: "Werkzeug", betrag: 120,
      datum: "2026-09-10", verteilungsregel: "direkt" }] });
    await monatSchliessen("2026-09");
    await expect(verwaltungRepository.kostenSpeichern({ id: "k1", kategorie: "leasing",
      bezeichnung: "Werkzeug", betrag: 1200, datum: "2026-10-10" }))
      .rejects.toThrow(/2026-09 ist abgeschlossen/);
    const S = await sGet(VERWALTUNG_KEY, {});
    expect(S.kostenPositionen[0]).toMatchObject({ betrag: 120, datum: "2026-09-10" });
  });

  it("un mois ouvert passe", async () => {
    await sSet(VERWALTUNG_KEY, { ...leer, kostenPositionen: [{ id: "k1",
      kategorie: "leasing", bezeichnung: "Werkzeug", betrag: 120,
      datum: "2026-11-10", verteilungsregel: "direkt" }] });
    await monatSchliessen("2026-09");
    const neu = await verwaltungRepository.kostenSpeichern({ id: "k1", kategorie: "leasing",
      bezeichnung: "Werkzeug", betrag: 130, datum: "2026-11-11" });
    expect(neu.betrag).toBe(130);
  });
});

describe("S204-8 · une commande PSA ne sort pas d'un mois clos", () => {
  it("la commande de septembre (clos) ne se deplace pas", async () => {
    await sSet(VERWALTUNG_KEY, { ...leer, psaBestellungen: [{ id: "b1",
      artikelName: "Helm", menge: 2, betrag: 80, datum: "2026-09-05", status: "offen" }] });
    await monatSchliessen("2026-09");
    await expect(verwaltungRepository.psaBestellungSpeichern({ id: "b1",
      artikelName: "Helm", menge: 2, betrag: 80, datum: "2026-10-05" }))
      .rejects.toThrow(/2026-09 ist abgeschlossen/);
    const S = await sGet(VERWALTUNG_KEY, {});
    expect(S.psaBestellungen[0].datum).toBe("2026-09-05");
  });

  it("un mois ouvert passe", async () => {
    await sSet(VERWALTUNG_KEY, { ...leer, psaBestellungen: [{ id: "b1",
      artikelName: "Helm", menge: 2, betrag: 80, datum: "2026-11-05", status: "offen" }] });
    await monatSchliessen("2026-09");
    const neu = await verwaltungRepository.psaBestellungSpeichern({ id: "b1",
      artikelName: "Helm", menge: 3, betrag: 120, datum: "2026-11-06" });
    expect(neu.menge).toBe(3);
  });
});
