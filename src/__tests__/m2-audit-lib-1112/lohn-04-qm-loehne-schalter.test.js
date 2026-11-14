// ============================================================
//  M2.audit-lib · 12.11.2026 — lohn-04 (audit ba-17) : QM garde la vue « loehne » (Stundensätze) alors que
//  QCM R1 lui retire la LECTURE des taux (darfLohnsaetze("qm") === false).
//  Correction : roles.js l.570, ansichtenLive retire « loehne » à un profil sans lohn.saetze_lesen, sous
//  rollen:loehne_nur_saetze_lesen = « ein » (rollenSchalterAn ; AUS par défaut). App.jsx l.5880 : la vue
//  enveloppée par !loehneOhneRecht(drole). Mêmes attentes que le banc rouge d'audit, interrupteur allumé.
//  Aucun réseau, aucun navigateur.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ansichtenVon, ALLE_PROFILE, setRollenSchalter, loehneOhneRecht, LOEHNE_NUR_SAETZE_LESEN } from "../../lib/roles.js";
import { darfLohnsaetze } from "../../lib/lohnsaetze.js";
import { readFromKarte } from "../../data/backendFlag.js";

const APP = readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../legacy/App.jsx"), "utf8");
const schalter = (wert) => setRollenSchalter(() => (wert ? { [LOEHNE_NUR_SAETZE_LESEN]: wert } : null));
afterEach(() => setRollenSchalter(readFromKarte));
const AUS_MENUES = () => { schalter(null); return Object.fromEntries(ALLE_PROFILE.map((p) => [p, ansichtenVon(p)])); };

describe("lohn-04 · QM : pas de vue « loehne » sans droit de lecture des taux (rollen:loehne_nur_saetze_lesen)", () => {
  it("AUS : le menu d'aujourd'hui — QM garde « loehne » ; « an » n'allume pas (la valeur lue est « ein »)", () => {
    const aus = AUS_MENUES();
    expect(aus.qm).toContain("loehne");
    schalter("an");
    for (const p of ALLE_PROFILE) expect(ansichtenVon(p), p).toEqual(aus[p]);
  });
  it("EIN : les attentes du banc rouge d'audit sont vertes", () => {
    schalter("ein");
    expect(ansichtenVon("lohn")).toContain("loehne");
    expect(darfLohnsaetze("lohn")).toBe(true);
    expect(darfLohnsaetze("qm")).toBe(false);
    expect(ansichtenVon("qm").includes("loehne") && !darfLohnsaetze("qm")).toBe(false);
  });
  it("EIN : seule la vue « loehne » bouge, et seulement chez un profil qui ne lit pas les taux", () => {
    const aus = AUS_MENUES();
    schalter("ein");
    for (const p of ALLE_PROFILE) {
      const soll = darfLohnsaetze(p) ? aus[p] : aus[p].filter((v) => v !== "loehne");
      expect(ansichtenVon(p), p).toEqual(soll);
      expect(loehneOhneRecht(p), p).toBe(!darfLohnsaetze(p));
    }
    for (const p of ["master", "chefin", "lohn"]) expect(ansichtenVon(p), p).toEqual(aus[p]);
  });
  it("App.jsx : la vue « loehne » est enveloppée, la ligne épinglée reste mot pour mot", () => {
    expect(APP).toContain('{!loehneOhneRecht(drole)&&<>{view==="loehne"&&<><LohnBetragHinweis drole={drole}/><LohnSaetzeView {...props} satzZiel={satzZiel}/></>}</>}');
    expect(APP).toContain("import { siehtLohnJePerson, loehneOhneRecht, ");
  });
});
