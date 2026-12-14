// ============================================================
//  Z1 J2 · 13.12.2026 — TABLEAU C, LIGNE 201 (M4.5) : l'aperçu d'impact sur trois formulaires de plus,
//  clé zwilling:impakt_mehr_1213 (AUS : rien rendu, rien lu).
//  ① Bett zuweisen : lits reçus, lits qui manquent dans la maison, ce qui se ferme dans la file ;
//  ② Fahrt bearbeiten : places contre équipage, qui est prévenu, véhicule ;
//  ③ Einweisung : la Schicht devient rouge sans Nachweis, heures en jeu ; nachweis_erhalten → reste libre ;
//  ④ le rendu réel (ImpaktVorschau) clé AN ; clé AUS → rien ; aucun montant ;
//  ⑤ les trois montages, chacun sur une ligne existante, sous la même porte.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { bettZuweisenImpakt, fahrtAendernImpakt, einweisungImpakt, IMPAKT_MEHR_SCHALTER } from "../impaktMehr/impaktMehr.js";
import ImpaktVorschau, { impaktSatz } from "../etape5/ImpaktVorschau.jsx";
import * as F from "../../../data/backendFlag.js";

const lies = (p) => fs.readFileSync(path.resolve(__dirname, "../../../..", p), "utf8");
afterEach(() => F._readFromFuerBank(null));
const FAELLE = [
  { id: "u1", regel: "unterkunft_fehlt", text: "Unterkunft fehlt: Muster Anna", baustelle: "Nordring", schwere: "rot" },
  { id: "f1", regel: "fahrt_nach_planaenderung", text: "Fahrt nach Planänderung", baustelle: "Nordring", tag: "2026-12-15", schwere: "orange" },
  { id: "e1", regel: "einweisung_fehlt", text: "Einweisung fehlt", baustelle: "Nordring", tag: "2026-12-15", schwere: "rot" },
];

describe("Tableau C l. 201 · les trois aperçus", () => {
  it("① Bett zuweisen : 3 personnes, 2 lits libres → 1 lit manque ; le fait « Unterkunft fehlt » se ferme", () => {
    const i = bettZuweisenImpakt({ haus: { name: "Haus Muster", freiMin: 2 }, personen: [{ name: "Muster Anna" }, { name: "Beispiel Ben" }, { name: "Probe Carla" }], baustelle: "Nordring", faelle: FAELLE });
    const z = i.optionen.find((o) => o.key === "zuweisen");
    expect(z.punkte.map((p) => [p.art, p.zahl ?? null])).toEqual([["ok", 3], ["rot", 1], ["info", null]]);
    expect(i.schliesst.map((e) => e.id)).toEqual(["u1"]);
    expect(i.rot).toBe(1);
    expect(bettZuweisenImpakt({ haus: { name: "H", freiMin: null }, personen: [{ name: "A" }] }).optionen.find((o) => o.key === "zuweisen").punkte[1].text).toBe("Freie Betten im Zeitraum nicht bekannt");
    expect(bettZuweisenImpakt({ haus: { name: "H" }, personen: [] })).toBe(null);
  });
  it("② Fahrt : 2 places pour 3 → rouge ; heure changée → les 2 Mitfahrer l'apprennent ; rien changé → « Keine Änderung »", () => {
    const fahrt = { id: "fg1", datum: "2026-12-15", baustelle: "Nordring", abfahrtZeit: "05:30", abfahrtOrt: "Depot", fahrzeugId: "v1",
      fahrer: { name: "Fahrer F" }, mitfahrer: [{ name: "Muster Anna" }, { name: "Beispiel Ben" }] };
    const i = fahrtAendernImpakt({ fahrt, neu: { ...fahrt, abfahrtZeit: "05:00", plaetze: "2", fahrzeugId: "privat" }, faelle: FAELLE });
    const s = i.optionen.find((o) => o.key === "speichern");
    expect(s.punkte.map((p) => [p.art, p.zahl ?? null])).toEqual([["info", 2], ["info", null], ["rot", 1]]);
    expect(s.punkte[0].text).toBe("Abfahrt ändert sich — die Mitfahrer erfahren es");
    expect(s.betroffen.map((b) => b.profil)).toEqual(["fahrgemeinschaft", "fuhrpark", "kraftstoff"]);
    expect(i.beruehrt.map((e) => e.id)).toEqual(["f1"]);
    expect(fahrtAendernImpakt({ fahrt, neu: { ...fahrt } }).optionen.find((o) => o.key === "speichern").punkte).toEqual([{ art: "ok", text: "Keine Änderung für die Besatzung" }]);
  });
  it("③ Einweisung : Pflicht sans Nachweis → rouge, 8 h en jeu ; Nachweis erhalten → libre", () => {
    const schicht = { baustelle: "Nordring", datum: "2026-12-15", von: "22:00", bis: "06:00" };
    const i = einweisungImpakt({ einweisung: { pflicht: false, status: "zu_tun" }, schicht, faelle: FAELLE });
    expect(i.stunden).toBe(8);
    const p = i.optionen.find((o) => o.key === "pflicht");
    expect(p).toMatchObject({ offeneStunden: 8, rot: 1, label: "Einweisung zur Pflicht machen" });
    expect(i.optionen[0].key).toBe("keine");   // rangé par effet : moins d'heures sans couverture d'abord
    expect(i.beruehrt.map((e) => e.id)).toEqual(["e1"]);
    const ok = einweisungImpakt({ einweisung: { pflicht: true, status: "nachweis_erhalten" }, schicht });
    expect(ok.optionen.find((o) => o.key === "pflicht")).toMatchObject({ offeneStunden: 0, rot: 0, label: "Pflicht bleibt" });
  });
  it("④ le rendu : clé AUS → rien ; AN → la carte « Vorschau », aucun montant", () => {
    const p = { geste: "bett_zuweisen", daten: { haus: { name: "Haus Muster", freiMin: 1 }, personen: [{ name: "Muster Anna" }, { name: "Beispiel Ben" }] }, lektionen: [] };
    F._readFromFuerBank({});
    expect(r(h(ImpaktVorschau, p))).toBe("");
    F._readFromFuerBank({ [IMPAKT_MEHR_SCHALTER]: "an" });
    const html = r(h(ImpaktVorschau, p));
    expect(html).toContain('data-geste="bett_zuweisen"');
    expect(html).toContain("Bett fehlt im Haus für den Zeitraum");
    expect(html).not.toMatch(/€|EUR/);
    expect(impaktSatz(bettZuweisenImpakt(p.daten))).toBe("3 Profile betroffen · 1 Punkt wird rot");
  });
  it("⑤ les trois montages, sur des lignes existantes, sous la même porte", () => {
    expect(lies("src/modules/unterkunft/components/UnterkunftBedarf.jsx")).toMatch(/\{darf && wahl\.length > 0 && <ImpaktVorschau geste="bett_zuweisen" /);
    expect(lies("src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx")).toMatch(/<\/div><ImpaktVorschau geste="fahrt_aendern" daten=\{\{ fahrt: f, neu: bearbeiten \}\} \/>/);
    expect(lies("src/modules/einsatzsteuerung/components/SchichtDetail.jsx")).toMatch(/\{!lesen && <ImpaktVorschau geste="einweisung" /);
  });
});
