// ============================================================
//  A.q-dette · 11.11.2026 — DETTE DU LOT J (Geld-Sicht) : les deux droits
//  d'argent `material.miete_geld` et `antraege.vorschuss_betrag_sehen` sont
//  au REGISTRE DES DROITS (src/lib/rechteKatalog.js), sans rien retirer.
//
//  Ce que ce banc exige :
//   A. REGISTRE — les deux clés sont au catalogue du code (clé, groupe,
//      libellé, phrase allemande), l'Administrator ne peut pas les perdre.
//   B. AUCUNE PERTE — chaque profil qui voit le montant AUJOURD'HUI porte le
//      droit par défaut ; rien n'est donné que personne n'a décidé.
//   C. INTERRUPTEUR AUS = AUJOURD'HUI — sans table, avec la table semée,
//      avec un catalogue serveur qui connaît le droit : l'écran répond comme
//      sur la candidate du train 30 (2a8b95bc09), profil par profil.
//   D. INSCRIPTIONS — ce que les bancs d'inventaire exigent d'un droit neuf :
//      NACH_W4 (scripts/w4/rechte-saat.mjs), une ligne `rechte_katalog` dans
//      une migration, SERVER_GEPRUEFT dès que le serveur nomme le droit
//      (banc rechte/c15/c15-e21-kennzeichnung) — et PAS avant : le registre
//      ne passe jamais devant la migration du lot J.
//
//  ÉTAT : A, B (catalogue) et D sont ROUGES tant que les patchs
//  PATCHS-ROLES/01, 02 et 03 ne sont pas appliqués ; C est vert avant et
//  doit le rester après. Données inventées, aucune base.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { rechteKatalog, standardRollen, SERVER_GEPRUEFT } from "../../lib/rechteKatalog.js";
import { setRechteZeilen, setRechteKatalog, DROLE_ZU_ROLLE } from "../../lib/rechteSpeicher.js";
import { ALLE_PROFILE } from "../../lib/roles.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { mieteGeldSicht, MIETE_GELD_ROLLEN } from "../../modules/material/miete.js";
import { vorschussBetragSichtbar } from "../../modules/antraege/logic.js";
import { NACH_W4, saatFehlt } from "../../../scripts/w4/rechte-saat.mjs";

const MIETE = "material.miete_geld";
const VORSCHUSS = "antraege.vorschuss_betrag_sehen";

// CE QUE CHAQUE PROFIL VOIT AUJOURD'HUI (mesuré sur 2a8b95bc09) :
//  · Mietmaterial : l'écran montre les montants à MIETE_GELD_ROLLEN (material/miete.js).
//  · Vorschuss d'un autre : le serveur ne livre le montant qu'aux porteurs de
//    lohn.betraege_lesen (Administrator, Geschäftsführung, Lohn — règle « *fremd »
//    de state:sonstige_antraege, 20261027040770) ; l'écran le montrerait à tous
//    sauf à l'Einsatzleitung (G40, Wilfrid 09.11). Effectif = les trois.
const HEUTE_MIETE = ["master", "chefin", "lohn", "material", "einsatzleiter"];
const HEUTE_VORSCHUSS = ["master", "chefin", "lohn"];
const PROFILE = [...ALLE_PROFILE, "mitarbeiter"];

const eintrag = (recht) => rechteKatalog().find((e) => e.recht === recht);
const sortiert = (l) => [...(l || [])].sort();
const saat = (recht, droles) => droles.map((d) => ({ rolle: DROLE_ZU_ROLLE[d], permission: recht }));
const MIG = path.join(process.cwd(), "supabase", "migrations");
const migrationenMit = (text) => fs.readdirSync(MIG).filter((f) => f.endsWith(".sql"))
  .filter((f) => fs.readFileSync(path.join(MIG, f), "utf8").includes(text));

beforeEach(() => { _readFromFuerBank(null); setRechteZeilen(null); setRechteKatalog(null); });
afterEach(() => { _readFromFuerBank(null); setRechteZeilen(null); setRechteKatalog(null); });

describe("A · les deux droits sont au registre (rechteKatalog.js)", () => {
  for (const [recht, gruppe] of [[MIETE, "Material"], [VORSCHUSS, "Kommunikation"]]) {
    it(`${recht} : clé, groupe, libellé, phrase`, () => {
      const e = eintrag(recht);
      expect(e, recht + " manque au catalogue du code").toBeTruthy();
      expect(e.art).toBe("sonder");
      expect(e.gruppe).toBe(gruppe);
      expect(rechteKatalog().some((x) => x.recht !== recht && x.gruppe === gruppe), "groupe déjà connu de l'écran").toBe(true);
      expect(String(e.label || "").length).toBeGreaterThan(8);
      expect(String(e.erklaerung || "").length).toBeGreaterThan(40);
      expect(e.unentziehbar, "l'Administrator ne perd pas le droit").toEqual(["master"]);
    });
  }
  it("la phrase du Vorschuss dit les deux limites : le sien toujours, l'Einsatzleitung jamais", () => {
    const t = String((eintrag(VORSCHUSS) || {}).erklaerung || "");
    expect(t).toMatch(/eigenen/i);
    expect(t).toMatch(/Einsatzleitung/);
  });
  it("une seule ligne par clé", () => {
    for (const r of [MIETE, VORSCHUSS]) expect(rechteKatalog().filter((e) => e.recht === r).length, r).toBe(1);
  });
});

