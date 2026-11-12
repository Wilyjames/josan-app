// ============================================================
//  BUGS-947 · L13 · S179-6 (MEDIUM) — UNE SEULE PORTE SUR QUATRE
//  REGARDAIT LE MOIS CLOS.
//
//  `bewertungLoeschen` pose le verrou depuis le R6 du 04.09 et ecrit la
//  regle : « la note ne paie personne, mais elle est DATEE : un mois
//  photographie ne se reecrit pas par la bande ». Trois gestes voisins
//  ajoutaient ou retiraient pourtant des points dans un mois clos sans
//  rien demander : `schuldEntscheiden`, `stellungnahmeLoeschen` et
//  `bewertungZuruecknehmen`.
//
//  Le chemin est rare — il faut un fait DATE dans un mois deja clos — et
//  c'est bien pour cela que personne ne le voyait.
//
//  + S179-8 (LOW) : la reprise d'une proposition filtrait par FAIT
//  (mitarbeiterId + quelle + refId) et emportait les autres points
//  `puenktlichkeit` du meme pointage. Elle nomme desormais SON evenement.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { notationRepository, NOTATION_KEY } from "../../../modules/notation/repository.js";
import { abschlussRepository } from "../../../modules/abschluss/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Statistiker" });
});

async function monatSchliessen(monat) {
  await abschlussRepository.schliessen({ monat, akteur: "Chefin", rolle: "master" });
  expect(await abschlussRepository.istGeschlossen(monat)).toBe(true);
}

/** Un point de note DATE dans un mois donne, pose directement dans l'etat :
 *  `bewertungHinzufuegen` daterait d'aujourd'hui, et c'est justement un
 *  evenement d'AOUT qu'il faut pour mesurer le verrou. */
async function punktImMonat({ mitarbeiterId, quelle, refId, delta, monat, id }) {
  const S = (await sGet(NOTATION_KEY, null)) || {};
  const alt = Array.isArray(S.bewertungEreignisse) ? S.bewertungEreignisse : [];
  const e = { id, mitarbeiterId, quelle, refId, delta,
    notiz: "banc S179-6", erstelltVon: "banc", createdAt: `${monat}-14T08:00:00.000Z` };
  await sSet(NOTATION_KEY, { ...S, bewertungEreignisse: [...alt, e] });
  return e;
}

async function punkte(mitarbeiterId) {
  const S = (await sGet(NOTATION_KEY, null)) || {};
  return (S.bewertungEreignisse || []).filter((e) => e.mitarbeiterId === mitarbeiterId);
}

describe("S179-6 — bewertungZuruecknehmen garde le mois clos", () => {
  it("un malus d'aout ne se reprend plus une fois aout clos", async () => {
    await punktImMonat({ id: "b-aug", mitarbeiterId: "m1", quelle: "einsatz",
      refId: "ref-1", delta: -5, monat: "2026-08" });
    await monatSchliessen("2026-08");
    await expect(notationRepository.bewertungZuruecknehmen({
      mitarbeiterId: "m1", quelle: "einsatz", refId: "ref-1", akteur: "banc" }))
      .rejects.toThrow(/2026-08 ist abgeschlossen/);
    expect(await punkte("m1")).toHaveLength(1);
  });

  it("un malus d'un mois OUVERT se reprend comme avant", async () => {
    await punktImMonat({ id: "b-sep", mitarbeiterId: "m1", quelle: "einsatz",
      refId: "ref-2", delta: -5, monat: "2026-09" });
    await monatSchliessen("2026-08");
    const r = await notationRepository.bewertungZuruecknehmen({
      mitarbeiterId: "m1", quelle: "einsatz", refId: "ref-2", akteur: "banc" });
    expect(r.entfernt).toBe(1);
    expect(await punkte("m1")).toHaveLength(0);
  });
});

/** Une affaire AVEC son malus, et ce malus re-date dans `monat`.
 *
 *  Le malus ne nait PAS de `stellungnahmeSpeichern` (l'en-tete du depot le
 *  laisse croire, mais seul `schuldEntscheiden` le pose). On tranche donc
 *  d'abord, puis on re-date l'evenement : c'est exactement l'etat que le
 *  defaut decrit — un point de note DATE dans un mois qu'on cloture ensuite.
 */
async function affaireMitMalusIm(monat) {
  const s = await notationRepository.stellungnahmeSpeichern({
    baustelle: "P-947-BAU", betreff: "P-947-BETREFF", verursacher: ["m1"],
    erstelltVon: "banc" });
  await notationRepository.schuldEntscheiden({ id: s.id, mitarbeiterId: "m1",
    entscheidung: "verschuldet", begruendung: "banc", entschiedenVon: "banc" });
  const S = await sGet(NOTATION_KEY, null);
  const meine = (S.bewertungEreignisse || [])
    .filter((e) => e.quelle === "stellungnahme" && e.refId === s.id);
  expect(meine, "le malus est bien pose").toHaveLength(1);
  await sSet(NOTATION_KEY, { ...S, bewertungEreignisse: (S.bewertungEreignisse || [])
    .map((e) => (e.refId === s.id ? { ...e, createdAt: `${monat}-14T08:00:00.000Z` } : e)) });
  return s;
}

