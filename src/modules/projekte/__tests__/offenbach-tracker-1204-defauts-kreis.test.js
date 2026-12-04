// ============================================================
//  M10-C4 (grand chantier 04.12.2026, équipe C « Offenbach », lot tracker-lose) — DÉFAUT D5 par les vraies portes du dépôt
//  (projekteRepository sur MEM, harnais de offenbach-tracker-1204-kreis.test.js). Banc ROUGE VOULU sur la prod ecb654f141 :
//  la correction appartient à C5 (moteur Nachtrag de M11 : à coordonner, voir /home/user/rapports/C/DEFAUTS.md).
//  Sources : bus travail/M3/NACHTRAG-MODELL-1203.md §2.2 (betrag_genehmigt = prix × Menge genehmigt), §3.1, §7 D11 ;
//  docs/NACHTRAG-TRACKER-SPEC.md §2.5 (M = F × K). DONNÉES INVENTÉES. Aucun code applicatif touché.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _resetDemo } from "../../notifications/repository.js";
import { PROJEKTE_KEY, NACHTRAG_KEY } from "../logic.js";
import { bueroProjekt, LV_NETTO_CT, HEUTE } from "./fixtures/offenbach-tracker-1204.js";

const SCHALTER = {};
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => SCHALTER[k] === "an" }));
vi.mock("../../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => SCHALTER[k] === "an" }));
const { projekteRepository: repo } = await import("../repository.js");
const { modellStand, ntAntragZuNachtrag, preiseFixFuer, modellSchritte, MODELL_STATUS, NACHTRAG_MODELL_SCHALTER } = await import("../nachtragModell.js");
const { ntAntrag, ntAntragEingang } = await import("../ntAntrag.js");
const { nachtragErloesCt } = await import("../nachtrag.js");

const GF = "Leitung (erfunden)";
const ID = "erfunden-e990000010";
const projekt = async () => (await sGet(PROJEKTE_KEY, [])).find((p) => p.id === ID);
const nachtraege = () => sGet(NACHTRAG_KEY, []);
const stand = async () => modellStand(await projekt(), { reg: [], zuordnung: {}, nachtraege: await nachtraege() }, { heute: HEUTE });
const nur = (mengen) => ({ ...Object.fromEntries(bueroProjekt().lose[0].positionen.map((q) => [q.nr, "0"])), ...mengen });
/** Le NT-Antrag du modèle (NachtragModellPanel#uebernehmen) : erfassen, puis Prüfung → eingereicht avec les prix figés. */
async function antragUebernehmen(eingaben) {
  const p = await projekt(); const s = await stand(); const los = p.lose[0];
  const a = ntAntrag({ projekt: p, los, ...ntAntragEingang(los, s.lose[0], s.param), eingaben, heute: HEUTE });
  const { ntNr, ...eintrag } = ntAntragZuNachtrag({ projektId: p.id, los, rang: 0, antrag: a, nachtraege: await nachtraege() });
  let n = await repo.nachtragErfassen({ ...eintrag, clientRequestId: "antrag-" + ntNr }, GF);
  for (const schritt of modellSchritte(n.status).find((g) => g.nach === MODELL_STATUS.BEANTRAGT).schritte)
    n = await repo.nachtragStatus(n.id, schritt, GF, "", { istGf: true, ...(schritt === "eingereicht" ? { preiseFix: preiseFixFuer(n, los) } : {}) });
  return n;
}

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k]; for (const k of Object.keys(SCHALTER)) delete SCHALTER[k];
  setDemo(true); _resetDemo();
  setVerlaufAkteur({ drole: "chefin", name: GF });
  SCHALTER[NACHTRAG_MODELL_SCHALTER] = "an"; SCHALTER["projekte:nachtrag_tracker"] = "an";
  await sSet(PROJEKTE_KEY, [bueroProjekt("010", { nachtragModell: true })]);
});
afterEach(() => { setVerlaufAkteur(null); });

describe("D5 — accord partiel : le Nachtrag garde le montant DEMANDÉ", () => {
  it("DÉFAUT D5 — 80 St × 2,00 € demandés, 20 accordés : betrag reste 160,00 € (attendu 40,00 €) — Erlös, cloche « abrechenbar », PDF client faux", async () => {
    const n0 = await antragUebernehmen(nur({ "03.01.0030": "80" }));
    expect(n0.betrag).toBe(160);
    const n = await repo.nachtragStatus(n0.id, "genehmigt", GF, "", { istGf: true, mengenGenehmigt: { "03.01.0030": "20" } });
    expect(n.positionen[0].mengeGenehmigt).toBe(20);
    expect([n.betrag, nachtragErloesCt(n)]).toEqual([40, 4000]);
  });
  it("constat : le modèle, lui, compte juste — budget du Los + 40,00 €, Menge NT 20", async () => {
    const n0 = await antragUebernehmen(nur({ "03.01.0030": "80" }));
    await repo.nachtragStatus(n0.id, "genehmigt", GF, "", { istGf: true, mengenGenehmigt: { "03.01.0030": "20" } });
    const L = (await stand()).lose[0];
    expect(L.kpi).toMatchObject({ genehmigt: 1, genehmigtCt: 4000, budgetCt: LV_NETTO_CT + 4000 });
    expect(L.positionen.find((z) => z.nr === "03.01.0030").mengeNT).toBe(20);
  });
});
