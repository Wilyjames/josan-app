// 18.11.2026 · ticket M6 : sous lohn:ist_durchfuehrung_schreiben_1118, l'Istzeit libérée par la Lohnbuchhaltung ne pose
// QUE la Durchführung. La Bestätigung reste au Disponent : si elle manque, rien n'est tenté et l'écran le dit.
// AUS = aujourd'hui. MONDE INVENTÉ.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../lib/roles.js";
import { emptyBlock, packWeek, weekEinsaetze, schnappschuss } from "../../lib/woche.js";
import { zeitbefundRepository } from "../../modules/zeitbefund/repository.js";
import { bestaetigungRepository } from "../../modules/bestaetigung/repository.js";
import { durchfuehrungRepository } from "../../modules/durchfuehrung/repository.js";
import { wochenStatus, sKey, alleSchichtenVon } from "../../modules/bestaetigung/logic.js";
import { statusVon, dsKey } from "../../modules/durchfuehrung/logic.js";
import { IST_SCHRITTE_SCHALTER, istSchrittBestaetigung } from "../../modules/zeitbefund/istSchritte.js";
import { IST_DURCHFUEHRUNG_SCHALTER, IST_BESTAETIGUNG_FEHLT, IST_BESTAETIGUNG_FEHLT_TEXT, IST_SCHICHT_ABGELEHNT, IST_SCHICHT_ABGELEHNT_TEXT, IST_SCHICHT_PENDELN, IST_SCHICHT_PENDELN_TEXT, istDurchfuehrungHinweis } from "../../modules/zeitbefund/istDurchfuehrung.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";

