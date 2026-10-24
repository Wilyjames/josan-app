// ============================================================
//  06.09.2026 · DÉCISION 36 — QUI SAISIT UN TAUX HORAIRE.
//
//  « Qui saisit un taux horaire (S08) : L'APP — `lohnsatz` reste à lohn /
//  chefin / master ; la Verwaltung ne touche pas à la paie ; le cahier se
//  corrige (« Anja Weber saisit » devient « la Lohnbuchhaltung saisit »). »
//  (docs/AUTOPILOT/V10/ENTSCHEIDUNGEN-26-2026-09-05.md, décision 36.)
//
//  CE QUE LE CAHIER DEMANDAIT (SZENARIEN-100-TERRAIN.md, S08, 09:10) : « Anja
//  Weber ouvre le Datencenter > Stammdaten, fiche Piotr, et saisit 15,00 €/h ».
//  Anja Weber est la VERWALTUNG. Elle tient les dossiers — papiers, contrôles,
//  échéances — et c'est déjà elle qui, faute de document, empêche la paie de
//  partir (S24). Lui donner en plus le taux horaire mettrait la même main sur
//  le verrou ET sur le montant.
//
//  CE QUE L'APP FAIT, ET QUE LA DÉCISION CONFIRME. Le domaine des taux est la
//  vue « loehne » (Stundenlöhne), et `darfLohnsaetze` ne fait que la lire —
//  « la même liste que l'écran, donc jamais une copie qui vieillit ». Trois
//  profils la portent : master, chefin, lohn. La Verwaltung ne l'a pas. La même
//  frontière existe de l'autre côté du réseau : la permission `lohnsatz.select`
//  (migration 20260903091000) ne rend `state:lohnsaetze` qu'aux trois métiers de
//  la paie — la RLS et le code disent la même chose, ce qui est le seul état où
//  une frontière tient.
//
//  CE BANC EST NÉGATIF SUR `verwaltung`, et il l'est de bout en bout : le droit,
//  la porte d'écriture des taux, et la porte du régime VMA — celle par laquelle
//  14,00 € par jour et par homme se mettraient à partir.
//
//  À BLANC : magasin en mémoire (MEM/DEMO), cloches interceptées, aucune base,
//  aucun réseau, aucun écran.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { darfLohnsaetze, LOHNSAETZE_KEY, STAMMDATEN_KEY,
  stammdatenSchreiben, lohnsaetzeVergessen } from "../../../lib/lohnsaetze.js";

globalThis.__glockenE36 = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { globalThis.__glockenE36.push(n); return n; },
    zurueckziehen: async () => {} } };
});
const { lohnRepository, vmaRechtText } = await import("../repository.js");

const MA = { id: "ma-e36-piotr", name: "P-E36-PIOTR", personalnr: "P-5408",
  steuerklasse: 1, vertrag: "vollzeit_168" };
/** Le geste de S08 : porter 15,00 €/h sur la fiche de Piotr. */
const SD = { mitarbeiter: [MA], loehne: { [MA.id]: { std: 15 } } };

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  globalThis.__glockenE36.length = 0;
  setActiveLang("de");
  lohnsaetzeVergessen();
  queryClient.clear();
});

describe("DÉCISION 36 ① · le droit lui-même — trois profils, et pas un de plus", () => {
  it("master, chefin et lohn règlent les taux", () => {
    for (const r of ["master", "chefin", "lohn"])
      expect(darfLohnsaetze(r), `${r} tient la paie`).toBe(true);
  });

  it("la VERWALTUNG ne les règle pas — c'est la décision 36, mot pour mot", () => {
    expect(darfLohnsaetze("verwaltung"),
      "elle tient les dossiers, pas les montants").toBe(false);
  });

  // 24.10.2026, RE-VISEE T11 (« acces a tout dans le lohn et ecrire ») : le
  // TEAMLEITER quitte la liste du terrain — le Lohnsatz lui est ouvert, par la
  // vue `loehne` et par `darfLohnsaetze` qui en est derivee. Re-visee 1:1.
  it("…ni personne d'autre du terrain : einsatzleiter, mitarbeiter", () => {
    for (const r of ["einsatzleiter", "mitarbeiter", "kraftstoff",
      "fuhrpark", "material", "statistiker"])
      expect(darfLohnsaetze(r), `${r} n'a pas la vue « loehne »`).toBe(false);
  });

  it("un profil inconnu ne s'ouvre pas par accident", () => {
    for (const r of ["", null, undefined, "constructor", "Anja Weber"])
      expect(darfLohnsaetze(r), `« ${String(r)} » n'est pas un profil`).toBe(false);
  });
});

describe("DÉCISION 36 ② · la porte d'écriture des taux", () => {
  it("la Lohnbuchhaltung écrit : `state:lohnsaetze` porte les 15,00 €/h", async () => {
    await stammdatenSchreiben(SD, { schreiben: sSet, drole: "lohn" });
    const ls = await sGet(LOHNSAETZE_KEY, null);
    expect(ls && ls.loehne && ls.loehne[MA.id].std, "54,00 h × 15,00 = 810,00 € (S08)").toBe(15);
  });

  it("la Verwaltung ne dépose AUCUN taux — la clé de paie reste vide", async () => {
    await stammdatenSchreiben(SD, { schreiben: sSet, drole: "verwaltung" });
    expect(await sGet(LOHNSAETZE_KEY, null),
      "le blob passe, la paie non — garde-fou ① de lib/lohnsaetze.js").toBeNull();
    // …et ce qu'elle écrit vraiment reste son domaine à elle : le blob des
    // Stammdaten, sans les champs de paie (`LOHN_FELDER`).
    const blob = await sGet(STAMMDATEN_KEY, null);
    expect(blob && blob.mitarbeiter, "sa fiche, elle, est bien enregistrée").toHaveLength(1);
    expect(blob && blob.loehne, "mais pas un euro dedans").toBeUndefined();
  });
});

describe("DÉCISION 36 ③ · la porte du régime VMA suit le MÊME droit", () => {
  it("la Verwaltung ne peut pas ouvrir un versement de 14,00 €/jour", async () => {
    await expect(lohnRepository.vmaRegelSetzen({
      regel: { modus: "auszahlung" }, akteur: "Anja Weber", drole: "verwaltung" }))
      .rejects.toThrow(vmaRechtText());
    expect(await sGet(LOHNSAETZE_KEY, null), "rien n'a été déposé").toBeNull();
    expect(globalThis.__glockenE36, "et personne n'a été prévenu d'un geste qui n'a pas eu lieu")
      .toHaveLength(0);
  });

  it("la Lohnbuchhaltung, elle, passe — et la maison le sait", async () => {
    const neu = await lohnRepository.vmaRegelSetzen({
      regel: { modus: "auszahlung" }, akteur: "Irina", drole: "lohn" });
    expect(neu.modus).toBe("auszahlung");
    expect(globalThis.__glockenE36.map((g) => g.an).sort(),
      "chefin ET Lohnbuchhaltung — jamais la Verwaltung")
      .toEqual(["dispo:chefin", "dispo:lohn"]);
  });
});
