// 17.11.2026 · décision du propriétaire : l'Istzeit posée par la Lohnbuchhaltung fait d'elle-même les étapes qui manquent
// (Bestätigung de la Schicht, Durchführung acceptée), par les portes existantes, sans écraser un statut posé par un humain.
// Clé lohn:ist_schritte_schreiben_1117 — AUS = rien, comme aujourd'hui. MONDE INVENTÉ.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../lib/roles.js";
import { emptyBlock, packWeek, weekEinsaetze } from "../../lib/woche.js";
import { zeitbefundRepository } from "../../modules/zeitbefund/repository.js";
import { bestaetigungRepository } from "../../modules/bestaetigung/repository.js";
import { durchfuehrungRepository } from "../../modules/durchfuehrung/repository.js";
import { wochenStatus } from "../../modules/bestaetigung/logic.js";
import { statusVon, dsKey } from "../../modules/durchfuehrung/logic.js";
import { IST_SCHRITTE_SCHALTER, IST_SCHRITTE_GRUND, istSchrittBestaetigung } from "../../modules/zeitbefund/istSchritte.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";

const TAG = "02.11-08.11.26", MONTAG = "2026-11-02", NAME = "Testperson Alpha", ID = "ma-schritt-a";
function woche() {
  const b = emptyBlock();
  b.titles[0] = "BANK-SCHRITTE";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "Kunde (erfunden)", anr: "A-0001" };
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => (d === 0 ? { funktion: "100 SI", gemeldet: NAME, maId: ID, abgerechnet: "", auto: "" } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: new Date(2026, 10, 2).toISOString(), blocks: [b] };
}
const W = woche(), E = weekEinsaetze(W)[0], SID = W.blocks[0].days[0].sid;
const LOHN = { akteur: "Lohn (erfunden)", rolle: "lohn", kanal: "lohn" };
const setzen = (extra = {}) => zeitbefundRepository.istSetzen({ sid: SID, tag: MONTAG, person: { name: NAME }, ort: { weekTag: TAG, bi: 0, d: 0, pi: 0 }, von: "07:00", bis: "15:30", abgleich: "ok", ...LOHN, ...extra });
const bestaetigung = async () => { const d = await bestaetigungRepository.list(TAG); return (wochenStatus(W, d.conf, d.conf2).get(E.id) || {}).st || "offen"; };
const durchfuehrung = async () => statusVon(await durchfuehrungRepository.list(), TAG, NAME, dsKey(E));
const als = (drole, name = LOHN.akteur) => setVerlaufAkteur({ name, drole });

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); als("lohn"); setSchreibRechteAktuell(null);
  await sSet("plan:week:" + TAG, packWeek(W)); await sSet("plan:index", [TAG]);
});
afterEach(() => { lohnEntscheidSetzen(IST_SCHRITTE_SCHALTER, null); setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("Istzeit de la Lohnbuchhaltung → les étapes manquantes sont posées", () => {
  it("témoin : avant, la Schicht est « offen » aux deux étapes", async () => {
    expect([await bestaetigung(), await durchfuehrung()]).toEqual(["offen", "offen"]);
  });
  it("AN : l'Istzeit libérée par le Lohn confirme la Schicht et accepte la Durchführung, avec le motif", async () => {
    lohnEntscheidSetzen(IST_SCHRITTE_SCHALTER, true);
    const r = await setzen();
    expect(r.schritte).toEqual({ bestaetigung: "gesetzt", durchfuehrung: "gesetzt" });
    expect([await bestaetigung(), await durchfuehrung()]).toEqual(["bestaetigt", "durchgefuehrt"]);
    const conf2 = JSON.stringify(await sGet("state:conf2", {})), durch = JSON.stringify(await durchfuehrungRepository.list());
    expect(conf2).toContain('"stellvertretend":true');
    expect(conf2).toContain(LOHN.akteur);
    expect(durch).toContain(IST_SCHRITTE_GRUND);
  });
  it("AN : la même Istzeit reposée n'écrit rien une seconde fois", async () => {
    lohnEntscheidSetzen(IST_SCHRITTE_SCHALTER, true);
    await setzen();
    const vor = [JSON.stringify(await sGet("state:conf2", {})), JSON.stringify(await durchfuehrungRepository.list())];
    const r = await setzen({ bis: "15:45" });
    expect(r.schritte).toEqual({ bestaetigung: "schon", durchfuehrung: "schon" });
    expect([JSON.stringify(await sGet("state:conf2", {})), JSON.stringify(await durchfuehrungRepository.list())]).toEqual(vor);
  });
  it("AN : un statut déjà posé par un humain n'est jamais écrasé (Durchführung « nicht durchgeführt »)", async () => {
    als("einsatzleiter", "Einsatzleitung (erfunden)");
    await durchfuehrungRepository.setzen({ tag: TAG, name: NAME, maId: ID, schichtKey: dsKey(E), status: "nicht_durchgefuehrt", grundId: "krank", notiz: "erfunden", akteur: "Einsatzleitung (erfunden)", rolle: "einsatzleiter", schichtDatum: MONTAG });
    als("lohn");
    lohnEntscheidSetzen(IST_SCHRITTE_SCHALTER, true);
    const r = await setzen();
    expect(r.schritte.durchfuehrung).toBe("schon");
    expect(await durchfuehrung()).toBe("nicht_durchgefuehrt");
  });
  it("AN : une Istzeit non libérée, ou posée par un autre canal, ne déclenche rien", async () => {
    lohnEntscheidSetzen(IST_SCHRITTE_SCHALTER, true);
    expect((await setzen({ abgleich: "offen" })).schritte).toBeUndefined();
    als("einsatzleiter", "Einsatzleitung (erfunden)");
    expect((await setzen({ bis: "15:40", kanal: "einsatzleiter", rolle: "einsatzleiter", akteur: "Einsatzleitung (erfunden)" })).schritte).toBeUndefined();
    expect([await bestaetigung(), await durchfuehrung()]).toEqual(["offen", "offen"]);
  });
  it("AN : le droit élargi ne vaut que pour CE geste (rôle lohn, procuration « bestaetigt », marque durchIstzeit)", () => {
    lohnEntscheidSetzen(IST_SCHRITTE_SCHALTER, true);
    const a = { status: "bestaetigt", stellvertretend: true, durchIstzeit: true };
    expect(istSchrittBestaetigung(a, "lohn")).toBe(true);
    expect(istSchrittBestaetigung(a, "mitarbeiter")).toBe(false);
    expect(istSchrittBestaetigung({ ...a, status: "abgelehnt" }, "lohn")).toBe(false);
    expect(istSchrittBestaetigung({ ...a, durchIstzeit: false }, "lohn")).toBe(false);
  });
  it("AUS (défaut) : comme avant — l'Istzeit est écrite, aucune étape n'est touchée, le rôle lohn n'a pas la procuration", async () => {
    const r = await setzen();
    expect(r.schritte).toBeUndefined();
    expect([await bestaetigung(), await durchfuehrung()]).toEqual(["offen", "offen"]);
    expect(istSchrittBestaetigung({ status: "bestaetigt", stellvertretend: true, durchIstzeit: true }, "lohn")).toBe(false);
    await expect(bestaetigungRepository.antwort({ tag: TAG, name: NAME, schichtKey: "b0:t0:p0", status: "bestaetigt", stellvertretend: true, durchIstzeit: true, quelle: "manuell", grund: "x", snap: {}, alleSchichten: [] })).rejects.toThrow(/Berechtigung/);
    await expect((await import("../../modules/bestaetigung/istzeitTor.js")).istzeitBestaetigungRepository.antwortDurchIstzeit({ tag: TAG, name: NAME, schichtKey: "b0:t0:p0", status: "bestaetigt", quelle: "manuell", grund: "x", snap: {}, alleSchichten: [] })).rejects.toThrow(/Berechtigung/);
  });
});
