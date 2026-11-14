// ============================================================
//  T41 · ba04 « 1 geste = 1 avis » (décision M4) — le constat « nicht durchgeführt — krank » remis à
//  « offen » ne doit jamais donner deux avis à la Verwaltung.
//  Deux clés se croisent sur ce geste :
//   - abwesenheit:krank_df_zuruecknehmen (ba04-8, gel 39) : retire la Krankmeldung ; porte refusée → sa cloche ;
//   - durchfuehrung:krank_zurueck_melden (H3, P1 P20) : cloche « Krankmeldung prüfen ».
//  Règle : ba04-8 EIN → son chemin seul pour « offen » ; ba04-8 AUS → H3 sous sa propre clé (AUS = gel).
//  Par la VRAIE porte de la Durchführung (durchfuehrungRepository.setzen).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
const karte = {};
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { ABWESENHEIT_KEY } from "../../abwesenheit/repository.js";
import { durchfuehrungRepository } from "../repository.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { KRANK_DF_ZURUECKNEHMEN_SCHALTER } from "../../abwesenheit/krankDfSchalter.js";
import { KRANK_ZURUECK_SCHALTER } from "../krankZurueck.js";

const basis = { tag: "09.11-15.11.26", name: "Ma Erfunden", maId: "MA-GESTE1", schichtKey: "b0:t0:p0",
  akteur: "Einsatzleitung", baustelle: "GESTE1-BAU", schichtDatum: "2026-11-10" };
const KRANK_TYPEN = ["krank_aus_durchfuehrung", "krank_aus_durchfuehrung_zurueck"];
let gesendet;
const krankDf = async () => ((await sGet(ABWESENHEIT_KEY, [])) || []).filter((x) => x && x.quelle === "durchfuehrung" && x.typ === "krank");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  for (const k of Object.keys(karte)) delete karte[k];
  setDemo(true); setVerlaufAkteur(null);
  gesendet = [];
  vi.spyOn(notificationsRepository, "sende").mockImplementation(async (n) => { gesendet.push(n); return n; });
});
afterEach(() => { vi.restoreAllMocks(); setVerlaufAkteur(null); });

/** Constat krank, puis on compte les avis du SEUL geste « offen ». */
async function geste({ genehmigt = false, nach = "offen", ohneKrankDf = false } = {}) {
  await durchfuehrungRepository.setzen({ ...basis, status: "nicht_durchgefuehrt", grundId: "krank" });
  if (genehmigt) await sSet(ABWESENHEIT_KEY, (await sGet(ABWESENHEIT_KEY, [])).map((x) => (x && x.quelle === "durchfuehrung" ? { ...x, status: "genehmigt" } : x)));
  if (ohneKrankDf) await sSet(ABWESENHEIT_KEY, (await sGet(ABWESENHEIT_KEY, [])).filter((x) => !(x && x.quelle === "durchfuehrung")));
  gesendet.length = 0;
  await durchfuehrungRepository.setzen({ ...basis, status: nach });
  return gesendet.filter((n) => n && n.an === "dispo:verwaltung" && KRANK_TYPEN.includes(n.typ));
}

describe("ba04 · 1 geste = 1 avis (constat krank → offen)", () => {
  it("les deux clés AUS = le gel : aucun avis, la Krankmeldung reste « eingereicht »", async () => {
    expect(await geste()).toHaveLength(0);
    expect((await krankDf())[0].status).toBe("eingereicht");
  });
  it("ba04-8 AUS, H3 EIN : un avis, celui de H3", async () => {
    karte[KRANK_ZURUECK_SCHALTER] = "an";
    const a = await geste();
    expect(a.map((n) => n.typ)).toEqual(["krank_aus_durchfuehrung_zurueck"]);
  });
  it("ba04-8 EIN, H3 AUS : retrait silencieux, aucun avis en double", async () => {
    karte[KRANK_DF_ZURUECKNEHMEN_SCHALTER] = "an";
    expect(await geste()).toHaveLength(0);
    expect((await krankDf())[0].status).toBe("storniert");
  });
  it("les deux EIN : le chemin ba04-8 seul — retrait, pas de cloche H3", async () => {
    karte[KRANK_DF_ZURUECKNEHMEN_SCHALTER] = "an"; karte[KRANK_ZURUECK_SCHALTER] = "an";
    expect(await geste()).toHaveLength(0);
    expect((await krankDf())[0].status).toBe("storniert");
  });
  it("les deux EIN, porte refusée (déjà accordée) : un seul avis, la cloche de repli de ba04-8", async () => {
    karte[KRANK_DF_ZURUECKNEHMEN_SCHALTER] = "an"; karte[KRANK_ZURUECK_SCHALTER] = "an";
    const a = await geste({ genehmigt: true });
    expect(a.map((n) => n.typ)).toEqual(["krank_aus_durchfuehrung"]);
    expect((await krankDf())[0].status).toBe("genehmigt");
  });
  it("les deux EIN, krank → durchgeführt (ba04-8 ne couvre pas ce geste) : un avis, celui de H3", async () => {
    karte[KRANK_DF_ZURUECKNEHMEN_SCHALTER] = "an"; karte[KRANK_ZURUECK_SCHALTER] = "an";
    const a = await geste({ nach: "durchgefuehrt" });
    expect(a.map((n) => n.typ)).toEqual(["krank_aus_durchfuehrung_zurueck"]);
  });
  it("les deux EIN, krank-df ABSENTE (porte refusée à la création, Krankmeldung saisie à la main) : un avis, la cloche de repli de ba04-8 (paiea39-r …t9ej)", async () => {
    karte[KRANK_DF_ZURUECKNEHMEN_SCHALTER] = "an"; karte[KRANK_ZURUECK_SCHALTER] = "an";
    const a = await geste({ ohneKrankDf: true });
    expect(a.map((n) => n.typ)).toEqual(["krank_aus_durchfuehrung"]);
    expect(a[0].text).toContain("keine offene Krankmeldung");
  });
  it("ba04-8 EIN seul, krank-df ABSENTE : la même cloche de repli, une fois", async () => {
    karte[KRANK_DF_ZURUECKNEHMEN_SCHALTER] = "an";
    expect((await geste({ ohneKrankDf: true })).map((n) => n.typ)).toEqual(["krank_aus_durchfuehrung"]);
  });
});
