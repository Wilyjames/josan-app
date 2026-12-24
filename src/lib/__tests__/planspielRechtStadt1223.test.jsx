// RECHTE-1223 dans le Planspiel : onglet Einstellen, Steuerpult, lectures du catalogue, lecteurs purs. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { setRechteProfil } from "../rechte.js";
import { akteurLeserSetzen } from "../akteurKarte.js";
import { lesenDarf, NUR_ANSEHEN, nurAnsehen, planspielRechteAn, simulierenDarf, tiefDarf } from "../planspielRechtPult1223.js";
import { PLANSPIEL_PULT_SCHALTER, PLANSPIEL_RECHTE_SCHALTER, rechteInKarte, satzAus, tiefProfil } from "../planspielRechtRein1223.js";
import { darfRegeln, pultFehler, PULT_FEHLER } from "../../modules/planspiel1215/host/pupitre/regeln.js";
import { regelnDarf } from "../../modules/planspiel1215/host/vues/filter.js";
import { grundNurLesen } from "../../modules/planspiel1215/host/einstellen/steuerung.js";
import { reglerLesen } from "../../modules/planspiel1215/host/plan1222/regler/lesen.js";
import { lesenWasWaere } from "../../modules/planspiel1215/lesen/wasWaere.js";
import { quellenFuer } from "../../modules/planspiel1215/host/quellenLeser.js";
import { lesenRegelkreis } from "../../modules/planspiel1215/lesen/regelkreis.js";

const PROD = { [PLANSPIEL_RECHTE_SCHALTER]: "an" }, AN = { ...PROD, [PLANSPIEL_PULT_SCHALTER]: "an" };
const als = (profil, karte = AN) => { _readFromFuerBank(karte); akteurLeserSetzen(() => null); setRechteProfil(profil); };
const ALLE = ["master", "chefin", "einsatzleiter", "teamleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb", "unterkunft", "fahrgemeinschaft", "projektmanager", "qm"];
const EINST = ["master", "chefin", "einsatzleiter"];
beforeEach(() => als(null, {}));

describe("la clé à part, éteinte", () => {
  const hierNicht = (karte) => {
    for (const p of ALLE) {
      als(p, karte); expect(planspielRechteAn(), p).toBe(false); expect(rechteInKarte(karte)).toBe(false);
      for (const f of [lesenDarf, simulierenDarf, tiefDarf]) for (const x of [true, false]) expect(f(x), p).toBe(x);
      expect(nurAnsehen("hier")).toBe("hier");
    }
  };
  it("comme en production (rechte_1223 seule allumée) : personne ne gagne ni ne perd rien", () => hierNicht(PROD));
  it("sans rechte_1223, la clé à part ne fait rien", () => hierNicht({ [PLANSPIEL_PULT_SCHALTER]: "an" }));
});

// 24.12 : seul l'Administrator règle Soll, Abläufe et moteurs (Chef, 23.12, 14:53). Le serveur le faisait déjà ; la page attendait encore « chefin » : personne ne réglait.
describe("Einstellen, Motor, Ketten : la page montre ce que le serveur accepte, sans la clé de la page entière", () => {
  const server = (p) => ({ darf: p === "master" });   // zwilling_ablauf_stufen_lesen, rechte_1223 allumée
  it("comme en production : l'Administrator seul, sur les 16 profils", () => {
    expect([...ALLE, "mitarbeiter"].filter((p) => { als(p, PROD); return darfRegeln(server(p), p); })).toEqual(["master"]);
    als("chefin", PROD); expect(pultFehler("42501")).toBe(NUR_ANSEHEN);
  });
  it("le serveur dit non, ou n'a pas répondu : aucun bouton, pour personne", () => { for (const p of ALLE) { als(p, PROD); expect(darfRegeln({ darf: false }, p), p).toBe(false); expect(darfRegeln(null, p), p).toBe(false); } });
  it("rechte_1223 éteinte : la Geschäftsführung, comme avant", () => { for (const p of ALLE) { als(p, {}); expect(darfRegeln({ darf: true }, p), p).toBe(p === "chefin"); } });
});

