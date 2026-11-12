// ============================================================
//  LAUF 4 · TÉMOIN — TROIS PORTES RÉAPPRENNENT LE VERROU DU MOIS
//  (18.10.2026, train 4, colonne PRÜFSTAND, ordre de le propriétaire : « répare les 5
//  verrous du mois troués maintenant, avec témoins et mesure »).
//
//  L'INSTRUCTION DES CINQ a rendu trois vrais trous et deux fausses
//  accusations (monatOeffnen : verrou inversé, M0 — et abrechnungNachtragen :
//  la porte de correction du verrou, GF + motif, prouvée au banc le même
//  jour ; les deux vont à l'instrument). Les trois trous :
//
//  · unterkunftRepository.freigeben — la porte de sortie écrit `bis` sans
//    demander le mois, alors que sa voisine zahlungLoeschen (l.628) et le
//    retour belegungWiederOeffnen (l.702) le demandent. Une fin de séjour
//    déplace des nuits, donc des euros répartis, dans un mois qui peut être
//    payé (BEFUNDE-M4, classe les-deux).
//  · unterkunftRepository.belegungAendern — le ✎ fait la même écriture que
//    freigeben (von/bis) sans le même verrou : un simple patch contournait
//    en silence ce que la porte de saisie refuse.
//  · notationRepository.ereignisEntscheiden — la CINQUIÈME porte de S179-6 :
//    ses sœurs (schuldEntscheiden, stellungnahmeLoeschen, bewertungLoeschen,
//    bewertungZuruecknehmen) appellent notenMonateFrei, pas elle. Décider un
//    Vorschlag RETIRE le point qu'une acceptation avait posé — daté, donc
//    d'un mois qui peut être photographié.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { unterkunftRepository, UNTERKUNFT_KEY } from "../../modules/unterkunft/repository.js";
import { notationRepository, NOTATION_KEY } from "../../modules/notation/repository.js";
import { abschlussRepository } from "../../modules/abschluss/repository.js";
import { sGet, sSet } from "../../lib/storage.js";

async function monatZu(monat) {
  // Le monde est partagé entre les clauses : un mois déjà clos par une clause
  // précédente reste clos, et c'est tout ce que le décor demande.
  try {
    const r = await abschlussRepository.schliessen({ monat, schnappschuss: {},
      akteur: "Essai Master", rolle: "master", notiz: "LAUF 4 · témoin verrou" });
    expect(r && r.monat, `le décor doit pouvoir clore ${monat}`).toBe(monat);
  } catch (e) {
    if (!/bereits geschlossen/.test(String(e && e.message))) throw e;
  }
}

async function hausMit(belegung) {
  const S = (await sGet(UNTERKUNFT_KEY, null)) || { unterkuenfte: [] };
  const id = "uk-temoin-" + Math.random().toString(36).slice(2, 8);
  const b = { id: "b-" + id, name: "Essai Mann", maId: null, von: "2026-08-01", ...belegung };
  await sSet(UNTERKUNFT_KEY, { ...S, unterkuenfte: [...(S.unterkuenfte || []),
    { id, name: "Haus Témoin", adresse: "Teststr. 1", belegungen: [b] }] });
  return { id, belegungId: b.id };
}

