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
import { IST_SCHRITTE_SCHALTER, IST_SCHRITTE_GRUND, IST_SCHRITTE_KEIN_LOHN, IST_SCHRITTE_RECHT, istSchrittAkteurLohn, istSchrittBestaetigung } from "../../modules/zeitbefund/istSchritte.js";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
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

// ============================================================
//  18.11.2026 · M5 (89mk), condition (a) : LE DROIT NOMMÉ « lohn.ist_schritte_nachholen » PEUT UN JOUR AVOIR UNE LIGNE.
//  Ce bloc dit, sans rien cacher, ce qui se passe alors. Condition (b), registre DECISIONS : aucune ligne app_rechte ni
//  rechte_katalog pour ce droit sans le OUI écrit de M5 et de paiea39-r — le dernier cas la tient.
// ============================================================
describe("droit nommé lohn.ist_schritte_nachholen · ce que fait une ligne de la table des droits", () => {
  afterEach(() => { setRechteZeilen(null); });
  const ZEILE = (rolle) => ({ rolle, permission: IST_SCHRITTE_RECHT });
  const STRAMM = { rolle: "lohn", permission: "lohn.zuschlaege_bearbeiten" };   // une table lue qui ne nomme PAS ce droit

  it("sans ligne pour ce droit (table lue ou non) : le standard [« lohn »] répond — le comportement d'avant", async () => {
    setRechteZeilen([STRAMM]);
    als("chefin"); expect(istSchrittAkteurLohn("")).toBe(false);
    als("lohn"); expect(istSchrittAkteurLohn("")).toBe(true);
  });
  it("ligne (geschaeftsfuehrung → chefin) : la session chefin rattrape les deux étapes, par les mêmes portes", async () => {
    setRechteZeilen([STRAMM, ZEILE("geschaeftsfuehrung"), ZEILE("lohn")]);
    als("chefin", "Chefin (erfunden)");
    const r = await setzen({ akteur: "Chefin (erfunden)", rolle: "chefin" });
    expect(r.schritte).toEqual({ bestaetigung: "gesetzt", durchfuehrung: "gesetzt" });
    expect([await bestaetigung(), await durchfuehrung()]).toEqual(["bestaetigt", "durchgefuehrt"]);
  });
  it("ce que la ligne NE change PAS : la porte serveur de la Bestätigung est la même (state:conf2, torWache « durchfuehrung »)", () => {
    const tor = readFileSync("src/modules/bestaetigung/istzeitTor.js", "utf8");
    expect(tor).toMatch(/seriellesRepository\(CONF2_KEY, _istzeitBestaetigungRepositoryRoh, \{\s*wache: torWache\("durchfuehrung"\),/);
    expect((tor.match(/async \w+\(/g) || [])).toEqual(["async antwortDurchIstzeit("]);
  });
  it("CE QU'ELLE RETIRE, à savoir avant de la poser : une table qui nomme le droit SANS « lohn » le retire à la Lohnbuchhaltung", () => {
    setRechteZeilen([STRAMM, ZEILE("geschaeftsfuehrung")]);
    als("lohn"); expect(istSchrittAkteurLohn("")).toBe(false);
    const a = { status: "bestaetigt", stellvertretend: true, durchIstzeit: true };
    expect([istSchrittBestaetigung(a, "lohn"), istSchrittBestaetigung(a, "chefin")]).toEqual([false, true]);
  });
  it("condition (b) : aujourd'hui, aucune ligne ni entrée de catalogue pour ce droit (SQL du dépôt, rechteKatalog.js)", () => {
    const sql = (dir) => readdirSync(dir).flatMap((n) => { const p = path.join(dir, n); return statSync(p).isDirectory() ? sql(p) : n.endsWith(".sql") ? [p] : []; });
    const funde = sql("supabase").filter((d) => readFileSync(d, "utf8").includes(IST_SCHRITTE_RECHT));
    expect(funde).toEqual([]);
    expect(readFileSync("src/lib/rechteKatalog.js", "utf8")).not.toContain(IST_SCHRITTE_RECHT);
  });
});
