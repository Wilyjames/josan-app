// ============================================================
//  24.09.2026 · BLOC BE — LA COLONNE DÉDIÉE DU MATERIAL-MANAGERS DANS LE PLAN.
//
//  roles.js le dit depuis le 19.07 : MATERIAL_SCHREIBT est un sur-ensemble de
//  DISPO_PLAN_SCHREIBT qui ajoute « material » — dans PlanEdit, le
//  Material-Manager édite SA mosaïque matériel (week.blocks[bi].mat[mi]) même
//  si le reste du plan lui est en lecture seule. La porte planung.js ne
//  connaissait pourtant que la matrice `plan` et, depuis le 11.09, la colonne
//  `ln` : mesuré au tour 4 (BE|material|material-woche-position-editer), la
//  position posée et relue à l'écran n'était plus là après rechargement,
//  cinq toasts « Rolle „material“ hat kein Schreibrecht „Einsatztabelle“ ».
//  Même frontière que la colonne LN : accepté si, et seulement si, la
//  différence avec la semaine du magasin tient dans blocks.N.mat.M.
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { planungRepository, pfadeGeaendert } from "../data/repositories/planung.js";
import { setVerlaufAkteur } from "../lib/verlauf.js";
import { emptyBlock } from "../lib/woche.js";

const TAG = "2026-09-21";
const als = (drole) => setVerlaufAkteur(drole ? { name: "Test " + drole, drole } : null);

function semaine() {
  const b = emptyBlock();
  b.titles[0] = "VT2609-B05 Darmstadt";
  b.days[0].uhrzeit = "06:00-18:00"; b.days[0].kunde = "DB InfraGO"; b.days[0].anr = "A-VT2609-9005";
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  b.pers[0].perDay[0].funktion = "100"; b.pers[0].perDay[0].gemeldet = "M01 Jonas Weber";
  b.mat = [];
  return { tag: TAG, monday: new Date("2026-09-21T12:00:00.000Z"), blocks: [b] };
}

const REFUS = /Keine Berechtigung.*Einsatztabelle/;

describe("BE · la colonne dédiée du Material-Managers dans le plan", () => {
  beforeEach(async () => {
    als("einsatzleiter");
    await planungRepository.writeWeek(TAG, semaine());
  });
  afterAll(() => als(null));

  it("pfadeGeaendert nomme une position matériel par blocks.N.mat.M.<champ>", () => {
    const a = { blocks: [{ mat: [] }] };
    const b = { blocks: [{ mat: [{ tag: 0, name: "BE-MAT Probe", menge: 1, status: "", standort: "" }] }] };
    // une position AJOUTEE se nomme par son rang entier ; un champ change, par sa feuille
    expect(pfadeGeaendert(a, b)).toEqual(["blocks.0.mat.0"]);
    const c = { blocks: [{ mat: [{ tag: 0, name: "BE-MAT Probe", menge: 2, status: "", standort: "" }] }] };
    expect(pfadeGeaendert(b, c)).toEqual(["blocks.0.mat.0.menge"]);
  });

  it("le Material-Manager pose une position matériel : accepté, et relu", async () => {
    als("material");
    const w = await planungRepository.readWeek(TAG);
    w.blocks[0].mat = [{ tag: 0, name: "BE-MAT Probe", menge: 1, status: "", standort: "" }];
    await expect(planungRepository.writeWeek(TAG, w)).resolves.toBeUndefined();
    const relu = await planungRepository.readWeek(TAG);
    expect(relu.blocks[0].mat.map((m) => [m.tag, m.name, m.menge])).toEqual([[0, "BE-MAT Probe", 1]]);
    // et un champ d une position existante (la quantite) : accepte aussi
    relu.blocks[0].mat[0].menge = 3;
    await expect(planungRepository.writeWeek(TAG, relu)).resolves.toBeUndefined();
    expect((await planungRepository.readWeek(TAG)).blocks[0].mat[0].menge).toBe(3);
  });

  it("le Material-Manager touche à une Schicht (un homme ajouté) : refusé, mot pour mot, et rien n'est écrit", async () => {
    als("material");
    const w = await planungRepository.readWeek(TAG);
    w.blocks[0].pers[0].perDay[1].gemeldet = "M02 Emre Kaya"; w.blocks[0].pers[0].perDay[1].funktion = "100";
    await expect(planungRepository.writeWeek(TAG, w)).rejects.toThrow(REFUS);
    expect((await planungRepository.readWeek(TAG)).blocks[0].pers[0].perDay[1].gemeldet).toBe("");
  });

  it("une position ET une heure changée dans la même écriture : refusé (la colonne ne couvre pas l'heure)", async () => {
    als("material");
    const w = await planungRepository.readWeek(TAG);
    w.blocks[0].mat = [{ tag: 0, name: "BE-MAT Probe", menge: 1, status: "", standort: "" }]; w.blocks[0].days[0].uhrzeit = "07:00-18:00";
    await expect(planungRepository.writeWeek(TAG, w)).rejects.toThrow(REFUS);
  });

  it("le Material-Manager ne pose pas la case LN, et le LN-Manager ne pose pas une position matériel", async () => {
    als("material");
    let w = await planungRepository.readWeek(TAG);
    w.blocks[0].days[0].ln = "X";
    await expect(planungRepository.writeWeek(TAG, w)).rejects.toThrow(REFUS);
    als("lnb");
    w = await planungRepository.readWeek(TAG);
    w.blocks[0].mat = [{ tag: 0, name: "BE-MAT Probe", menge: 1, status: "", standort: "" }];
    await expect(planungRepository.writeWeek(TAG, w)).rejects.toThrow(REFUS);
  });

  it("un profil sans droit `material` ni `plan` (kraftstoff) pose une position : refusé", async () => {
    als("kraftstoff");
    const w = await planungRepository.readWeek(TAG);
    w.blocks[0].mat = [{ tag: 0, name: "BE-MAT Probe", menge: 1, status: "", standort: "" }];
    await expect(planungRepository.writeWeek(TAG, w)).rejects.toThrow(REFUS);
  });

  it("l'Einsatzleitung écrit toujours tout (la frontière du 10.09 est intacte)", async () => {
    als("einsatzleiter");
    const w = await planungRepository.readWeek(TAG);
    w.blocks[0].mat = [{ tag: 0, name: "BE-MAT Probe", menge: 2, status: "", standort: "" }]; w.blocks[0].days[0].uhrzeit = "07:00-18:00";
    await expect(planungRepository.writeWeek(TAG, w)).resolves.toBeUndefined();
  });
});