describe("train 4 · les trois verrous du mois réparés", () => {
  it("freigeben : une fin dans un mois CLOS refuse, en nommant le mois", async () => {
    await monatZu("2026-08");
    const { id, belegungId } = await hausMit({ von: "2026-07-01" });
    await expect(unterkunftRepository.freigeben(id, belegungId, "2026-08-15", "Essai"))
      .rejects.toThrow(/Monat 2026-08 ist geschlossen/);
  });

  it("freigeben : une fin dans un mois OUVERT passe comme hier", async () => {
    const { id, belegungId } = await hausMit({ von: "2026-09-01" });
    const r = await unterkunftRepository.freigeben(id, belegungId, "2026-09-20", "Essai");
    expect(r).toBe(true);
  });

  it("freigeben : déplacer une fin DÉJÀ posée dans un mois clos refuse aussi", async () => {
    await monatZu("2026-08");
    const { id, belegungId } = await hausMit({ von: "2026-07-01", bis: "2026-08-20" });
    await expect(unterkunftRepository.freigeben(id, belegungId, "2026-09-05", "Essai"))
      .rejects.toThrow(/Monat 2026-08 ist geschlossen/);
  });

  it("belegungAendern : un patch qui déplace bis dans un mois clos refuse", async () => {
    await monatZu("2026-08");
    const { id, belegungId } = await hausMit({ von: "2026-07-01", bis: "2026-09-10" });
    await expect(unterkunftRepository.belegungAendern(id, belegungId, { bis: "2026-08-25" }, "Essai"))
      .rejects.toThrow(/Monat 2026-08 ist geschlossen/);
  });

  it("belegungAendern : un patch qui ne touche pas aux dates passe, même si le séjour borde un mois clos", async () => {
    await monatZu("2026-08");
    const { id, belegungId } = await hausMit({ von: "2026-07-01", bis: "2026-08-20" });
    const r = await unterkunftRepository.belegungAendern(id, belegungId, { bett: "B2" }, "Essai");
    expect(r === undefined || r === true || typeof r === "object").toBe(true);
    const S = await sGet(UNTERKUNFT_KEY, {});
    const u = (S.unterkuenfte || []).find((x) => x.id === id);
    expect(u.belegungen[0].bett).toBe("B2");
  });

  it("ereignisEntscheiden : démentir un point posé dans un mois CLOS refuse — le point reste", async () => {
    await monatZu("2026-08");
    const S = (await sGet(NOTATION_KEY, null)) || {};
    const e = { id: "ev-temoin-1", mitarbeiterId: "m-temoin", quelle: "puenktlichkeit",
      delta: 1, createdAt: "2026-08-12T08:00:00.000Z" };
    const v = { id: "vs-temoin-1", mitarbeiterId: "m-temoin", quelle: "puenktlichkeit",
      delta: 1, status: "angenommen", ereignisId: e.id, refTabelle: "checkins",
      refId: "ref-temoin", notiz: "Essai" };
    await sSet(NOTATION_KEY, { ...S,
      bewertungEreignisse: [...(S.bewertungEreignisse || []), e],
      notenVorschlaege: [...(S.notenVorschlaege || []), v] });
    await expect(notationRepository.ereignisEntscheiden({ id: v.id, entscheidung: "abgelehnt",
      begruendung: "LAUF 4, essai : démenti après clôture", wer: "Essai" }))
      .rejects.toThrow(/Monat 2026-08 ist abgeschlossen/);
    const S2 = await sGet(NOTATION_KEY, {});
    expect((S2.bewertungEreignisse || []).some((x) => x && x.id === e.id),
      "le refus laisse le point debout : rien ne bouge à moitié").toBe(true);
  });

  it("ereignisEntscheiden : le même démenti dans un mois OUVERT passe et retire le point", async () => {
    const S = (await sGet(NOTATION_KEY, null)) || {};
    const e = { id: "ev-temoin-2", mitarbeiterId: "m-temoin", quelle: "puenktlichkeit",
      delta: 1, createdAt: "2026-09-12T08:00:00.000Z" };
    const v = { id: "vs-temoin-2", mitarbeiterId: "m-temoin", quelle: "puenktlichkeit",
      delta: 1, status: "angenommen", ereignisId: e.id, refTabelle: "checkins",
      refId: "ref-temoin-2", notiz: "Essai" };
    await sSet(NOTATION_KEY, { ...S,
      bewertungEreignisse: [...(S.bewertungEreignisse || []), e],
      notenVorschlaege: [...(S.notenVorschlaege || []), v] });
    const r = await notationRepository.ereignisEntscheiden({ id: v.id, entscheidung: "abgelehnt",
      begruendung: "LAUF 4, essai : démenti ordinaire", wer: "Essai" });
    expect(r.status).toBe("abgelehnt");
    const S2 = await sGet(NOTATION_KEY, {});
    expect((S2.bewertungEreignisse || []).some((x) => x && x.id === e.id)).toBe(false);
  });
});
