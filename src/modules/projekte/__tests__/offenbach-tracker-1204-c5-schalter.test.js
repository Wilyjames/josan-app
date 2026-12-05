// ============================================================
//  M10-C5 (04.12.2026) — C4-D5 (couvert par B3 en prod depuis le 05.12, sans clé) et C4-D6b sous projekte:ln_menge_ab_null_1204
//  (trackerSchalter1204.js). Même harnais que offenbach-tracker-1204-defauts-kreis.test.js (C4) : vraies portes du dépôt
//  sur MEM. AUS = hier (« -180 » accepté) ; AN = la correction. D5 : règle B3 de la prod, AUS comme AN. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _resetDemo } from "../../notifications/repository.js";
import { PROJEKTE_KEY, NACHTRAG_KEY } from "../logic.js";
import { bueroProjekt, HEUTE } from "./fixtures/offenbach-tracker-1204.js";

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

const { lnMengenAusEingabe } = await import("../eingabe.js");

describe("C4-D5 — accord partiel : couvert par B3 en prod (M10-B3 02dd68c1cd, sans clé ; décision de M3 05.12 19:34Z)", () => {
  // La clé projekte:nachtrag_teilbetrag_1204 ne pilote plus rien : la règle de la prod (B3) s'applique AUS comme AN.
  const partiel = async () => {
    const n0 = await antragUebernehmen(nur({ "03.01.0030": "80" }));
    return repo.nachtragStatus(n0.id, "genehmigt", GF, "", { istGf: true, mengenGenehmigt: { "03.01.0030": "20" } });
  };
  it("AUS (clé absente) : règle de la prod — betrag = Σ preis × Menge genehmigt (40,00 €), le demandé dans betragBeantragt ; Erlös 4000 ct", async () => {
    const n = await partiel();
    expect([n.betrag, n.betragBeantragt, nachtragErloesCt(n)]).toEqual([40, 160, 4000]);
  });
  it("AUS (« aus ») : idem", async () => {
    SCHALTER["projekte:nachtrag_teilbetrag_1204"] = "aus";
    const n = await partiel();
    expect([n.betrag, n.betragBeantragt]).toEqual([40, 160]);
  });
  it("« an » : aucun effet de plus (pas de double calcul) — 40,00 € / 160,00 €", async () => {
    SCHALTER["projekte:nachtrag_teilbetrag_1204"] = "an";
    const n = await partiel();
    expect([n.betrag, n.betragBeantragt, nachtragErloesCt(n)]).toEqual([40, 160, 4000]);
  });
  it("accord ENTIER : rien ne change", async () => {
    const n0 = await antragUebernehmen(nur({ "03.01.0030": "80" }));
    const n = await repo.nachtragStatus(n0.id, "genehmigt", GF, "", { istGf: true, mengenGenehmigt: { "03.01.0030": "80" } });
    expect(n.betrag).toBe(160);
    expect("betragBeantragt" in n).toBe(false);
  });
});

describe("C4-D6b — quantité LN négative (projekte:ln_menge_ab_null_1204)", () => {
  it("AUS : « -180 » passe comme hier", () => {
    expect(lnMengenAusEingabe({ "01.01.0010": "-180" })).toEqual({ mengen: { "01.01.0010": -180 }, ungueltig: [] });
  });
  it("AN : « -180 » est refusé et nommé ; 0 et « 12,5 » passent comme avant", () => {
    SCHALTER["projekte:ln_menge_ab_null_1204"] = "an";
    expect(lnMengenAusEingabe({ "01.01.0010": "-180", "01.01.0020": "0", "01.01.0030": "12,5" }))
      .toEqual({ mengen: { "01.01.0030": 12.5 }, ungueltig: ["01.01.0010"] });
  });
});

const { modellLn } = await import("../nachtragModell.js");
const { lnStatusProjekt } = await import("../tracker.js");
const { LV_NETTO_CT } = await import("./fixtures/offenbach-tracker-1204.js");