describe("l'onglet « Einstellen »", () => {
  // Le geste juge lui-même (gesten/rechte.js, COORD2) ; ici : ce que l'onglet dit quand il est fermé.
  const zu = { darf: () => false, rechte: { profile: ["chefin"] } }, offen = { darf: () => true };
  it("un geste fermé dit la phrase commune, clé AN, pour les 15 profils ; ouvert : rien", () => {
    for (const p of ALLE) { als(p); expect(grundNurLesen(zu, p, {}), p).toBe(NUR_ANSEHEN); expect(grundNurLesen(offen, p, {})).toBe(""); }
  });
  it("clé AUS : les trois phrases d'hier", () => { expect(new Set(ALLE.map((p) => grundNurLesen(zu, p, {}))).size).toBe(3); expect(ALLE.map((p) => grundNurLesen(zu, p, {}))).not.toContain(NUR_ANSEHEN); });
});

describe("le Steuerpult et les vues", () => {
  it("la marque du serveur décide, clé AN ; clé AUS la Geschäftsführung", () => {
    expect([darfRegeln({ darf: true }, "chefin"), darfRegeln({ darf: true }, "master")]).toEqual([true, false]); expect(pultFehler("42501")).toBe(PULT_FEHLER["42501"]);
    als("master"); expect([darfRegeln({ darf: true }, "master"), darfRegeln({ darf: false }, "chefin"), darfRegeln(null, "master")]).toEqual([true, false, false]);
    expect(pultFehler("42501")).toBe(NUR_ANSEHEN); expect(pultFehler("22023")).toBe(PULT_FEHLER["22023"]);
    expect(regelnDarf("einsatzleiter", true)).toEqual({ darf: true, grund: null }); expect(regelnDarf("chefin", false)).toEqual({ darf: false, grund: NUR_ANSEHEN });
  });
});

describe("le catalogue des réglages", () => {
  it("clé AN : tout le bureau lit les mêmes sources ; clé AUS : la Leitung seule", async () => {
    const leser = { katalog: undefined }; const gelesen = async () => { const q = await reglerLesen({ profil: "qm", nur: ["traeger"], leser }); return q.traeger; };
    expect(await gelesen()).toBe(null);
    for (const p of ALLE) { als(p); expect(lesenDarf(false), p).toBe(true); }
    als("mitarbeiter"); expect(lesenDarf(true)).toBe(false); als("qm", {}); expect(lesenDarf(false)).toBe(false); expect(lesenDarf(true)).toBe(true);
  });
});

describe("les lecteurs purs", () => {
  it("la clé vient de la carte donnée", () => {
    expect([rechteInKarte(null), rechteInKarte({}), rechteInKarte(AN)]).toEqual([false, false, true]);
    expect([tiefProfil({}, "chefin"), tiefProfil(AN, "chefin"), tiefProfil(AN, "master")]).toEqual([true, false, true]); expect([satzAus({}, "x"), satzAus(AN, "x")]).toEqual(["x", NUR_ANSEHEN]);
  });
  it("Regelkreis : la Selbstständigkeit d'un autre profil porte la phrase commune", () => {
    const text = (profil, schalter) => lesenRegelkreis({ schalter, selbst: { global: 3, darf: profil === "master", bereiche: [] } }, { profil }).eintraege.find((e) => e.id === "selbst.global");
    expect(text("qm", {}).text).toContain("Nur die Geschäftsführung stellt das ein."); expect(text("qm", AN).text).toContain(NUR_ANSEHEN); expect(text("master", AN)).toMatchObject({ darfEinstellen: true }); expect(text("master", AN).text).not.toContain(NUR_ANSEHEN);
  });
  it("Was wäre wenn : qui le règle", () => {
    const CODE = quellenFuer({}, { heute: "2026-12-23", karte: {} }).wasWaere.code;
    const e = (profil, schalter) => lesenWasWaere({ schalter, regler: { matrix: [] }, code: CODE, versuche: [{ art: "vertretung", eingabe: { profil: "qm", vertretung: "lnb" } }] }, { profil }).eintraege.find((x) => x.art === "vertretung");
    expect(e("einsatzleiter", {}).darfEinstellen).toBe(false); expect(e("einsatzleiter", AN)).toMatchObject({ darfEinstellen: true, stellt: EINST });
  });
});
