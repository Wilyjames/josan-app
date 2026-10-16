// ============================================================
//  BUGS-947 / L12 · S092-1 (MEDIUM) — « LE VERROU DU MOIS LISAIT L'HEURE DE
//  GREENWICH ».
//
//  `checkinKorrigieren` garde le mois de paie des DEUX cotes : on ne deplace
//  pas une presence hors d'un mois arrete, et on ne la fait pas entrer dans
//  un autre mois arrete. C'est juste. Mais il lisait le mois ainsi :
//
//      String(c.am).slice(0, 7)   et   neuIso.slice(0, 7)
//
//  Or `c.am` est pose par `jetzt()` — un ISO UTC — et `neuIso` est la valeur
//  d'un `datetime-local` convertie. Tronquer un horodatage UTC a sept
//  caracteres lit le mois DE GREENWICH : « 2026-08-31T22:30:00Z » est le
//  1er septembre a Berlin, et le verrou verifiait AOUT.
//
//  CE QUE CELA OUVRAIT : un septembre deja arrete se laissait corriger entre
//  minuit et deux heures du matin du 1er — exactement les heures ou l'on
//  rattrape le pointage de la veille. La presence corrigee est « die
//  Grundlage der LN-Pruefung » (n°95) : elle finit en euros sur une fiche
//  deja partie, et la cloture ne le sait pas.
//
//  LE FUSEAU EST NOMME, PAS HERITE : les horodatages de ce banc sont des
//  instants ABSOLUS (suffixe Z), et les mois attendus sont ceux de Berlin.
//  Le verdict est donc le meme sous TZ=Europe/Berlin et sous TZ=UTC — c'est
//  la clause ③ qui le dit, et elle serait verte par accident si le code
//  heritait le fuseau ambiant d'un conteneur allemand.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";
import { ABSCHLUSS_KEY } from "../../../modules/abschluss/repository.js";

vi.mock("../../../data/queryClient.js", () => ({ queryClient: { invalidateQueries: () => {} } }));
const { sonstigeAntraegeRepository: repo, SONSTIGE_KEY } =
  await import("../../../modules/antraege/repository.js");

// 31.08.2026 a 22:30 UTC : minuit et demi passe le 1er SEPTEMBRE a Berlin
// (CEST, +02:00). Sept caracteres d'UTC disent « 2026-08 ».
const AM_UTC = "2026-08-31T22:30:00.000Z";

const seed = async (am = AM_UTC) => {
  await sSet(SONSTIGE_KEY, { antraege: [], checkins: [{
    id: "c1", zuweisungRef: "2026-08-31:0:0:ma-anna", mitarbeiterId: "ma-anna",
    am, startIso: "2026-08-31T20:00:00.000Z", baustelle: "Nord",
    minuten: 150, stufe: "spaet" }] });
};
const schliesse = (monat) => sSet(ABSCHLUSS_KEY,
  { [monat]: { monat, status: "geschlossen", geschlossenAm: "2026-10-01T08:00:00.000Z" } });

const korrigiere = (amNeu) => repo.checkinKorrigieren({ checkinId: "c1", amNeu,
  grund: "kein Netz auf der Baustelle", akteur: "EL", rolle: "einsatzleiter" });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
});

describe("S092-1 · le mois du verrou est le mois BERLINOIS du pointage", () => {
  it("① septembre ferme : le pointage du 1er a 00:30 Berlin ne se corrige plus", async () => {
    await seed();
    await schliesse("2026-09");
    await expect(korrigiere("2026-09-01T06:00:00.000Z"))
      .rejects.toThrow(/2026-09 ist abgeschlossen/);
  });

  it("② et AOUT ferme ne retient plus un pointage qui n'est pas d'aout", async () => {
    await seed();
    await schliesse("2026-08");
    const nach = await korrigiere("2026-09-01T06:00:00.000Z");
    expect(nach.am, "la correction passe : ce pointage est de septembre")
      .toBe("2026-09-01T06:00:00.000Z");
  });

  it("③ le mois de DESTINATION se lit de la meme facon", async () => {
    // Le pointage est du 15 septembre ; on veut le deplacer au 1er octobre a
    // 00:30 de Berlin, dont l'ISO UTC porte encore « 2026-09 ».
    await seed("2026-09-15T06:00:00.000Z");
    await schliesse("2026-10");
    await expect(korrigiere("2026-09-30T22:30:00.000Z"))
      .rejects.toThrow(/2026-10 ist abgeschlossen/);
  });

  it("④ rien de ferme : la correction passe et garde l'heure d'origine", async () => {
    await seed();
    const nach = await korrigiere("2026-09-01T04:05:00.000Z");
    expect(nach.am).toBe("2026-09-01T04:05:00.000Z");
    expect((nach.korrekturen || []).at(-1).amAlt, "l-heure d-origine descend, rien n-est efface")
      .toBe(AM_UTC);
  });

  it("⑤ un horodatage illisible ne fabrique pas un refus", async () => {
    await seed("pas-une-date");
    await schliesse("2026-09");
    // Le cote ILLISIBLE est ignore ; le cote neuf, lui, est bien juge.
    await expect(korrigiere("2026-09-10T08:00:00.000Z"))
      .rejects.toThrow(/2026-09 ist abgeschlossen/);
    await seed("pas-une-date");
    const nach = await korrigiere("2026-11-10T08:00:00.000Z");
    expect(nach.am).toBe("2026-11-10T08:00:00.000Z");
  });

  it("⑥ les portes d'avant tiennent : role et motif", async () => {
    await seed();
    await expect(repo.checkinKorrigieren({ checkinId: "c1",
      amNeu: "2026-09-01T06:00:00.000Z", grund: "x", akteur: "MA", rolle: "mitarbeiter" }))
      .rejects.toThrow(/Einsatzleitung/);
    await expect(repo.checkinKorrigieren({ checkinId: "c1",
      amNeu: "2026-09-01T06:00:00.000Z", grund: "  ", akteur: "EL", rolle: "einsatzleiter" }))
      .rejects.toThrow(/Grund/);
  });
});
