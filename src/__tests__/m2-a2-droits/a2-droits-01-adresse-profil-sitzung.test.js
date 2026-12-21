// ============================================================
//  M2.a2-droits (13.11.2026) — FAUTE-A2-droits-01, banc VERT de la correction.
//  SANS vi.mock sur hatRecht : la vraie table vivante (rechteSpeicher), le vrai
//  hatRecht, le vrai profil de session (verlaufAkteur). adresseNurRechtGesperrt
//  juge le profil de la cascade (drole déclaré, sinon celui de la session).
//  Sous AUS : rien ne change (L-REFUS-6, « mot pour mot »). Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { setRechteZeilen, setRechteKatalog } from "../../lib/rechteSpeicher.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { adresseNurRechtGesperrt } from "../../lib/baustelleCascade.js";

const RECHT = "baustellen.adresse_bearbeiten";
const EIN = { "stammdaten.adresse_nur_recht": "ein" };
const AUS = {};

describe("FAUTE-A2-droits-01 — la porte de l'adresse juge le profil de la session", () => {
  beforeEach(() => {
    setRechteKatalog([RECHT]);
    setRechteZeilen([{ rolle: "administrator", permission: RECHT }, { rolle: "verwaltung", permission: RECHT }]);
  });
  afterEach(() => { setVerlaufAkteur(null); setRechteZeilen([]); setRechteKatalog(null); });

  it("① EIN, session Administrator (porte le droit) : pas de verrou, l'adresse part", () => {
    setVerlaufAkteur({ name: "Test", drole: "master" });
    expect(adresseNurRechtGesperrt({ karte: EIN })).toBe(false);
  });
  it("② EIN, session Einsatzleitung (sans le droit) : verrou, l'adresse reste", () => {
    setVerlaufAkteur({ name: "Test", drole: "einsatzleiter" });
    expect(adresseNurRechtGesperrt({ karte: EIN })).toBe(true);
  });
  it("③ EIN, le rôle DÉCLARÉ par la cascade passe avant celui de la session", () => {
    setVerlaufAkteur({ name: "Test", drole: "einsatzleiter" });
    expect(adresseNurRechtGesperrt({ karte: EIN, drole: "verwaltung" })).toBe(false);
    setVerlaufAkteur({ name: "Test", drole: "master" });
    expect(adresseNurRechtGesperrt({ karte: EIN, drole: "einsatzleiter" })).toBe(true);
  });
  it("④ EIN, aucun profil connu : pas de droit, l'adresse reste", () => {
    expect(adresseNurRechtGesperrt({ karte: EIN })).toBe(true);
  });
  it("⑤ AUS : jamais de verrou, avec ou sans profil, avec ou sans droit (comme avant)", () => {
    expect(adresseNurRechtGesperrt({ karte: AUS })).toBe(false);
    setVerlaufAkteur({ name: "Test", drole: "einsatzleiter" });
    expect(adresseNurRechtGesperrt({ karte: AUS })).toBe(false);
    expect(adresseNurRechtGesperrt({ karte: { "stammdaten.adresse_nur_recht": "an" }, drole: "einsatzleiter" })).toBe(false);
  });
  it("⑥ `darf` donné garde la priorité (bancs l-refus-6 inchangés)", () => {
    setVerlaufAkteur({ name: "Test", drole: "master" });
    expect(adresseNurRechtGesperrt({ karte: EIN, darf: false })).toBe(true);
    expect(adresseNurRechtGesperrt({ karte: EIN, darf: true, drole: "einsatzleiter" })).toBe(false);
  });
  it("⑦ la cascade passe son profil à la porte, et plus aucun hatRecht à 1 argument dans le module", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/lib/baustelleCascade.js"), "utf8");
    expect(src).toMatch(/const adresseBehalten = adresseNurRechtGesperrt\(\{ drole \}\);/);
    expect(src).not.toMatch(/hatRecht\("baustellen\.adresse_bearbeiten"\)/);
  });
});
