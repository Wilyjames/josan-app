// C2-BESOINS (compte 2) — concept 13.3 : la table maxAlter (F6) passée à quellenZeit par QuellenBand, clé AUS = {}.
// TZ=UTC et TZ=Europe/Berlin.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { V2_MAXALTER_SCHALTER, v2MaxAlterAn, maxAlterFuer, MAX_ALTER } from "../maxAlter.js";
import { quellenZeit } from "../quellenZeit.js";
import { QUELLEN } from "../quellen.js";
import TABELLE from "../../../../../docs/v2-1216/quellen/maxalter.gen.json";

afterEach(() => schalterLeserSetzen(null));
const karte = (k) => schalterLeserSetzen(() => k);
const L = { darf: { plan: true, buero: true } };
const a = { stand: QUELLEN.map(({ name }) => ({ quelle: name, stand: "gelesen" })) };
const T0 = 29_000_000;
const zeiten = { weeks: T0, sd: T0, verf: T0, antraege: T0, qualis: T0, week: T0, fuhrpark: T0, material: T0, unterkuenfte: T0, katalog: T0 };

describe("concept 13.3 — maxAlter dans le bandeau des sources", () => {
  it("clé AUS, absente, autre valeur, lecteur qui lève : {} (l'argument d'avant)", () => {
    for (const k of [{}, { [V2_MAXALTER_SCHALTER]: "aus" }, { [V2_MAXALTER_SCHALTER]: "AN" }]) { karte(k); expect(v2MaxAlterAn()).toBe(false); expect(maxAlterFuer()).toEqual({}); }
    schalterLeserSetzen(() => { throw new Error("x"); }); expect(maxAlterFuer()).toEqual({});
  });
  it("clé AUS : quellenZeit rend à l'octet ce qu'il rendait sans maxAlter, même 30 jours plus tard", () => {
    const ohne = quellenZeit(a, { zeiten, L, jetzt: T0 + 43200 });
    const mit = quellenZeit(a, { zeiten, L, jetzt: T0 + 43200, maxAlter: maxAlterFuer() });
    expect(JSON.stringify(mit)).toBe(JSON.stringify(ohne));
    expect(mit.gueltigkeit).toMatch(/nicht festgelegt/);
  });
  it("clé AN : la table générée, telle quelle ; une source au-delà de son maxAlter devient « veraltet »", () => {
    karte({ [V2_MAXALTER_SCHALTER]: "an" });
    expect(maxAlterFuer()).toBe(MAX_ALTER);
    expect(MAX_ALTER).toEqual(TABELLE.maxAlter);
    const z = quellenZeit(a, { zeiten, L, jetzt: T0 + 1441, maxAlter: maxAlterFuer() });
    expect(z.gueltigkeit).toBeNull();
    expect(z.zeilen.find((r) => r.quelle === "Wochenplan").zustand).toBe("veraltet");
  });
  it("QuellenBand complète sa ligne existante (aucune ligne ajoutée) et passe maxAlterFuer()", () => {
    const src = readFileSync("src/modules/v2/anschluss/QuellenBand.jsx", "utf8");
    expect(src).toMatch(/const mA = maxAlterFuer\(\), z = useMemo\(\(\) => quellenZeit\(q\.a, \{ zeiten: appStandZeiten\(\), weeks: stand \? stand\.weeks : null, von: q\.von, L, maxAlter: mA \}\), \[q, stand, L, mA\]\)/);   // I22 : dans les dépendances
    expect(src.split("\n").filter((l) => l.length).length).toBe(100);   // réépinglé I145 sur la tête 5943522338 (QuellenBand réécrit par #137 et QUELLEN) : la ligne maxAlter n'en ajoute aucune
  });
});
