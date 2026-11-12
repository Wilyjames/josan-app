// ============================================================
//  11.11.2026 · audit mod-mitteilungen · M2 — TEAM › ANFRAGEN JUGE « CHARGEMENT » SUR SES PROPRES SOURCES, ET NE LIT QU'ELLES.
//
//  La file de Team ne montre ni les Nachrichten ni le besoin d'Unterkunft (le propriétaire 09.11, NICHT_IN_TEAM). Mais `laedt` se
//  calculait sur la file ENTIÈRE :
//   · une ligne d'Unterkunft (cachée) + des Anträge pas encore lus → « Alles beantwortet — niemand wartet. » (n°450 :
//     on ne dit jamais « rien d'ouvert » sans avoir lu) ;
//   · tout lu et vide, mais la lecture d'Unterkunft ou du Posteingang en panne → « Wird geladen … » pour toujours.
//  Et Team lisait pour rien le Posteingang, la liste et les règles d'Unterkunft, et recalculait le besoin sur 4 semaines.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const welt = { erfasst: [], antworten: {} };
const zaehler = { unterkunft: 0 };
const lager = { bedarf: [] };
vi.mock("@tanstack/react-query", async (importOriginal) => {
  const echt = await importOriginal();
  const { machUseQuery } = await import("./faux-query.js");
  return { ...echt, useQuery: machUseQuery(welt) };
});
vi.mock("../../modules/unterkunft/ukBedarf.js", async (importOriginal) => {
  const echt = await importOriginal();
  return { ...echt, neueAnfragen: () => { zaehler.unterkunft += 1; return lager.bedarf; } };
});

const { spiele, ALLES_LEER, DATA, ANSICHTEN, LAEDT, KAPUTT } = await import("./welt.js");

const quelle = (mehr = {}) => ({ data: DATA, drole: "master", ansichten: ANSICHTEN, schreibRechte: null, msgs: [], topics: null, antraege: [], lnState: {}, michId: "dp-1", ...mehr });
const BEDARF = [{ id: "uk-1", name: "Probe Eins", maId: "ma-1", baustelle: "Erfunden-Nord", status: "offen", von: "2026-11-16", naechte: 4 }];
const offen = (q) => welt.erfasst.filter((e) => e.quelle === q).map((e) => e.enabled);

beforeEach(() => { welt.erfasst.length = 0; welt.antworten = ALLES_LEER(); zaehler.unterkunft = 0; lager.bedarf = []; });

describe("M2 · « Wird geladen … » et « Alles beantwortet » disent vrai dans Team", () => {
  it("le profil du banc a bien les arts cachées par Team (sinon le banc ne prouve rien)", () => {
    const [q] = spiele(quelle(), { haken: "anfragen" });
    expect(q.arten).toEqual(["abwesenheit", "antrag", "kraftstoff", "material", "ln", "stellungnahme"]);
  });

  it("un besoin d'Unterkunft existe (Team ne le montre pas) et les Anträge ne sont pas encore lus → ENCORE en chargement, jamais « Alles beantwortet »", () => {
    lager.bedarf = BEDARF;
    welt.antworten.sonstige = LAEDT;
    const [q] = spiele(quelle());
    expect(q.zeilen).toEqual([]);
    expect(q.laedt).toBe(true);
    expect(q.ungelesen).toEqual(["sonstige"]);
  });

  it("des Mitteilungen non lues existent (Team ne les montre pas) et le Kraftstoff n'est pas encore lu → en chargement", () => {
    welt.antworten.kraftstoff = LAEDT;
    const msgs = [{ maId: "ma-1", name: "Probe Eins", from: "ma", rd: false, ts: "2026-11-11T07:00:00Z", text: "Frage zur Schicht" }];
    const [q] = spiele(quelle({ msgs }));
    expect(q.zeilen).toEqual([]);
    expect(q.laedt).toBe(true);
  });

  it("tout ce que Team montre est lu et vide, la lecture d'Unterkunft et celle du Posteingang sont en panne → PAS de chargement sans fin", () => {
    welt.antworten.unterkunft = KAPUTT; welt.antworten.unterkunftRegeln = KAPUTT; welt.antworten.posteingang = KAPUTT;
    const [q] = spiele(quelle());
    expect(q.laedt).toBe(false);
    expect(q.ungelesen).toEqual([]);
    expect(q.fehler).toEqual([]);
  });

  it("une source de Team en panne est NOMMÉE (`fehler`) et la file reste « non lue » — on ne prétend pas que personne n'attend", () => {
    welt.antworten.sonstige = KAPUTT;
    const [q] = spiele(quelle());
    expect(q.laedt).toBe(true);
    expect(q.ungelesen).toEqual(["sonstige"]);
    expect(q.fehler).toEqual(["sonstige"]);
  });

  it("tout lu, rien d'ouvert → ni chargement ni panne", () => {
    const [q] = spiele(quelle());
    expect(q).toMatchObject({ laedt: false, ungelesen: [], fehler: [] });
    expect(q.zahlen.gesamt).toBe(0);
  });
});

describe("M2 · Team ne lit que ce qu'il montre", () => {
  it("useAnfragen n'ouvre ni le Posteingang ni l'Unterkunft (liste, règles) et ne calcule plus le besoin sur le plan", () => {
    spiele(quelle());
    expect(offen("posteingang")).toEqual([false]);
    expect(offen("unterkunft")).toEqual([false]);
    expect(offen("unterkunftRegeln")).toEqual([false]);
    expect(zaehler.unterkunft).toBe(0);
  });

  it("il lit toujours ses propres sources", () => {
    spiele(quelle());
    for (const q of ["sonstige", "kraftstoff", "material", "dokumente", "stellungnahmen"]) expect(offen(q)).toEqual([true]);
  });

  it("useQuellen, appelé avec TOUTES les arts (l'écran Mitteilungen), lit comme avant : rien n'est retiré à cette voie", () => {
    lager.bedarf = BEDARF;
    const [q] = spiele({ arten: ["nachricht", "abwesenheit", "antrag", "kraftstoff", "material", "ln", "unterkunft", "stellungnahme"], drole: "master", michId: "dp-1", marke: 0, data: DATA, msgs: [], antraege: [], lnState: {} }, { haken: "quellen" });
    expect(offen("posteingang")).toEqual([true]);
    expect(offen("unterkunft")).toEqual([true]);
    expect(q.unterkunft).toBe(BEDARF);
    expect(q.posteingang).toEqual([]);
    expect(q.fehler).toEqual([]);
  });

  it("un profil sans droit de décision ne lit toujours rien de plus (aucun droit élargi)", () => {
    const [q] = spiele(quelle({ drole: "master", ansichten: ["msgs", "unterkunft"] }));
    expect(q.arten).toEqual([]);
    expect(welt.erfasst.every((e) => e.enabled === false)).toBe(true);
    expect(q.laedt).toBe(false);
  });
});
