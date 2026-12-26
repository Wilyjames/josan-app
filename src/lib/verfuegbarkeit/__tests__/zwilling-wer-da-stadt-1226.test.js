// « Wer ist da? » dans le moteur de la ville, la nuit et le juge du dossier (JUMEAU-2, 26.12.2026 ; clé plan:verfuegbarkeit_woche_1226). DONNÉES INVENTÉES.
// Un plan ne paraît jamais couvert avec quelqu'un qui n'est pas là ; « nein » n'est dans aucun Weg ; tout revient avec « Rückgängig ».
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../../modules/v2/anschluss/werkzeugTor.js";
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from "../../../modules/fuhrpark/logic.js";
import { sitzplaetze } from "../../../modules/fahrgemeinschaft/logic.js";
import { rechnen } from "../../../modules/planspiel1215/host/plan1222/simkern/index.js";
import { voll, KARTE, MO, DI, MI, materialWerkzeuge } from "../../../modules/planspiel1215/host/plan1222/simkern/__tests__/_woche.js";
import { probeRechnen } from "../../../modules/zwillingNacht/probe.js";
import { emptyBlock } from "../../woche.js";
import { dossierMachbarkeit } from "../../zwilling/dossierMachbarkeit1225.js";
import { welt } from "../../zwilling/__tests__/_musterstadt-welt.js";
import { WER_DA_SCHALTER, _werDaLeeren, standWirksam, werDaSetzen, werDaZeilen } from "../wirksam1226.js";

const AN = { ...KARTE, [WER_DA_SCHALTER]: "an" }, zeile = (ma_id, stand, woche = MO) => ({ ma_id, woche, stand, tage: null });
beforeAll(() => { _readFromFuerBank(AN); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze, ...materialWerkzeuge }); });
afterAll(() => { _readFromFuerBank({}); _werkzeugeLeeren(); }); beforeEach(() => { _werDaLeeren(); _readFromFuerBank(AN); });
const st = voll(), flach = (x) => JSON.parse(JSON.stringify(x)), R = (ereignisse = []) => flach(rechnen({ stand: standWirksam(st), heute: MO }, ereignisse)), AUSFALL = [{ art: "ausfall", personId: "p1", von: MO, bis: DI }];
const wege = (r) => JSON.stringify(r.optionen);

describe("le moteur de la ville", () => {
  it("au plan mais pas là : la Schicht est ouverte, et « Rückgängig » la referme ; rien de dit ou clé éteinte : le même résultat qu'hier", () => {
    const hier = R(); werDaSetzen({ zeilen: [], geprueft: [] }); expect(R()).toEqual(hier); expect(hier.lage.vorher.stunden).toMatchObject({ gedeckt: "60 Std.", offen: "0 Std." });
    werDaZeilen([zeile("p3", "nicht")]); expect(R().lage.vorher).toMatchObject({ schichtenOffen: 1, stunden: { gedeckt: "45 Std.", offen: "15 Std." } });
    _readFromFuerBank(KARTE); expect(R()).toEqual(hier); _readFromFuerBank(AN);
    werDaZeilen([{ ma_id: "p3", woche: MO, stand: null }]); expect(R()).toEqual(hier);
  });
  it("Ersatzsuche : quelqu'un qui n'est pas là n'est dans aucun Weg, et revient", () => {
    werDaSetzen({ zeilen: [], geprueft: [] }); const hier = R(AUSFALL); expect(wege(hier)).toContain('"p5"');
    werDaZeilen([zeile("p5", "nicht")]); const ohne = R(AUSFALL); expect(ohne.optionen.length).toBeGreaterThan(0); expect(wege(ohne)).not.toContain('"p5"');
    werDaZeilen([zeile("p5", "weg", "2026-12-07"), { ma_id: "p5", woche: MO, stand: null }]); expect(wege(R(AUSFALL))).not.toContain('"p5"');
    werDaZeilen([{ ma_id: "p5", woche: "2026-12-07", stand: null }]); expect(R(AUSFALL)).toEqual(hier);
  });
  it("la nuit : ses plans prêts non plus", () => {
    werDaSetzen({ zeilen: [], geprueft: [] }); const nacht = () => JSON.stringify(probeRechnen({ stand: standWirksam(st), heute: DI }, { tag: MI }).plaene), hier = nacht(); expect(hier).toContain('"p5"');
    werDaZeilen([zeile("p5", "nicht")]); expect(nacht()).not.toContain('"p5"'); werDaZeilen([{ ma_id: "p5", woche: MO, stand: null }]); expect(nacht()).toBe(hier);
  });
});

describe("le juge du dossier", () => {
  const W = "12.10-18.10.26", ID = { id: `${W}|2|0`, weekTag: W, block: 2, tag: 0 };
  const frag = () => { const w = welt(); w.dokumente.maFunktionen = { "ma-anna": ["150"], "ma-bernd": ["150"] }; const b = emptyBlock(); b.titles = Array(7).fill("Musterstadt"); b.days[0] = { ...b.days[0], uhrzeit: "22:00-06:00", kunde: "Muster AG" };
    b.pers = [{ perDay: Array.from({ length: 7 }, (_, i) => (i ? {} : { funktion: "150 SA", gemeldet: "Anna Muster", maId: "ma-anna" })) }]; w.weeks[0].blocks.push(b); return dossierMachbarkeit({ ...w, schichten: [ID] }).je[ID.id]; };
  it("Anna est au plan mais pas là : une place ouverte, Bernd peut ; Bernd absent aussi : plus « Bereit »", () => {
    _readFromFuerBank({ ...AN, "fix:homonyme_1222": "an", "hotfix:abdeckung_1214": "an", "hotfix:machbarkeit_paar_1215": "an", "hotfix:ruhe_wochengrenze_1215": "an" });
    werDaSetzen({ zeilen: [], geprueft: [] }); expect(frag()).toMatchObject({ antwort: "bereit", offen: 0, satz: "Alle Plätze sind besetzt." });
    werDaZeilen([zeile("ma-anna", "nicht", "2026-10-12")]); expect(frag()).toMatchObject({ offen: 1, satz: "Bernd Muster ist frei." });
    werDaZeilen([zeile("ma-bernd", "nicht", "2026-10-12")]); expect(frag().antwort).not.toBe("bereit");
    werDaZeilen([{ ma_id: "ma-anna", woche: "2026-10-12", stand: null }]); expect(frag()).toMatchObject({ antwort: "bereit", offen: 0 });
  });
});
