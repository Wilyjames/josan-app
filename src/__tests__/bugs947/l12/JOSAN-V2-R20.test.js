// ============================================================
//  BUGS-947 / L12 · JOSAN-V2-R20 — « UN ANTRAG ETEINT REVENAIT EN ATTENTE ».
//
//  `tauschKollegeAntwortZuruecknehmen` remet le dossier a `status:"kollege"`
//  — « la question revient au collegue, elle attend de nouveau ». Les deux
//  portes qui la precedaient ne gardaient que `umgesetzt` (le tausch est
//  inscrit au plan) et `genehmigt` (l'Einsatzleitung a tranche).
//
//  Il manquait la FIN QUI N'EST NI UN OUI NI UN NON : `entfallen` — la
//  Schicht n'a pas lieu, le Mitarbeiter ou le collegue a ete retire. Sur une
//  telle ligne, `kollegeAntwort` reste GRAVEE : rien n'arretait la reprise,
//  et un dossier eteint RESSUSCITAIT, avec sa cloche au collegue et son
//  attente a l'ecran de la Dispo. Idem pour une ligne supprimee
//  (`geloescht`), et pour un refus de la DISPO apres un « ja » du collegue :
//  la reprise effacait cette decision en silence.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { sonstigeAntraegeRepository, SONSTIGE_KEY } from "../../../modules/antraege/repository.js";
import { notificationsRepository, _resetDemo } from "../../../modules/notifications/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
});

/** Un tausch dont le collegue a deja repondu — l'etat exact d'ou part la
 *  reprise. `zusatz` porte la fin (ou l'absence de fin) qu'on mesure. */
const seed = async (zusatz) => {
  const a = {
    id: "t1", typ: "tausch", name: "Anna Mueller", mitarbeiterId: "m1",
    zielMitarbeiter: "Bernd Klein", zielMitarbeiterId: "m2",
    status: "kollege", kollegeAntwort: "nein", kollegeAm: "2026-10-01T08:00:00.000Z",
    kollegeGrund: "keine Zeit", erstelltAm: "2026-09-30T08:00:00.000Z",
    ...zusatz,
  };
  await sSet(SONSTIGE_KEY, { antraege: [a], checkins: [] });
  return a;
};

const nehmen = (zusatz = {}) => sonstigeAntraegeRepository.tauschKollegeAntwortZuruecknehmen({
  id: "t1", grund: "Ich habe mich doch freigemacht", mitarbeiterId: "m2", ...zusatz });

describe("JOSAN-V2-R20 · la reprise ne ressuscite plus un dossier eteint", () => {
  it("un tausch « entfallen » refuse la reprise, et le dit", async () => {
    await seed({ status: "entfallen", entfallenGrund: "Die Schicht findet nicht mehr statt" });
    await expect(nehmen()).rejects.toThrow(/entfallen/);
  });

  it("…et l'etat ne bouge pas d'un octet : ni statut, ni reponse, ni journal", async () => {
    await seed({ status: "entfallen", entfallenGrund: "Der Mitarbeiter wurde entfernt" });
    await expect(nehmen()).rejects.toThrow();
    const S = await sGet(SONSTIGE_KEY, {});
    expect(S.antraege[0].status, "le dossier reste eteint").toBe("entfallen");
    expect(S.antraege[0].kollegeAntwort, "la reponse du collegue reste gravee").toBe("nein");
    expect(S.antraege[0].kollegeRuecknahmen, "aucune reprise inscrite").toBeUndefined();
  });

  it("…et aucune cloche ne part vers le collegue d'un dossier eteint", async () => {
    await seed({ status: "entfallen" });
    await expect(nehmen()).rejects.toThrow();
    const n = await notificationsRepository.list({ art: "ma", id: "m2" });
    expect(n.filter((x) => x && x.typ === "tausch_anfrage"),
      "une question qui n'a plus d'objet ne se repose pas").toEqual([]);
  });

  it("un tausch supprime refuse aussi", async () => {
    await seed({ geloescht: true });
    await expect(nehmen()).rejects.toThrow(/gel/);
  });

  it("un refus de la DISPO apres un « ja » du collegue n'est pas une attente", async () => {
    await seed({ status: "abgelehnt", kollegeAntwort: "ja", kollegeGrund: null });
    await expect(nehmen()).rejects.toThrow(/entschieden/);
  });

  it("le cas LEGITIME passe toujours : le collegue avait dit « nein » et revient dessus", async () => {
    await seed({ status: "abgelehnt" });
    const neu = await nehmen();
    expect(neu.status, "la question retourne exactement ou elle attendait").toBe("kollege");
    expect(neu.kollegeAntwort).toBeNull();
    expect(neu.kollegeRuecknahmen).toHaveLength(1);
  });

  it("…et depuis l'attente elle-meme aussi", async () => {
    await seed({});
    const neu = await nehmen();
    expect(neu.status).toBe("kollege");
    expect(neu.kollegeAntwort).toBeNull();
  });
});
