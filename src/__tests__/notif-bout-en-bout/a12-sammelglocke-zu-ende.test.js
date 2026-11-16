// ============================================================
//  notif-bout-en-bout · A12 (audit C.aud-notif, PAIE, Wortlaut 167) — la
//  cloche groupée du « Plan senden » vit tant qu'UNE de ses Schichten est
//  encore offen ; elle tombe à la dernière réponse, quel que soit l'ordre ;
//  « Ganze Woche bestätigen » la solde d'un coup. Une cloche d'UNE Schicht
//  se solde comme avant. (Banc de l'audit, tel quel : a12-sammelglocke-erste-schicht.)
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { notificationsRepository, _resetDemo, schichtenGlockenErledigen } from "../../modules/notifications/repository.js";
import { wKey } from "../../modules/bestaetigung/logic.js";
import { zuweisungAvise } from "../../modules/einsatzsteuerung/planStille.js";
import { bestaetigungRepository } from "../../modules/bestaetigung/repository.js";
import { setBestaetigungsTor } from "../../lib/woche.js";

const TAG = "09.11-15.11.26";
const eins = (n) => Array.from({ length: n }, (_, t) => ({ id: `${TAG}_0_${t}_0`, name: "P-AUD Anna", maId: "p-aud-anna",
  block: 0, tag: t, pi: 0, baustelle: "P-AUD-B1", weekTag: TAG }));
const offen = async () => (await notificationsRepository.meldungenVomTyp(["schicht_zuweisung"]))
  .filter((n) => n.an === "ma:p-aud-anna" && !n.zurueckgezogen_am);
const antwort = (t) => bestaetigungRepository.antwort({ tag: TAG, name: "P-AUD Anna", maId: "p-aud-anna",
  schichtKey: `b0:t${t}:p0`, status: "bestaetigt", baustelle: "P-AUD-B1", quelle: "app",
  ziel: { weekTag: TAG, bi: 0, tag: t } });

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); setBestaetigungsTor(null);
  setVerlaufAkteur({ name: "P-AUD Einsatzleiter", rolle: "Einsatzleitung", drole: "einsatzleiter" }); });
afterEach(() => { setDemo(false); for (const k of Object.keys(MEM)) delete MEM[k]; });
const senden = async (n) => {
  await notificationsRepository.sendeAlle(zuweisungAvise(eins(n), { wi: 0 }));
  setVerlaufAkteur({ name: "P-AUD Anna", rolle: "mitarbeiter", drole: "mitarbeiter", maId: "p-aud-anna" });
};

describe("A12 · la cloche groupée tombe à la DERNIÈRE réponse", () => {
  it("l'avis groupé dit combien de Schichten il porte, et les liste", async () => {
    const [a] = zuweisungAvise(eins(3), { wi: 0 });
    expect(a.ziel.schichten).toEqual([{ block: 0, tag: 0, pi: 0 }, { block: 0, tag: 1, pi: 0 }, { block: 0, tag: 2, pi: 0 }]);
    expect(a.text).toMatch(/3 Schichten/);
    const [b] = zuweisungAvise(eins(1), { wi: 0 });
    expect(b.text).toBe("P-AUD-B1 — bitte bestätigen.");
  });
  it("réponses dans le désordre (2, 0, 1) : la cloche reste jusqu'à la troisième", async () => {
    await senden(3);
    await antwort(2); expect((await offen()).length).toBe(1);
    await antwort(0); expect((await offen()).length).toBe(1);
    await antwort(1); expect((await offen()).length).toBe(0);
  });
  it("« Ganze Woche bestätigen » solde la cloche groupée d'un coup", async () => {
    await senden(3);
    await bestaetigungRepository.wocheBestaetigen({ tag: TAG, name: "P-AUD Anna", maId: "p-aud-anna",
      faellige: [0, 1, 2].map((t) => ({ maId: "p-aud-anna", schichtKey: `b0:t${t}:p0`, ziel: { weekTag: TAG, bi: 0, tag: t }, baustelle: "P-AUD-B1" })) }).catch(() => {});
    const conf2 = MEM["state:conf2"] || {};
    const beantwortet = Object.values(conf2).some((w) => w && w.schichten && Object.keys(w.schichten).length >= 3);
    if (beantwortet) expect((await offen()).length).toBe(0);
    else expect.soft(beantwortet, "wocheBestaetigen n'a rien écrit dans ce banc (signature)").toBe(true);
  });
  it("une cloche d'UNE Schicht se solde à sa réponse, comme avant", async () => {
    await senden(1);
    expect((await offen()).length).toBe(1);
    await antwort(0);
    expect((await offen()).length).toBe(0);
  });
  it("une Schicht remise « offen » (réponse reprise) garde la cloche", async () => {
    await senden(3);
    await antwort(0); await antwort(2);
    const k = wKey(TAG, "P-AUD Anna");
    MEM["state:conf2"] = { ...(MEM["state:conf2"] || {}), [k]: { ...(MEM["state:conf2"] || {})[k],
      schichten: { ...(((MEM["state:conf2"] || {})[k] || {}).schichten || {}), "b0:t1:p0": { st: "offen", ts: "x" } } } };
    await schichtenGlockenErledigen([{ maId: "p-aud-anna", ziel: { weekTag: TAG, block: 0, tag: 0 } }]);
    expect((await offen()).length).toBe(1);
  });
  it("les réponses de CE geste comptent même si conf2 ne les porte pas encore", async () => {
    await senden(2);
    delete MEM["state:conf2"];
    await schichtenGlockenErledigen([0, 1].map((t) => ({ maId: "p-aud-anna", ziel: { weekTag: TAG, block: 0, tag: t } })));
    expect((await offen()).length).toBe(0);
  });
});
