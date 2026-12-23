// A5 (23.12.2026) — les gestes qui ferment une cloche, joués par les vraies portes en démo (clé glocke:erledigt_sieben_1223). Noms inventés.
import { it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { ERLEDIGT_SIEBEN_SCHALTER } from "../erledigtSieben1223.js";
import { notificationsRepository, _resetDemo } from "../repository.js";
import { kraftstoffRepository } from "../../kraftstoff/repository.js";
import { qmFreigabeRepository } from "../../projekte/qmFreigabe.js";
import { rueckRepository, FAELLE_KEY } from "../../bestaetigung/repository.js";
import { KONTROLLE_VORLAGE_ID, KONTROLLE_INTERNE_VERSION } from "../../../lib/kontrolle.js";

const schalter = (an) => schalterLeserSetzen(() => (an ? { [ERLEDIGT_SIEBEN_SCHALTER]: "an" } : {}));
const ids = async (praefix) => (await notificationsRepository.meldungenVomTyp()).map((n) => n.id).filter((x) => x.startsWith(praefix)).sort();
const ruhe = () => new Promise((r) => setTimeout(r, 60));
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); });
afterEach(() => { schalterLeserSetzen(null); setVerlaufAkteur(null); });

async function verlustZurueck() {
  const a = await kraftstoffRepository.einreichen({ maId: "ma-x", name: "Mara Muster", zielAdresse: "Musterstadt", betragVorschlag: 50 });
  await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "Kraftstoff" });
  const tx = (await kraftstoffRepository.uebersicht("ma-x")).anfragen.find((x) => x.id === a.id).transaktion;
  const v = await kraftstoffRepository.belegverlustErfassen({ transaktionId: tx.id, grund: "verloren" }, "Kraftstoff", "kraftstoff");
  await kraftstoffRepository.belegverlustZuruecknehmen({ verlustId: v.id, grund: "falsche Fahrt", bearbeiter: "Kraftstoff", rolle: "kraftstoff" });
  return tx;
}
for (const an of [false, true]) {
  it(`Belegverlust : le Tankbeleg déposé ${an ? "ferme" : "ne ferme pas (clé éteinte)"} « wird wieder erwartet »`, async () => {
    schalter(an); const tx = await verlustZurueck(); expect(await ids("ks-belegverlust:")).toHaveLength(1);
    await kraftstoffRepository.belegEinreichen({ maId: "ma-x", transaktionId: tx.id, dateiId: "f1", belegBetrag: 40 }); await ruhe();
    expect(await ids("ks-belegverlust:")).toHaveLength(an ? 0 : 1);
  });
  it(`QM-Freigabe : l'étape suivante ${an ? "remplace" : "s'ajoute à (clé éteinte)"} celle d'avant`, async () => {
    schalter(an); setVerlaufAkteur({ name: "Alba Testmann", drole: "teamleiter" }); const w = { vorlage: KONTROLLE_VORLAGE_ID, drole: "teamleiter" };
    await qmFreigabeRepository.freigabeErteilen({ ...w, version: KONTROLLE_INTERNE_VERSION }); await ruhe(); expect((await ids("qm-freigabe:")).length).toBeGreaterThan(0);
    await qmFreigabeRepository.freigabeZurueckziehen({ ...w, grund: "Fehler in Punkt 3" }); await ruhe();
    expect((await ids("qm-freigabe:")).length > 0).toBe(!an); expect((await ids("qm-freigabe-zurueck:")).length).toBeGreaterThan(0);
    await qmFreigabeRepository.freigabeErteilen({ ...w, version: KONTROLLE_INTERNE_VERSION }); await ruhe();
    expect((await ids("qm-freigabe-zurueck:")).length > 0).toBe(!an); expect((await ids("qm-freigabe:")).length).toBeGreaterThan(0);
  });
  it(`Abwesenheit : « entschieden » ${an ? "ferme" : "ne ferme pas (clé éteinte)"} la cloche de cette Schicht, pas celle de la personne`, async () => {
    schalter(an); await sSet(FAELLE_KEY, [{ id: "f1", tag: "KW52", name: "Mara Muster", schichtKey: "b0:t3:p0", status: "offen", quelle: "abwesenheit" }]);
    for (const [id, wer] of [["abwesenheit-konflikt:KW52:b0:t3:p0", "dispo:einsatzleiter"], ["abwesenheit-konflikt-ma:KW52:b0:t3:p0", "ma:ma-x"]]) await notificationsRepository.sende({ id, an: wer, typ: "abwesenheit_konflikt", titel: "x", text: "x" });
    await rueckRepository.fallErledigt("f1", "Mara Muster"); await ruhe();
    expect(await ids("abwesenheit-konflikt")).toHaveLength(an ? 1 : 2); expect(await ids("abwesenheit-konflikt-ma:")).toHaveLength(1);
  });
}
