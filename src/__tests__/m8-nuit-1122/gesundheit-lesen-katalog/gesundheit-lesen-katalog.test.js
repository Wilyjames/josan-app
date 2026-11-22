// ============================================================
//  M8 · NUIT 22.11.2026 · n°998 (E2 de n°826, t41 VW-04 0e086a6f3a non repris)
//  Interrupteur `rechte:gesundheit_lesen_katalog_1122` (AUS).
//
//  Défaut (prod fd93c08627) : `personal.gesundheit_lesen` est un droit du
//  serveur (semis 040700/030100, catalogue 20261028030000 l.1268) que le client
//  LIT (medizinSicht.liestGesundheit), mais src/lib/rechteKatalog.js ne le porte
//  pas : standardRollen() rend null, rechteVorschau() (catalogue du code)
//  l'oublie, et sans catalogue serveur l'écran des droits ne le montre pas.
//  AN : l'entrée entre au catalogue du code, texte et standard = le serveur.
//  AUS : rien ne change (catalogue et liestGesundheit d'hier). AN : table lue,
//  aucun droit ne change ; table PAS lue (démarrage, lecture en échec), le
//  repli suit le standard du serveur (+ Teamleiter, Einsatzleiter) au lieu de
//  GESUNDHEIT_REPLI — c'est pourquoi l'entrée est sous clé (B4, B6).
//  Monde : la baseline des droits de prod (fichier du dépôt), aucune base réelle.
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";

const { _readFromFuerBank } = await import("../../../data/backendFlag.js");
const { setRechteZeilen, setRechteKatalog, ROLLE_ZU_DROLE } = await import("../../../lib/rechteSpeicher.js");
const { hatRecht, rechteVorschau, katalogZusammen, rollenMitRecht } = await import("../../../lib/rechte.js");
const RK = await import("../../../lib/rechteKatalog.js");
const { rechteKatalog, standardRollen, standardMatrix } = RK;
const { liestGesundheit, GESUNDHEIT_REPLI } = await import("../../../modules/verwaltung/medizinSicht.js");
const saat = await import("../../../../scripts/w4/rechte-saat.mjs");

const K = "rechte:gesundheit_lesen_katalog_1122";
const R = "personal.gesundheit_lesen";
const AN = () => _readFromFuerBank({ [K]: "an" });
const AUS = () => _readFromFuerBank({});
const ROOT = process.cwd();
const BASE = JSON.parse(fs.readFileSync(path.join(ROOT, "supabase/baseline/rollenrechte-produktion.json"), "utf8"));
const ZEILEN = BASE.zeilen.map(([rolle, permission]) => ({ rolle, permission }));
const HALTER = [...new Set(ZEILEN.filter((z) => z.permission === R).map((z) => ROLLE_ZU_DROLE[z.rolle]))].sort();
const ALLE = Object.values(ROLLE_ZU_DROLE);
const SQL = fs.readFileSync(path.join(ROOT, "supabase/migrations/20261028030000_w4_rechte_einheit.sql"), "utf8");
const zeileSql = SQL.split("\n").find((l) => l.includes("('" + R + "', 'lesen'"));
const [, gruppeSql, labelSql, erklSql] = zeileSql.match(/\('personal\.gesundheit_lesen', 'lesen', '([^']*)', '([^']*)', '([^']*)'\)/);
const ohne = (k) => k.filter((e) => e.recht !== R);
const vorLesung = () => { setRechteZeilen([]); setRechteKatalog(null); };
const gelesen = (zeilen = ZEILEN) => { setRechteZeilen(zeilen); setRechteKatalog([...new Set(ZEILEN.map((z) => z.permission))]); };
const sichtAlle = () => Object.fromEntries(ALLE.map((d) => [d, liestGesundheit(d)]));

beforeEach(() => { AUS(); vorLesung(); });
afterAll(() => { AUS(); vorLesung(); });

describe("n°998 · AUS = le catalogue et les droits d'aujourd'hui", () => {
  it("A1 · AUS (et toute autre valeur que « an ») : pas d'entrée, standardRollen null, standardMatrix sans le droit", () => {
    for (const v of [undefined, "", "aus", "ein", "AN", true]) {
      _readFromFuerBank(v === undefined ? {} : { [K]: v });
      expect(rechteKatalog().some((e) => e.recht === R)).toBe(false);
      expect(standardRollen(R)).toBe(null);
      for (const s of Object.values(standardMatrix())) expect(s.has(R)).toBe(false);
    }
  });
  it("A2 · AUS : liestGesundheit = repli strict avant la table, la table après (baseline prod), personne sur une table sans ligne", () => {
    expect(sichtAlle()).toEqual(Object.fromEntries(ALLE.map((d) => [d, GESUNDHEIT_REPLI.includes(d)])));
    gelesen();
    expect(sichtAlle()).toEqual(Object.fromEntries(ALLE.map((d) => [d, HALTER.includes(d)])));
    gelesen(ZEILEN.filter((z) => z.permission !== R));
    expect(Object.values(sichtAlle()).some(Boolean)).toBe(false);
  });
  it("A3 · AUS : rechteVorschau (catalogue du code) tait le droit, même pour un porteur — le défaut tel qu'il est", () => {
    gelesen();
    expect(rechteVorschau("teamleiter")).not.toContain(R);
    expect(rechteVorschau("master")).not.toContain(R);
  });
});

