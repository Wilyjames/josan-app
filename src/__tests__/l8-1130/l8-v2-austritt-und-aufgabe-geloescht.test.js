// ============================================================
//  M3 · nuit 30.11.2026 — lot L8 vague 2.
//   ① C50 : l'Austritt prévient la paie — cloche `austritt_lohn_schluss` à
//      dispo:lohn (jour, mois, alerte si le mois est clos), sous
//      read_from["lohn:austritt_glocke_1130"] (AUS). Aucun calcul de paie.
//   ② C49 : `aufgabe_geloescht` vise un écran du menu du délégant
//      (« ueberwachung » si présent, sinon « todos »).
//  Rouge sur la base : ① le module n'existe pas, le geste n'appelle rien ;
//  ② lnb reçoit « ueberwachung », hors de son menu. Monde inventé, aucun nom.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { ansichtenVon } from "../../lib/roles.js";
import { aufgabeGeloeschtNotif } from "../../modules/notifications/ereignisse.js";

afterEach(() => { _readFromFuerBank(null); });

describe("① C50 · Austritt → Lohn", () => {
  const lade = () => import("../../modules/stammdaten/austrittLohnGlocke.js");
  const lauf = async (geschlossen, karte) => {
    const { austrittLohnMelden } = await lade();
    _readFromFuerBank(karte);
    const gesendet = [];
    const r = await austrittLohnMelden({ maId: "ma-bank-1", name: "MA-Bank", datum: "2026-11-30",
      istGeschlossen: async () => { if (geschlossen === "fehler") throw new Error("x"); return geschlossen; },
      senden: async (n) => { gesendet.push(n); return n; } });
    return { r, gesendet };
  };

  it("AUS (absent) : rien n'est envoyé", async () => {
    const { r, gesendet } = await lauf(false, {});
    expect(r).toBeNull();
    expect(gesendet).toHaveLength(0);
  });
  it("AN, mois ouvert : une cloche à dispo:lohn, avec le jour et le mois", async () => {
    const { gesendet } = await lauf(false, { "lohn:austritt_glocke_1130": "an" });
    expect(gesendet).toHaveLength(1);
    const n = gesendet[0];
    expect(n).toMatchObject({ an: "dispo:lohn", typ: "austritt_lohn_schluss", prioritaet: "wichtig", id: "austritt-lohn:ma-bank-1:2026-11-30" });
    expect(n.text).toContain("30.11.2026");
    expect(n.text).toContain("11.2026");
    expect(n.text).not.toMatch(/Achtung/);
    expect(n.daten).toMatchObject({ austritt: "2026-11-30", monat: "2026-11", monatGeschlossen: false });
    if (n.ziel) expect(ansichtenVon("lohn")).toContain(n.ziel.view);
  });
  it("AN, mois CLOS : l'alerte, en priorité kritisch", async () => {
    const { gesendet } = await lauf(true, { "lohn:austritt_glocke_1130": "an" });
    expect(gesendet[0].prioritaet).toBe("kritisch");
    expect(gesendet[0].text).toMatch(/Achtung: dieser Lohnmonat ist bereits abgeschlossen/);
    expect(gesendet[0].daten.monatGeschlossen).toBe(true);
  });
  it("AN, statut illisible : la cloche part et le dit", async () => {
    const { gesendet } = await lauf("fehler", { "lohn:austritt_glocke_1130": "an" });
    expect(gesendet[0].text).toMatch(/nicht lesbar/);
  });
  it("le geste « Mitarbeiter entfernen » appelle la cloche avec le jour du départ", () => {
    const src = readFileSync("src/modules/stammdaten/StammdatenSchirm.jsx", "utf8");
    expect(src).toMatch(/import \{ austrittLohnMelden \} from "\.\/austrittLohnGlocke\.js";/);
    expect(src).toMatch(/austrittLohnMelden\(\{maId:m\.id,name:m\.name\|\|null,datum:stichtag\}\)/);
  });
});

describe("② C49 · Aufgabe gelöscht — la cible suit le menu du délégant", () => {
  it("lnb (sans « ueberwachung ») : la cible est dans son menu", () => {
    const n = aufgabeGeloeschtNotif("lnb", { titel: "T", besitzerRolle: "material" });
    expect(ansichtenVon("lnb")).toContain(n.ziel.view);
    expect(n.ziel).toEqual({ view: "todos" });
  });
  it("teamleiter (avec « ueberwachung ») : comme avant", () => {
    expect(aufgabeGeloeschtNotif("teamleiter", { titel: "T" }).ziel).toEqual({ view: "ueberwachung" });
  });
});