describe("pt 33 — une facture pour plusieurs LN (projekte:rechnung_mehrere_ln_1204)", () => {
  const zeile = (ln, mehr = {}) => ({ ln, datum: "2027-02-01", rechnungNr: "RE-E-100", rechnungBrutto: 1190, bezahltAm: "2027-02-20", mengen: { "01.01.0010": 1 }, ...mehr });
  const p = () => { const x = bueroProjekt("010"); x.lose[0].abrufe = [zeile("X-2027-0001"), zeile("X-2027-0002"), zeile("X-2027-0001", { rechnungNr: "RE-E-101" })]; return x; };
  const modell = () => modellLn(p().lose[0], {}, HEUTE).map((z) => z.status);
  const t51 = () => lnStatusProjekt(p(), {}, { heute: HEUTE }).get(p().lose[0].id).map((z) => z.status);
  it("AUS : la 2e ligne de la même facture est « ⚠ Doppelt » (modèle) ; T51 marque les deux (comme hier)", () => {
    expect(modell()).toEqual(["Bezahlt", "⚠ Doppelt", "⚠ Doppelt"]);
    expect(t51()).toEqual(["⚠ Doppelt", "⚠ Doppelt", "⚠ Doppelt"]);
  });
  it("AN : même facture, autre LN = « Bezahlt » ; le même LN-Nr. deux fois reste un doublon", () => {
    SCHALTER["projekte:rechnung_mehrere_ln_1204"] = "an";
    expect(modell()).toEqual(["Bezahlt", "Bezahlt", "⚠ Doppelt"]);
    expect(t51()).toEqual(["⚠ Doppelt", "Bezahlt", "⚠ Doppelt"]);
  });
});

describe("pt 34 — budget commandé = référence du Los (projekte:budget_bestellt_referenz_1204)", () => {
  const halb = { ln: "X-2027-0010", datum: "2027-02-01", rechnungNr: "RE-E-010", rechnungBrutto: 18445, bezahltAm: "2027-02-20", mengen: { "01.01.0010": 500 } };
  const kpi = async (budget) => {
    const x = bueroProjekt("010", { nachtragModell: true }); x.lose[0].abrufe = [halb]; if (budget != null) x.lose[0].budgetNetto = budget;
    return (await modellStand(x, { reg: [], zuordnung: {}, nachtraege: [] }, { heute: HEUTE })).lose[0].kpi;
  };
  it("AUS : le budget du Los = LV netto (le budget commandé n'est qu'une information)", async () => {
    const k = await kpi(16000);
    expect(k.budgetCt).toBe(LV_NETTO_CT);
    expect(k.budgetDbAbweichungCt).toBe(1600000 - LV_NETTO_CT);
  });
  it("AN, budget saisi : 16.000,00 € = la référence (reste et alarmes) ; l'écart d'information reste calculé contre le LV", async () => {
    SCHALTER["projekte:budget_bestellt_referenz_1204"] = "an";
    const k = await kpi(16000);
    expect(k.budgetCt).toBe(1600000);
    expect(k.restCt).toBe(1600000 - k.bezahltCt);
    expect(k.budgetDbAbweichungCt).toBe(1600000 - LV_NETTO_CT);
  });
  it("AN, budget NON saisi : LV netto comme hier", async () => {
    SCHALTER["projekte:budget_bestellt_referenz_1204"] = "an";
    expect((await kpi(null)).budgetCt).toBe(LV_NETTO_CT);
  });
});

const { lnFeldPatch, lnZeileEntfernenPatch } = await import("../trackerDaten.js");
describe("C4-D6a — corriger / retirer une ligne LN (projekte:ln_zeile_korrigieren_1204), couche données", () => {
  const p = () => { const x = bueroProjekt("010"); x.lose[0].abrufe = [{ ln: "X-2027-0001", datum: "2027-02-01", mengen: { "01.01.0010": 180 } }, { ln: "X-2027-0002" }]; return x; };
  const losId = () => p().lose[0].id;
  it("AUS : comme hier — « Unbekanntes LN-Feld: mengen », retirer refusé", () => {
    expect(() => lnFeldPatch(losId(), 0, "mengen", { "01.01.0010": 190 })).toThrow("Unbekanntes LN-Feld: mengen");
    expect(() => lnZeileEntfernenPatch(losId(), 0)).toThrow();
  });
  it("AN : Mengen, LN-Nr., Datum, Rechnungs-Nr. se corrigent ; négatif refusé ; la ligne se retire", () => {
    SCHALTER["projekte:ln_zeile_korrigieren_1204"] = "an";
    const x = p();
    const a = lnFeldPatch(x.lose[0].id, 0, "mengen", { "01.01.0010": "190", "01.01.0020": 0 })(x).lose[0].abrufe[0];
    expect(a.mengen).toEqual({ "01.01.0010": 190 });
    expect(lnFeldPatch(x.lose[0].id, 0, "ln", " X-2027-0009 ")(x).lose[0].abrufe[0].ln).toBe("X-2027-0009");
    expect(lnFeldPatch(x.lose[0].id, 0, "datum", "2027-02-03")(x).lose[0].abrufe[0].datum).toBe("2027-02-03");
    expect(() => lnFeldPatch(x.lose[0].id, 0, "mengen", { "01.01.0010": -1 })).toThrow();
    expect(lnZeileEntfernenPatch(x.lose[0].id, 0)(x).lose[0].abrufe.map((z) => z.ln)).toEqual(["X-2027-0002"]);
  });
});
