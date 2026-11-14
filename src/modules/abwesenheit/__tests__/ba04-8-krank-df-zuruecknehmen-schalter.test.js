// ============================================================
//  ba04-8 (P03c, gel 39) — « ↩ Feststellung zurücknehmen » retire la Krankmeldung krank-df,
//  sous read_from["abwesenheit:krank_df_zuruecknehmen"]. AUS = la prod d'aujourd'hui.
//  Par la VRAIE porte de la Durchführung (durchfuehrungRepository.setzen), pas par la fonction seule.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
const karte = {};
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, EVENTLOG_KEY } from "../../../lib/verlauf.js";
import { ABWESENHEIT_KEY } from "../repository.js";
import { durchfuehrungRepository } from "../../durchfuehrung/repository.js";
import { KRANK_DF_ZURUECKNEHMEN_SCHALTER, krankDfZuruecknehmenAn } from "../krankDfSchalter.js";

const basis = { tag: "09.11-15.11.26", name: "Ma Erfunden", maId: "MA-BA048", schichtKey: "b0:t0:p0",
  akteur: "Einsatzleitung", baustelle: "BA048-BAU", schichtDatum: "2026-11-10" };
const krankDf = async () => ((await sGet(ABWESENHEIT_KEY, [])) || []).filter((x) => x && x.quelle === "durchfuehrung" && x.typ === "krank");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setVerlaufAkteur(null);   // comme les bancs de la Durchführung : pas de session nommée (le doute ne refuse jamais)
  delete karte[KRANK_DF_ZURUECKNEHMEN_SCHALTER];
});
afterEach(() => setVerlaufAkteur(null));

async function krankFestgestelltUndZurueck() {
  await durchfuehrungRepository.setzen({ ...basis, status: "nicht_durchgefuehrt", grundId: "krank" });
  const vorher = await krankDf();
  await durchfuehrungRepository.setzen({ ...basis, status: "offen" });
  return { vorher, nachher: await krankDf() };
}

describe("ba04-8 · clé abwesenheit:krank_df_zuruecknehmen", () => {
  it("AUS par défaut, EIN par la carte", () => {
    expect(krankDfZuruecknehmenAn()).toBe(false);
    karte[KRANK_DF_ZURUECKNEHMEN_SCHALTER] = "an"; expect(krankDfZuruecknehmenAn()).toBe(true);
  });
  it("AUS (la prod) : le constat repasse à « offen », la Krankmeldung krank-df reste « eingereicht »", async () => {
    const { vorher, nachher } = await krankFestgestelltUndZurueck();
    expect(vorher).toHaveLength(1); expect(vorher[0].status).toBe("eingereicht");
    expect(nachher).toHaveLength(1); expect(nachher[0].status).toBe("eingereicht");
  });
  it("EIN : le retour à « offen » la retire — storniert, motif, trace au Verlauf", async () => {
    karte[KRANK_DF_ZURUECKNEHMEN_SCHALTER] = "an";
    const { vorher, nachher } = await krankFestgestelltUndZurueck();
    expect(vorher[0].status).toBe("eingereicht");
    expect(nachher).toHaveLength(1);
    expect(nachher[0].status).toBe("storniert");
    expect(nachher[0].zurueckGrund).toBe("Durchführung korrigiert");
    const spur = ((await sGet(EVENTLOG_KEY, [])) || []).find((e) => e && e.aktion === "antrag_zurueckgezogen" && e.ref && e.ref.antragId === nachher[0].id);
    expect(spur, "trace du retrait").toBeTruthy();
  });
  it("EIN, témoin : « durchgeführt » puis « offen » ne touche à aucune Krankmeldung", async () => {
    karte[KRANK_DF_ZURUECKNEHMEN_SCHALTER] = "an";
    await durchfuehrungRepository.setzen({ ...basis, status: "durchgefuehrt" });
    await durchfuehrungRepository.setzen({ ...basis, status: "offen" });
    expect(await krankDf()).toHaveLength(0);
  });
  it("EIN, témoin : une Krankmeldung déjà accordée ne bouge pas", async () => {
    karte[KRANK_DF_ZURUECKNEHMEN_SCHALTER] = "an";
    await durchfuehrungRepository.setzen({ ...basis, status: "nicht_durchgefuehrt", grundId: "krank" });
    const { sSet } = await import("../../../lib/storage.js");
    await sSet(ABWESENHEIT_KEY, (await sGet(ABWESENHEIT_KEY, [])).map((x) => (x && x.quelle === "durchfuehrung" ? { ...x, status: "genehmigt" } : x)));
    await durchfuehrungRepository.setzen({ ...basis, status: "offen" });
    expect((await krankDf())[0].status).toBe("genehmigt");
  });
});
