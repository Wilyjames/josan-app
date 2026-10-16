// ============================================================
//  BUGS-947 / L12 · S091-6, S091-7 et S092-4 (LOW) — TROIS LECTURES QUI NE
//  SUIVAIENT PAS LE RESTE DU MODULE.
//
//  S091-6 · `tauschImPlan` comparait `abgerechnet !== name` a l'octet pres,
//    pendant que le doublon deux lignes plus bas passe par
//    `schonEingeplantAmTag`, qui lit par `gleicherName`. Deux autorites pour
//    une seule question — « ce nom designe-t-il le meme homme ? ». Un espace
//    surnumeraire dans la cellule `abgerechnet` (champ libre a datalist)
//    refusait donc un echange EN FAVEUR de celui qui la porte deja, avec le
//    motif « deja decompte » et son propre nom en face.
//
//  S091-7 · `abzugStornieren` lisait `a.abzuege` cru, pendant que tout le
//    reste du module passe par `abzuegeVon`, qui couvre les coupes ecrites
//    AVANT que la liste n'existe (un seul `abzugMonat`/`abzugBetrag`). Sur un
//    Vorschuss de cette epoque, l'argent etait bien retire du salaire et la
//    porte de retour repondait « Dieser Abzug existiert nicht » : une coupe
//    sans chemin de retour, c'est-a-dire celle qu'on ne peut pas corriger.
//
//  S092-4 · le journal de `vorschussAbziehen` ecrivait `nachher: "abgezogen"`
//    en dur. Une coupe partielle — ou plafonnee par le Brutto du mois —
//    laisse l'Antrag « genehmigt », parce qu'il reste du. Relu plus tard, le
//    Verlauf affirmait une affaire close sur un engagement encore ouvert, et
//    c'est le journal qu'on croit en cas de litige.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";
import { tauschImPlan, TAUSCH_REFUS } from "../../../modules/antraege/logic.js";
import { verlaufListe } from "../../../lib/verlauf.js";

vi.mock("../../../data/queryClient.js", () => ({ queryClient: { invalidateQueries: () => {} } }));
const { sonstigeAntraegeRepository: repo, SONSTIGE_KEY } =
  await import("../../../modules/antraege/repository.js");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
});

// Une semaine minimale : un bloc, une ligne, sept jours.
const woche = (zelle) => ({ tag: "2026-10-05", monday: "2026-10-05",
  blocks: [{ pers: [{ perDay: { 2: zelle } }] }] });

describe("S091-6 · le nom se compare comme partout ailleurs", () => {
  it("① un espace surnumeraire ne refuse plus celui qui porte deja la Schicht", () => {
    const w = woche({ abgerechnet: "Anna  Krause ", gemeldet: "Anna Krause" });
    const r = tauschImPlan(w, { block: 0, pi: 0, tag: 2 }, "Anna Krause");
    expect(r.ok, `refus : ${r.grund || ""}`).toBe(true);
  });

  it("② un AUTRE homme reste refuse, avec son motif et son nom", () => {
    const w = woche({ abgerechnet: "Bertil Sand", gemeldet: "Bertil Sand" });
    const r = tauschImPlan(w, { block: 0, pi: 0, tag: 2 }, "Anna Krause");
    expect(r.ok).toBe(false);
    expect(r.grund).toBe(TAUSCH_REFUS.abgerechnet);
    expect(r.wer).toBe("Bertil Sand");
  });

  it("③ sans ligne decomptee, l'echange passe comme avant", () => {
    const w = woche({ gemeldet: "Bertil Sand" });
    const r = tauschImPlan(w, { block: 0, pi: 0, tag: 2 }, "Anna Krause");
    expect(r.ok).toBe(true);
    expect(w.blocks[0].pers[0].perDay[2].gemeldet, "seul le NOM change de main")
      .toBe("Anna Krause");
  });
});