describe("n°998 · AN = le catalogue du code porte personal.gesundheit_lesen, aligné sur le serveur", () => {
  it("B1 · l'entrée : art lesen, texte = 20261028030000 l.1268, standard = porteurs de la prod, unentziehbar []", () => {
    AN();
    const e = rechteKatalog().filter((x) => x.recht === R);
    expect(e).toHaveLength(1);
    expect(e[0]).toEqual({ recht: R, art: "lesen", gruppe: gruppeSql, label: labelSql, erklaerung: erklSql, standard: e[0].standard, unentziehbar: [] });
    expect([...e[0].standard].sort()).toEqual(HALTER);
    expect([...standardRollen(R)].sort()).toEqual(HALTER);
    expect(HALTER).toEqual(["chefin", "einsatzleiter", "master", "teamleiter", "verwaltung"]);
  });
  it("B2 · AN ne change RIEN d'autre : catalogue AN sans l'entrée = catalogue AUS, octet pour octet", () => {
    const aus = JSON.stringify(rechteKatalog());
    AN();
    expect(JSON.stringify(ohne(rechteKatalog()))).toBe(aus);
  });
  it("B3 · rechteVorschau (catalogue du code, table lue) montre le droit à ses porteurs, et à eux seuls", () => {
    AN(); gelesen();
    for (const d of ALLE) expect(rechteVorschau(d).includes(R)).toBe(HALTER.includes(d));
  });
  it("B4 · table lue : liestGesundheit AN = AUS pour chaque profil (baseline prod, et table sans le TL)", () => {
    const faelle = [() => gelesen(), () => gelesen(ZEILEN.filter((z) => !(z.permission === R && z.rolle === "teamleiter")))];
    for (const f of faelle) {
      AUS(); f(); const aus = sichtAlle();
      AN(); f(); expect(sichtAlle()).toEqual(aus);
    }
  });
  it("B5 · table lue : hatRecht(personal.gesundheit_lesen) AN = AUS pour chaque profil", () => {
    gelesen();
    const aus = ALLE.map((d) => hatRecht(R, d));
    AN();
    expect(ALLE.map((d) => hatRecht(R, d))).toEqual(aus);
  });
  it("B6 · table PAS lue : le repli passe de GESUNDHEIT_REPLI (AUS) au standard du serveur (AN) — le seul effet, d'où la clé", () => {
    vorLesung();
    const aus = sichtAlle();
    AN();
    const an = sichtAlle();
    expect(Object.keys(aus).filter((d) => aus[d]).sort()).toEqual([...GESUNDHEIT_REPLI].sort());
    expect(Object.keys(an).filter((d) => an[d]).sort()).toEqual(HALTER);
    expect(Object.keys(an).filter((d) => an[d] !== aus[d]).sort()).toEqual(["einsatzleiter", "teamleiter"]);
    expect([...rollenMitRecht(R)].sort()).toEqual(HALTER);
  });
  it("B7 · écran : katalogZusammen avec la ligne du serveur = une seule ligne, celle du serveur", () => {
    AN();
    const z = { recht: R, art: "lesen", gruppe: gruppeSql, label: labelSql, erklaerung: erklSql, standard: ["administrator"], unentziehbar: [] };
    const k = katalogZusammen([z]).filter((e) => e.recht === R);
    expect(k).toHaveLength(1);
    expect(k[0].standard).toEqual(["administrator"]);
  });
  it("B8 · saat W4 : le bloc généré reste byte-égal sous AN, et le droit a sa saat dans une migration", () => {
    const aus = saat.saatBlock();
    AN();
    expect(saat.saatBlock()).toBe(aus);
    expect(saat.saatFehlt()).not.toContain(R);
    expect(saat.NACH_W4.has(R)).toBe(true);
    expect(saat.SERVER_VORHANDEN.has(R)).toBe(true);
  });
  it("B9 · la clé est exportée sous son nom", () => {
    expect(RK.GESUNDHEIT_KATALOG_SCHALTER).toBe(K);
  });
});
