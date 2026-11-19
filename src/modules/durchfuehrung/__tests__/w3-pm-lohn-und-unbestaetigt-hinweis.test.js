// ============================================================
//  W3c · 27.10.2026 — DEUX DÉCISIONS DU COORDINATEUR.
//
//  (1) « PM sieht Lohnsumme/Verdienst je MA : NEIN — Datenschutz/Lohn ist
//      Lohn-Rolle. » Le Projektmanager lisait, dans « Monat & Statistik », la
//      colonne « Verdienst € » de chaque Mitarbeiter et les euros par
//      Funktion (qu'un seul homme peut porter). Liste blanche `LOHN_JE_PERSON`
//      (roles.js) : Admin, GF, Lohn. Les heures par personne et les coûts
//      AGRÉGÉS par Baustelle restent lisibles par tous.
//  (2) « Konstat für unbestätigte Schicht : erlaubt lassen, aber Hinweis am
//      Board. » Le constat d'une Schicht non confirmée ne libère pas la paie
//      (porte de confirmation, woche.js:877) ; le board le dit maintenant.
//
//  DONNÉES INVENTÉES (monde E2B, « Musterstadt »).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { LOHN_JE_PERSON, siehtLohnJePerson, ROLLEN_DEF } from "../../../lib/roles.js";
import { weekEinsaetze, setBestaetigungsTor, setDurchfuehrung } from "../../../lib/woche.js";
import { arbeitsliste, dwKey } from "../logic.js";
import { berechneLohnMonat } from "../../lohn/logic.js";
import { welt, einsaetzeVon, SD, MA_A } from "../../lohn/__tests__/e2b-welt.js";

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
// T36 W2 (train 37) : MonatView est sorti d'App.jsx vers modules/statistik/MonatView.jsx (octet pour octet, E1) : APP = quelle().
const APP = quelle();
const BOARD = lies("../components/DurchfuehrungBoard.jsx");

describe("W3c (1) · un montant de paie PAR PERSONNE ne se lit que par Admin, GF et Lohn", () => {
  it("la liste blanche, et rien d'autre", () => {
    expect([...LOHN_JE_PERSON].sort()).toEqual(["chefin", "lohn", "master"]);
    expect(siehtLohnJePerson("projektmanager")).toBe(false);
    for (const r of ["master", "chefin", "lohn"]) expect(siehtLohnJePerson(r), r).toBe(true);
    // un profil que la liste ne nomme pas n'en voit AUCUN — y compris un nom inconnu
    for (const r of [...Object.keys(ROLLEN_DEF), "qm", "", undefined, "inconnu"].filter((x) => !LOHN_JE_PERSON.includes(x)))
      expect(siehtLohnJePerson(r), String(r)).toBe(false);
  });
  it("Monat & Statistik : « Verdienst € », sa note et les euros par Funktion suivent la liste ; les heures restent", () => {
    expect(APP).not.toContain("const geld=siehtLohnJePerson(drole);");   // 27.10.2026 (liste des modules n°5, Proprietaire : « pk devrais il recalculer la paie alors que le lohn le fait deja? ») : Monat & Statistik ne porte plus aucun montant
    expect(APP).not.toContain('{geld&&<th className="r">{tt("Verdienst €")}</th>}');
    expect(APP).not.toContain('{geld&&<td className="r b">{euro(v.eur)}</td>}');
    expect(APP).toContain("<span className=\"bv\">{fmtH(v.net)}</span></div>))}");
    expect(APP).not.toContain('{geld&&<div className="hint" style={{marginTop:8}}>{tt("Verdienst = Netto-Stunden');
    expect(APP).toMatch(/<td className="r pet">\{fmtH\(v\.net\)\}<\/td>(\{istAn&&<td className="r" data-anker="monat\.ist-h">(?:(?!euro\(|eur\(|€|betrag|lohn)[^\n])*?<\/td>\})?<\/tr>\)\)\}<\/tbody><\/table><\/div>/);   // heures par personne : toujours — F2 (train 41, statistik:monat_ist_h) : la cellule « Ist h » (heures seules) peut suivre, jamais un montant
    expect(APP).not.toMatch(/data-anker="monat\.ist-h">[^\n]*?(euro\(|eur\(|€)[^\n]*?<\/td>\}<\/tr>/);   // F2 : la cellule « Ist h » ne porte jamais un montant (remarque paiea39-r, 14.11)
  });
  it("les coûts AGRÉGÉS par Baustelle sont montrés à tous", () => {
    expect(APP).toContain("const B=perB[e.baustelle]=perB[e.baustelle]||{count:0,net:0};B.count++;B.net+=e.net;");   // 27.10.2026 (liste des modules n°5, Proprietaire : « pk devrais il recalculer la paie alors que le lohn le fait deja? ») : Monat & Statistik ne porte plus aucun montant : le coût par Baustelle se lit dans la Statistik (Rentabilität je Baustelle, `state:lohnkosten`, l'agrégat sans nom)
    expect(APP).not.toContain('data-testid="monat-bst-kosten"');
  });
});

describe("W3c (2) · Konstat d'une Schicht non confirmée : permis, et le board dit que la paie attend", () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-10-27T10:00:00.000Z")); });
  afterEach(() => { vi.useRealTimers(); setBestaetigungsTor(null); setDurchfuehrung({}); });

  it("la ligne du board porte `unbestaetigt` quand la porte de confirmation est armée", () => {
    setBestaetigungsTor({ conf: {}, conf2: {} });
    const week = welt().weeks[0];
    const liste = arbeitsliste(week, {}, new Date(), weekEinsaetze(week));
    expect(liste.length).toBeGreaterThan(0);
    expect(liste.every((z) => z.unbestaetigt === true)).toBe(true);
  });
  it("même constatée « durchgeführt », la Schicht non confirmée reste hors paie — la règle de l'Abrechnung", () => {
    setBestaetigungsTor({ conf: {}, conf2: {} });
    setDurchfuehrung({ [dwKey(welt().weeks[0].tag, MA_A.name)]: { schichten: { "b0:t3:p0": { st: "durchgefuehrt" } } } });
    const res = berechneLohnMonat({ einsaetze: einsaetzeVon(welt()), sd: SD, konfig: {}, monat: "2026-10" });
    const a = res.rows.find((r) => r.name === MA_A.name) || { count: 0 };
    expect(a.count).toBe(0);
  });
  it("le board l'écrit sur la ligne", () => {
    expect(BOARD).toContain('{z.unbestaetigt && <div className="kf-item-z" data-testid="df-unbestaetigt"><span className="fns">⚠ {tt("Schicht nicht bestätigt – Lohn erst nach Bestätigung")}</span></div>}');
  });
});

// W3d · 27.10.2026 — le chip du constat « offen » ne dit plus « Noch nicht
// bestätigt » à côté de l'avertissement « Schicht nicht bestätigt » : deux
// faits différents, deux mots (décision du coordinateur).
import { durchMeta } from "../logic.js";
import { quelle } from "../../../__tests__/_quelle.js";
describe("W3d · le constat ouvert a son propre mot", () => {
  it("« Noch nicht festgestellt »", () => {
    expect(durchMeta("offen").label).toBe("Noch nicht festgestellt");
    expect(durchMeta("offen").label).not.toMatch(/bestätigt/);
  });
});
