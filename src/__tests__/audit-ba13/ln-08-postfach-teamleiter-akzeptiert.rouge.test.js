// ============================================================
//  AUDIT MÉTIER ba-13 · FAUTE-ln-08 — LE MAUVAIS PROFIL ACCEPTE PAR LA PORTE
//  DU POSTFACH. Le Teamleiter (et, à la porte, Kraftstoff, Lohn…) est
//  REFUSÉ sur `akzeptieren` (domaine « ln ») ; le dépôt du Baustellen-
//  Postfach (lnHochladen puis boxManuellZuordnen, domaine « dateien »)
//  rendait pourtant la box « akzeptiert » (LN ok, facturable) avec un
//  Nachweis « hochgeladen », jugé par personne.
//  CORRECTION SOUS INTERRUPTEUR `read_from["ln.box_manuell_nur_ln"] = "an"`
//  (docs/schalter/ln.box_manuell_nur_ln.md) : AN, la confirmation de période
//  exige le domaine « ln » et le Postfach ne la demande plus pour un autre
//  profil ; AUS (absent, l'état de prod), TOUT est identique à avant.
//  DONNÉES INVENTÉES : « Mainz ».
// ============================================================
import { it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { lnRepository } from "../../modules/ln/repository.js";
import { lnManagementRepository } from "../../modules/ln/managementRepository.js";
import { lnBaustellenboxen } from "../../modules/ln/management.js";
import { emptyBlock } from "../../lib/woche.js";

const PF = readFileSync(new URL("../../modules/dateien/components/BaustellenPostfach.jsx", import.meta.url), "utf8");
const TAG = "19.10-25.10.26", K0 = `${TAG}|0|0`;
function woche() {
  const b = emptyBlock();
  for (let d = 0; d < 5; d++) { b.titles[d] = "Mainz"; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", anr: "A-1", status: "Erfolgreich", ln: "" }; }
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => ({ funktion: "150 SA", gemeldet: d < 5 ? "Sakra A" : "", abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: "2026-10-19", blocks: [b] };
}
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _readFromFuerBank(null); });
afterEach(() => { _readFromFuerBank(null); });

/** Le geste du Postfach (BaustellenPostfach.jsx, addLn) : dépôt, puis — si
 *  le Postfach la demande — la confirmation de période. Rend l'état final. */
async function postfach(drole, { mitBestaetigung }) {
  setVerlaufAkteur({ name: "Profil", rolle: drole, drole });
  await lnManagementRepository.lnHochladen({ key: K0, fileId: "f1", fname: "LN.pdf", akteur: "Profil", baustelle: "Mainz", von: "2026-10-19", bis: "2026-10-23", tage: [0, 1, 2, 3, 4] });
  let refus = null;
  if (mitBestaetigung) {
    try { await lnManagementRepository.boxManuellZuordnen({ tag: TAG, bi: 0, von: "2026-10-19", bis: "2026-10-23", vonD: 0, bisD: 4, tage: [0, 1, 2, 3, 4], baustelle: "Mainz", akteur: "Profil" }); }
    catch (e) { refus = e.message; }
  }
  const ln = await lnRepository.list();
  const box = lnBaustellenboxen(woche(), ln)[0];
  return { refus, etat: `rec.st=${ln[K0].st}, box=${box.lnStatus}, needsLn=${box.needsLn}` };
}

it("ln-08 · le Postfach ne demande la confirmation de période qu'à un profil « ln » (sous l'interrupteur)", () => {
  expect(PF).toContain('const lnPruefer = !schalterAn("ln.box_manuell_nur_ln") || darfSchreiben("ln", drole, schreibRechteAktuell());');
  expect(PF).toContain("if (lnPruefer) await lnManagementRepository.boxManuellZuordnen({");
  expect(PF).toContain("if (lnPruefer) lnPlanMarkeSetzen(updateWeek, z);");
});

for (const drole of ["teamleiter", "kraftstoff", "lohn"]) {
  it(`ln-08 · AN · ${drole} : le dépôt reste « zu prüfen », la porte refuse la confirmation`, async () => {
    _readFromFuerBank({ "ln.box_manuell_nur_ln": "an" });
    const ecran = await postfach(drole, { mitBestaetigung: false });   // ce que fait le Postfach sous AN
    expect(ecran.etat).not.toMatch(/box=akzeptiert/);
    expect(ecran.etat).toMatch(/rec\.st=hochgeladen/);
    for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true);
    const porte = await postfach(drole, { mitBestaetigung: true });    // la porte appelée quand même
    expect(porte.refus).toMatch(/Keine Berechtigung/);
    expect(porte.etat).not.toMatch(/box=akzeptiert/);
  });
  it(`ln-08 · AUS · ${drole} : tout est identique à avant (constat d'origine)`, async () => {
    const r = await postfach(drole, { mitBestaetigung: true });
    expect(r.refus).toBe(null);
    expect(r.etat).toBe("rec.st=hochgeladen, box=akzeptiert, needsLn=false");
  });
}

it("ln-08 · AN · lnb : le LN-Manager confirme toujours la période (décision du jour)", async () => {
  _readFromFuerBank({ "ln.box_manuell_nur_ln": "an" });
  const r = await postfach("lnb", { mitBestaetigung: true });
  expect(r.refus).toBe(null);
  expect(r.etat).toBe("rec.st=hochgeladen, box=akzeptiert, needsLn=false");
});