describe("S179-6 — stellungnahmeLoeschen garde le mois clos", () => {
  it("effacer une affaire dont le malus est dans un mois clos est refuse", async () => {
    const s = await affaireMitMalusIm("2026-08");
    await monatSchliessen("2026-08");
    await expect(notationRepository.stellungnahmeLoeschen(s.id, "banc S179-6"))
      .rejects.toThrow(/2026-08 ist abgeschlossen/);
    const nach = await sGet(NOTATION_KEY, null);
    expect(nach.stellungnahmen.some((x) => x.id === s.id),
      "l'affaire est toujours la").toBe(true);
    expect(await punkte("m1"), "et son malus aussi").toHaveLength(1);
  });

  it("malus dans un mois OUVERT : l'effacement passe, cascade comprise", async () => {
    const s = await affaireMitMalusIm("2026-09");
    await monatSchliessen("2026-08");
    await notationRepository.stellungnahmeLoeschen(s.id, "banc S179-6");
    const nach = await sGet(NOTATION_KEY, null);
    expect(nach.stellungnahmen.some((x) => x.id === s.id)).toBe(false);
    expect(await punkte("m1")).toHaveLength(0);
  });
});

describe("S179-6 — schuldEntscheiden garde le mois clos", () => {
  it("reprendre un verschuldet date d'un mois clos est refuse", async () => {
    const s = await affaireMitMalusIm("2026-08");
    await monatSchliessen("2026-08");
    await expect(notationRepository.schuldEntscheiden({ id: s.id, mitarbeiterId: "m1",
      entscheidung: "kein_verschulden", begruendung: "banc", entschiedenVon: "banc" }))
      .rejects.toThrow(/2026-08 ist abgeschlossen/);
    expect(await punkte("m1"), "le malus reste debout").toHaveLength(1);
  });

  it("un mois ouvert : la reprise passe et la note remonte", async () => {
    const s = await affaireMitMalusIm("2026-09");
    await monatSchliessen("2026-08");
    const neu = await notationRepository.schuldEntscheiden({ id: s.id,
      mitarbeiterId: "m1", entscheidung: "kein_verschulden", begruendung: "banc",
      entschiedenVon: "banc" });
    expect(neu.schuldfrage.m1.status).toBe("kein_verschulden");
    expect(await punkte("m1")).toHaveLength(0);
  });
});

describe("S179-8 — la reprise nomme SON evenement, pas le fait", () => {
  it("un second point sur le meme pointage ne tombe plus avec", async () => {
    const mien = await punktImMonat({ id: "b-mien", mitarbeiterId: "m1",
      quelle: "puenktlichkeit", refId: "checkin-9", delta: -2, monat: "2026-09" });
    await punktImMonat({ id: "b-legacy", mitarbeiterId: "m1",
      quelle: "puenktlichkeit", refId: "checkin-9", delta: -3, monat: "2026-09" });

    const r = await notationRepository.bewertungZuruecknehmen({ mitarbeiterId: "m1",
      quelle: "puenktlichkeit", refId: "checkin-9", ereignisId: mien.id, akteur: "banc" });
    expect(r.entfernt).toBe(1);
    expect((await punkte("m1")).map((e) => e.id)).toEqual(["b-legacy"]);
  });

  it("sans `ereignisId`, la cascade par FAIT reste celle d'avant", async () => {
    await punktImMonat({ id: "b-1", mitarbeiterId: "m1", quelle: "puenktlichkeit",
      refId: "checkin-9", delta: -2, monat: "2026-09" });
    await punktImMonat({ id: "b-2", mitarbeiterId: "m1", quelle: "puenktlichkeit",
      refId: "checkin-9", delta: -3, monat: "2026-09" });
    const r = await notationRepository.bewertungZuruecknehmen({ mitarbeiterId: "m1",
      quelle: "puenktlichkeit", refId: "checkin-9", akteur: "banc" });
    expect(r.entfernt).toBe(2);
  });

  it("un `ereignisId` d'un AUTRE homme ne retire rien", async () => {
    await punktImMonat({ id: "b-fremd", mitarbeiterId: "m2", quelle: "puenktlichkeit",
      refId: "checkin-9", delta: -2, monat: "2026-09" });
    const r = await notationRepository.bewertungZuruecknehmen({ mitarbeiterId: "m1",
      quelle: "puenktlichkeit", refId: "checkin-9", ereignisId: "b-fremd", akteur: "banc" });
    expect(r.entfernt).toBe(0);
    expect(await punkte("m2")).toHaveLength(1);
  });
});