describe("S091-7 · la coupe HERITEE se defait aussi", () => {
  // Un Vorschuss de l'epoque d'avant la liste : un seul `abzugMonat` /
  // `abzugBetrag`, et le statut « abgezogen ». C'est la forme que
  // `abzuegeVon` existe pour lire.
  const alt = {
    id: "v-alt", mitarbeiterId: "ma-anna", name: "Anna Krause", typ: "vorschuss",
    betrag: 300, status: "abgezogen", grund: "Kaution",
    abzugMonat: "2026-09", abzugBetrag: 300, abgezogenAm: "2026-09-10T08:00:00.000Z",
    abgezogenVon: "Lohn", abzugFaellig: "2026-09-15",
    createdAt: "2026-09-01T08:00:00.000Z", updatedAt: "2026-09-10T08:00:00.000Z",
  };

  it("④ elle se retrouve, et le retour l'annule", async () => {
    await sSet(SONSTIGE_KEY, { antraege: [alt], checkins: [] });
    const nach = await repo.abzugStornieren({ id: "v-alt", abzugIndex: 0,
      grund: "falscher Monat", akteur: "Lohn", rolle: "chefin" });
    expect(nach.abzuege, "la liste est vide : la coupe est defaite").toEqual([]);
    expect(nach.status, "l'engagement se rouvre").toBe("genehmigt");
    expect(nach.abzugBetrag).toBe(null);
    // Le storno garde la coupe d'origine, avec son montant et son mois.
    expect(nach.abzugStornos).toHaveLength(1);
    expect(nach.abzugStornos[0].betrag).toBe(300);
    expect(nach.abzugStornos[0].monat).toBe("2026-09");
    expect(nach.abzugStornos[0].stornoGrund).toBe("falscher Monat");
  });

  it("⑤ et la piece ressort au format courant : l'heritage ne se propage pas", async () => {
    await sSet(SONSTIGE_KEY, { antraege: [alt], checkins: [] });
    await repo.abzugStornieren({ id: "v-alt", abzugIndex: 0,
      grund: "falscher Monat", akteur: "Lohn", rolle: "chefin" });
    const neu = await repo.vorschussAbziehen({ id: "v-alt", abgezogenVon: "Lohn",
      monat: "2026-10" });
    expect(Array.isArray(neu.abzuege)).toBe(true);
    expect(neu.abzuege).toHaveLength(1);
    expect(neu.abzugBetrag, "tout le reste, et il est entier").toBe(300);
  });

  it("⑥ ce qui n'est pas un Vorschuss n'a pas de coupe a defaire", async () => {
    await sSet(SONSTIGE_KEY, { antraege: [{ ...alt, id: "t1", typ: "tausch",
      betrag: null, status: "genehmigt" }], checkins: [] });
    await expect(repo.abzugStornieren({ id: "t1", abzugIndex: 0,
      grund: "x", akteur: "Lohn", rolle: "chefin" })).rejects.toThrow(/kein Vorschuss/);
  });
});

describe("S092-4 · le journal dit le statut REEL", () => {
  const genehmigt = async (betrag) => {
    const a = await repo.antragStellen({ mitarbeiterId: "ma-anna", name: "Anna Krause",
      typ: "vorschuss", betrag });
    return repo.antragBearbeiten({ id: a.id, status: "genehmigt", bearbeitetVon: "GF" });
  };
  // `verlaufListe` rend le PLUS RECENT d'abord : la derniere trace est donc
  // la premiere de la liste filtree.
  const letzteSpur = async () => ((await verlaufListe("antraege")) || [])
    .find((e) => e && e.aktion === "vorschuss_abgezogen");

  it("⑦ une coupe PARTIELLE laisse le journal sur « genehmigt »", async () => {
    const a = await genehmigt(800);
    const nach = await repo.vorschussAbziehen({ id: a.id, abgezogenVon: "Lohn",
      monat: a.abzugFaellig.slice(0, 7), betrag: 200,
      aenderungsGrund: "Teilzahlung vereinbart" });
    expect(nach.status).toBe("genehmigt");
    const spur = await letzteSpur();
    expect(spur.nachher, "le journal suit le magasin").toBe("genehmigt");
  });

  it("⑧ une coupe PLAFONNEE par le Brutto du mois : meme verdict", async () => {
    const a = await genehmigt(800);
    const nach = await repo.vorschussAbziehen({ id: a.id, abgezogenVon: "Lohn",
      monat: a.abzugFaellig.slice(0, 7), verfuegbar: 300 });
    expect(nach.abzugBetrag).toBe(300);
    expect(nach.status).toBe("genehmigt");
    expect((await letzteSpur()).nachher).toBe("genehmigt");
  });

  it("⑨ et la coupe qui SOLDE dit bien « abgezogen »", async () => {
    const a = await genehmigt(300);
    const nach = await repo.vorschussAbziehen({ id: a.id, abgezogenVon: "Lohn",
      monat: a.abzugFaellig.slice(0, 7) });
    expect(nach.status).toBe("abgezogen");
    expect((await letzteSpur()).nachher).toBe("abgezogen");
  });
});
