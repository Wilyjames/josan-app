// 17.11.2026 (M6/CTRL, bus h1aw) · GARDE DE RÔLE des étapes rattrapées : un einsatzleiter / dispo / Mitarbeiter qui appelle
// istSetzen avec kanal « lohn » ne fait poser NI Bestätigung NI Durchführung « durch Lohnbuchhaltung ».
// Seul le rôle « lohn » de la session compte. Clé lohn:ist_schritte_schreiben_1117 (inchangée). MONDE INVENTÉ.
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
import { IST_SCHRITTE_SCHALTER, IST_SCHRITTE_GRUND, IST_SCHRITTE_KEIN_LOHN, istSchrittAkteurLohn, istSchrittBestaetigung } from "../../modules/zeitbefund/istSchritte.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";

const TAG = "02.11-08.11.26", MONTAG = "2026-11-02", NAME = "Testperson Alpha", ID = "ma-schritt-a";
function woche() {
  const b = emptyBlock();
  b.titles[0] = "BANK-ROLLE";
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
  lohnEntscheidSetzen(IST_SCHRITTE_SCHALTER, true);
});
afterEach(() => { lohnEntscheidSetzen(IST_SCHRITTE_SCHALTER, null); setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

const KEIN = { bestaetigung: IST_SCHRITTE_KEIN_LOHN, durchfuehrung: IST_SCHRITTE_KEIN_LOHN };
const spuren = async () => JSON.stringify([await sGet("state:conf", {}), await sGet("state:conf2", {}), await durchfuehrungRepository.list()]);

describe("garde de rôle · le kanal « lohn » vient du client, seul le rôle de l'ACTEUR compte", () => {
  it("témoin : la session Lohn pose les deux étapes", async () => {
    expect((await setzen()).schritte).toEqual({ bestaetigung: "gesetzt", durchfuehrung: "gesetzt" });
  });
  for (const drole of ["einsatzleiter", "teamleiter", "chefin", "master", "lnb", "disposition", "mitarbeiter", "sakra", ""]) {
    it(`session « ${drole || "sans profil"} » qui se dit kanal « lohn » et rolle « lohn » : aucune étape, ni Bestätigung ni Durchführung`, async () => {
      als(drole, "Fremd (erfunden)");
      const vor = await spuren();
      const r = await setzen({ akteur: "Fremd (erfunden)" });   // kanal « lohn », rolle « lohn » : ce que le client prétend
      expect(r.ist.st).toBe("ok");                               // l'Istzeit elle-même s'écrit comme avant
      expect(r.schritte).toEqual(KEIN);
      expect([await bestaetigung(), await durchfuehrung()]).toEqual(["offen", "offen"]);
      expect(await spuren()).toBe(vor);
      expect(await spuren()).not.toContain(IST_SCHRITTE_GRUND);
    });
  }
  it("session Lohn, mais l'appel porte un autre rôle : aucune étape", async () => {
    expect((await setzen({ rolle: "einsatzleiter" })).schritte).toEqual(KEIN);
    expect([await bestaetigung(), await durchfuehrung()]).toEqual(["offen", "offen"]);
  });
  it("le juge : rôle de la session « lohn » (casse indifférente) ; un rôle d'appel vide ne contredit pas", () => {
    als("Lohn"); expect([istSchrittAkteurLohn("lohn"), istSchrittAkteurLohn(""), istSchrittAkteurLohn("chefin")]).toEqual([true, true, false]);
    als("einsatzleiter"); expect(istSchrittAkteurLohn("lohn")).toBe(false);
    setVerlaufAkteur(null); expect(istSchrittAkteurLohn("lohn")).toBe(false);
    lohnEntscheidSetzen(IST_SCHRITTE_SCHALTER, true);
    const a = { status: "bestaetigt", stellvertretend: true, durchIstzeit: true };   // la porte de la Bestätigung juge la casse comme le juge des étapes
    expect([istSchrittBestaetigung(a, "Lohn"), istSchrittBestaetigung(a, "LOHN "), istSchrittBestaetigung(a, "einsatzleiter")]).toEqual([true, true, false]);
  });
});