describe("B · aucune perte : qui voit le montant aujourd'hui porte le droit par défaut", () => {
  it("la liste d'aujourd'hui du Mietmaterial n'a pas bougé", () => {
    expect(sortiert(MIETE_GELD_ROLLEN)).toEqual(sortiert(HEUTE_MIETE));
  });
  it(`${MIETE} : standard = exactement les profils d'aujourd'hui`, () => {
    const std = standardRollen(MIETE);
    for (const d of HEUTE_MIETE) expect((std || []).includes(d), d + " perdrait les montants du Mietmaterial").toBe(true);
    expect(sortiert(std), "rien n'est donné que personne n'a décidé").toEqual(sortiert(HEUTE_MIETE));
  });
  it(`${VORSCHUSS} : standard = exactement les profils d'aujourd'hui, jamais l'Einsatzleitung`, () => {
    const std = standardRollen(VORSCHUSS);
    for (const d of HEUTE_VORSCHUSS) expect((std || []).includes(d), d + " perdrait le montant du Vorschuss").toBe(true);
    expect((std || []).includes("einsatzleiter"), "G40").toBe(false);
    expect(sortiert(std)).toEqual(sortiert(HEUTE_VORSCHUSS));
  });
});

describe("C · interrupteur AUS = aujourd'hui, profil par profil", () => {
  const vorschussHeute = (d) => d !== "einsatzleiter";
  const welten = {
    "sans table": () => {},
    "table lue, droit pas encore semé": () => setRechteZeilen([{ rolle: "teamleiter", permission: "plan.select" }]),
    "table semée à parité": () => setRechteZeilen([...saat(MIETE, HEUTE_MIETE), ...saat(VORSCHUSS, HEUTE_VORSCHUSS)]),
    "table semée + catalogue serveur": () => {
      setRechteZeilen([...saat(MIETE, HEUTE_MIETE), ...saat(VORSCHUSS, HEUTE_VORSCHUSS)]);
      setRechteKatalog([MIETE, VORSCHUSS]);
    },
  };
  for (const [name, stellen] of Object.entries(welten)) {
    it(`Vorschuss, ${name} : tous voient le montant livré, sauf l'Einsatzleitung`, () => {
      stellen();
      for (const k of [null, {}, { "geld_sicht.vorschuss": "aus" }, { "geld_sicht.material": "ein" }]) {
        _readFromFuerBank(k);
        for (const d of PROFILE) expect(vorschussBetragSichtbar(d), `${d} · ${JSON.stringify(k)}`).toBe(vorschussHeute(d));
      }
    });
    it(`Mietmaterial, ${name} : les cinq profils d'aujourd'hui, personne d'autre`, () => {
      stellen();
      for (const d of PROFILE) expect(mieteGeldSicht(d), d).toBe(HEUTE_MIETE.includes(d));
    });
  }
  it("AUS : le droit du Vorschuss retiré à tous dans la table ne change rien à l'écran", () => {
    setRechteZeilen([{ rolle: "teamleiter", permission: "plan.select" }]);
    setRechteKatalog([VORSCHUSS]);   // le serveur connaît le droit, aucune ligne : « personne »
    for (const d of PROFILE) expect(vorschussBetragSichtbar(d), d).toBe(vorschussHeute(d));
  });
});

describe("D · les inscriptions d'un droit neuf", () => {
  it("NACH_W4 (scripts/w4/rechte-saat.mjs) : semés après la W4 par leur migration", () => {
    for (const r of [MIETE, VORSCHUSS]) expect(NACH_W4.has(r), r).toBe(true);
  });
  it("une migration porte la ligne rechte_katalog de chaque droit", () => {
    expect(saatFehlt([{ recht: MIETE }, { recht: VORSCHUSS }])).toEqual([]);
  });
  it("SERVER_GEPRUEFT les nomme si et seulement si une migration du serveur les nomme (jamais le registre avant la migration)", () => {
    for (const r of [MIETE, VORSCHUSS]) {
      const serverNennt = migrationenMit(r).length > 0;
      expect(SERVER_GEPRUEFT.includes(r), `${r} · migrations : ${migrationenMit(r).join(", ") || "aucune"}`).toBe(serverNennt);
      expect(!!eintrag(r), `${r} : catalogue du code et migration vont ENSEMBLE`).toBe(serverNennt);
    }
  });
});