const TAG = "02.11-08.11.26", MONTAG = "2026-11-02", NAME = "Testperson Beta", ID = "ma-ds-b";
function woche() {
  const b = emptyBlock();
  b.titles[0] = "BANK-DURCHF";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "Kunde (erfunden)", anr: "A-0002" };
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => (d === 0 ? { funktion: "100 SI", gemeldet: NAME, maId: ID, abgerechnet: "", auto: "" } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: new Date(2026, 10, 2).toISOString(), blocks: [b] };
}
const W = woche(), E = weekEinsaetze(W)[0], SID = W.blocks[0].days[0].sid;
const LOHN = { akteur: "Lohn (erfunden)", rolle: "lohn", kanal: "lohn" };
const setzen = (extra = {}) => zeitbefundRepository.istSetzen({ sid: SID, tag: MONTAG, person: { name: NAME }, ort: { weekTag: TAG, bi: 0, d: 0, pi: 0 }, von: "07:00", bis: "15:30", abgleich: "ok", ...LOHN, ...extra });
const bestaetigung = async () => { const d = await bestaetigungRepository.list(TAG); return (wochenStatus(W, d.conf, d.conf2).get(E.id) || {}).st || "offen"; };
const durchfuehrung = async () => statusVon(await durchfuehrungRepository.list(), TAG, NAME, dsKey(E));
const spur = async () => [JSON.stringify(await sGet("state:conf2", {})), JSON.stringify(await durchfuehrungRepository.list())];
const als = (drole, name = LOHN.akteur) => setVerlaufAkteur({ name, drole });
//  Le Disponent confirme en procuration (son droit d'aujourd'hui), avant la saisie du Lohn.
async function dispoBestaetigt(status = "bestaetigt") {
  als("einsatzleiter", "Dispo (erfunden)");   // le Disponent de la maison porte le rôle einsatzleiter (droit dx27aujourd'hui)
  await bestaetigungRepository.antwort({ tag: TAG, name: NAME, monday: W.monday, schichtKey: sKey(E), status, stellvertretend: true, quelle: "manuell", grund: "telefonisch (erfunden)",
    gesteTs: "2026-11-02T06:00:00.000Z", erfasstVon: "Dispo (erfunden)", snap: schnappschuss(E, W.monday), alleSchichten: alleSchichtenVon(W, NAME), maId: ID, baustelle: E.baustelle, ziel: { weekTag: TAG, bi: 0, tag: 0 } });
  als("lohn");
}

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); als("lohn"); setSchreibRechteAktuell(null);
  await sSet("plan:week:" + TAG, packWeek(W)); await sSet("plan:index", [TAG]);
});
afterEach(() => { lohnEntscheidSetzen(IST_SCHRITTE_SCHALTER, null); lohnEntscheidSetzen(IST_DURCHFUEHRUNG_SCHALTER, null); setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("lohn:ist_durchfuehrung_schreiben_1118 — l'Istzeit du Lohn ne pose que la Durchführung", () => {
  it("AUS (défaut) : comme aujourd'hui — Istzeit écrite, aucune étape, aucun hinweis", async () => {
    const r = await setzen();
    expect(r.schritte).toBeUndefined();
    expect([await bestaetigung(), await durchfuehrung()]).toEqual(["offen", "offen"]);
    expect(istDurchfuehrungHinweis(r)).toBeNull();
  });
  it("AN, Bestätigung manquante : rien n'est tenté, le rapport le dit, l'écran reçoit le texte", async () => {
    lohnEntscheidSetzen(IST_DURCHFUEHRUNG_SCHALTER, true);
    const vor = await spur();
    const r = await setzen();
    expect(r.ist).toBeTruthy();
    expect(r.schritte).toEqual({ bestaetigung: IST_BESTAETIGUNG_FEHLT, durchfuehrung: IST_BESTAETIGUNG_FEHLT });
    expect(await spur()).toEqual(vor);
    expect(istDurchfuehrungHinweis(r)).toBe(IST_BESTAETIGUNG_FEHLT_TEXT);
  });
  it("AN, Schicht confirmée par le Disponent : seule la Durchführung est posée", async () => {
    await dispoBestaetigt();
    expect(await bestaetigung()).toBe("bestaetigt");
    lohnEntscheidSetzen(IST_DURCHFUEHRUNG_SCHALTER, true);
    const conf2 = JSON.stringify(await sGet("state:conf2", {}));
    const r = await setzen();
    expect(r.schritte).toEqual({ bestaetigung: "schon", durchfuehrung: "gesetzt" });
    expect(await durchfuehrung()).toBe("durchgefuehrt");
    expect(JSON.stringify(await sGet("state:conf2", {}))).toBe(conf2);
    expect(istDurchfuehrungHinweis(r)).toBeNull();
  });
  for (const [status, code, text] of [["abgelehnt", IST_SCHICHT_ABGELEHNT, IST_SCHICHT_ABGELEHNT_TEXT], ["pendeln", IST_SCHICHT_PENDELN, IST_SCHICHT_PENDELN_TEXT]]) {
    it(`AN, STRICT (décision M6) : Schicht « ${status} » → aucune Durchführung, rien d'écrit, le texte le dit`, async () => {
      await dispoBestaetigt(status);
      expect(await bestaetigung()).toBe(status);
      lohnEntscheidSetzen(IST_DURCHFUEHRUNG_SCHALTER, true);
      const vor = await spur();
      const r = await setzen();
      expect(r.schritte).toEqual({ bestaetigung: code, durchfuehrung: code });
      expect(await spur()).toEqual(vor);
      expect(await durchfuehrung()).toBe("offen");
      expect(istDurchfuehrungHinweis(r)).toBe(text);
      expect(text).toMatch(/keine Durchführung gesetzt/);
    });
  }
  it("AN avec l'ancienne clé aussi AN : la procuration du rôle lohn reste FERMÉE, rien n'est confirmé", async () => {
    lohnEntscheidSetzen(IST_SCHRITTE_SCHALTER, true); lohnEntscheidSetzen(IST_DURCHFUEHRUNG_SCHALTER, true);
    expect(istSchrittBestaetigung({ status: "bestaetigt", stellvertretend: true, durchIstzeit: true }, "lohn")).toBe(false);
    const r = await setzen();
    expect(r.schritte.bestaetigung).toBe(IST_BESTAETIGUNG_FEHLT);
    expect([await bestaetigung(), await durchfuehrung()]).toEqual(["offen", "offen"]);
  });
  it("AN : un statut de Durchführung posé par un humain n'est jamais écrasé ; la même Istzeit reposée n'écrit rien deux fois", async () => {
    await dispoBestaetigt();
    lohnEntscheidSetzen(IST_DURCHFUEHRUNG_SCHALTER, true);
    await setzen();
    const vor = await spur();
    expect((await setzen({ bis: "15:45" })).schritte).toEqual({ bestaetigung: "schon", durchfuehrung: "schon" });
    expect(await spur()).toEqual(vor);
  });
  it("AN : un autre rôle de session que lohn → aucune étape (garde de rôle inchangée)", async () => {
    await dispoBestaetigt();
    lohnEntscheidSetzen(IST_DURCHFUEHRUNG_SCHALTER, true);
    als("einsatzleiter", "Einsatzleitung (erfunden)");
    const r = await setzen();
    expect(r.schritte).toEqual({ bestaetigung: "fehler: kein_lohn", durchfuehrung: "fehler: kein_lohn" });
    expect(await durchfuehrung()).toBe("offen");
  });
  it("l'écran (Zeiterfassung, « freigeben ») montre le texte en avertissement", () => {
    const src = fs.readFileSync("src/modules/zeitbefund/components/Zeiterfassung.jsx", "utf8");
    expect(src).toMatch(/const erg = await zeitbefundRepository\.istSetzen\(\{ sid: z\.sid[^\n]*\n\s*ort: z\.ort, von: z\.ist\.von/);
    expect(src).toMatch(/const fehlt = istDurchfuehrungHinweis\(erg\); sage\(fehlt \? tt\(fehlt\) : tt\("Ist-Zeit freigegeben — der Leistungsnachweis nimmt jetzt die Ist-Zeit\."\), fehlt \? "warn" : undefined\)/);
  });
});
