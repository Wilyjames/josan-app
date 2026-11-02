// ============================================================
//  03.09.2026 — Q15, LA MOITIÉ QUI RESTAIT (territoire « lohn-schirm-q15 »).
//
//  LE FAIT. L'Einsatzleitung voit les montants STOCKÉS du suivi (Q16, ce
//  matin), mais les montants DÉRIVÉS de la ventilation du Büro-Tab restaient
//  « — ». Ils se calculent DANS LE NAVIGATEUR à partir du barème
//  (`rateFor` → `sd.loehne`) et, depuis Q15 (migration 20260903091000,
//  permission neuve `lohnsatz.select`), la RLS ne lui rend plus une seule
//  ligne de `state:lohnsaetze` : `rateFor` rend 0, `betragZeigen` écrit
//  « — ». Un suivi de mois sans un euro.
//
//  LA DÉCISION. On ne recalcule PAS la paie ailleurs — l'argent n'a qu'une
//  autorité, lohn/logic.js, et surtout pas une seconde en SQL. Le montant
//  dérivé se LIT, pour un profil sans `lohnsatz.select`, sur la PHOTO DE
//  CLÔTURE du mois (abschluss/logic.js#schnappschuss). Ce n'est pas un
//  calcul : c'est une valeur figée au moment de fermer, relue telle quelle.
//  Un mois PAS ENCORE CLOS n'a pas de photo — « — » reste, et la phrase
//  « Erst nach Monatsabschluss sichtbar » le dit franchement.
//
//  CE QUE CE BANC ÉPINGLE :
//   ① la photo porte désormais la ligne de CHAQUE homme, pas seulement les
//      totaux — et elle la porte aux MÊMES règles (Q49 pour le brut, n°240
//      pour retenues/versé, Q11 pour la ligne sans Einsatz) ;
//   ② l'écran la lit, et ne la lit que si le mois est VRAIMENT clos ;
//   ③ ce qu'on ne fabrique pas : aucun recalcul, et la photo du CHANTIER ne
//      fabrique aucune colonne bureau (03.09, K-1675 : le verrou du bureau
//      prend désormais SA photo — deux verrous, deux photos, jamais l'une
//      pour l'autre ; banc `agenten-buero-foto-k1675.test.js`) ;
//   ④ le commentaire des l.99-102 ne dit plus `lohn.select` là où c'est
//      `lohnsatz.select` — la faute que Q23 avait rendue fausse.
// ============================================================
import { describe, it, expect } from "vitest";
import { bisMarke } from "../../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { schnappschuss } from "../../abschluss/logic.js";
import { darfLohnsaetze } from "../../../lib/lohnsaetze.js";

const VUE = readFileSync(new URL("../components/BueroTab.jsx", import.meta.url), "utf8");
const PHRASE = "Erst nach Monatsabschluss sichtbar";

// Un mois de paie tel que `mitAbzuegen` le rend : deux hommes, l'un avec
// Einsätze, l'autre entré par la SEULE retenue (Q11) — donc sans `maId`.
const LOHN_RES = {
  monat: "2026-08",
  rows: [
    { name: "Anna Berger", maId: "ma-1", netMin: 450, brutto: 202.51, bruttoGerundet: 203,
      abzuege: 50, auszahlung: 152.51 },
    { name: "Max Mustermann", maId: null, netMin: 0, brutto: 0, bruttoGerundet: 0,
      abzuege: 300, auszahlung: -300, ohneEinsatz: true },
  ],
  summe: { mitarbeiter: 2, count: 3, netMin: 450, grund: 180, zuschlagSum: 22.51,
    brutto: 202.51, bruttoGerundet: 203, abzuege: 350, auszahlung: -147.49 },
};

describe("① la photo du mois porte la ligne de chaque homme", () => {
  it("jeMitarbeiter existe et compte autant de lignes que le calcul", () => {
    const foto = schnappschuss({ monat: "2026-08", lohnRes: LOHN_RES });
    expect(Array.isArray(foto.lohn.jeMitarbeiter)).toBe(true);
    expect(foto.lohn.jeMitarbeiter).toHaveLength(2);
    expect(foto.lohn.jeMitarbeiter.map((z) => z.name))
      .toEqual(["Anna Berger", "Max Mustermann"]);
  });

  it("le brut de la ligne suit Q49 : l'EXACT, jamais l'arrondi d'affichage", () => {
    const foto = schnappschuss({ monat: "2026-08", lohnRes: LOHN_RES });
    // 202,51 photographié à 203,00 était le défaut de Q49 au niveau du TOTAL.
    // La ligne ne le refait pas — sinon l'écran du suivi lirait un faux euro.
    expect(foto.lohn.jeMitarbeiter[0].brutto).toBe(202.51);
    expect(foto.lohn.brutto).toBe(202.51);
  });

  it("le brut se replie sur l'arrondi À DÉFAUT d'exact — un chiffre vaut mieux qu'un trou", () => {
    const foto = schnappschuss({ monat: "2026-08", lohnRes: {
      rows: [{ name: "Nur gerundet", maId: "ma-9", bruttoGerundet: 203 }], summe: {},
    } });
    expect(foto.lohn.jeMitarbeiter[0].brutto).toBe(203);
  });

  it("retenues et versé restent NULL sur un calcul nu (n°240) — on n'invente pas un versé", () => {
    const nu = { rows: [{ name: "Anna Berger", maId: "ma-1", brutto: 100 }], summe: { brutto: 100 } };
    const z = schnappschuss({ monat: "2026-08", lohnRes: nu }).lohn.jeMitarbeiter[0];
    expect(z.brutto).toBe(100);
    expect(z.abzuege).toBeNull();
    expect(z.auszahlung).toBeNull();
  });

  it("la ligne SANS Einsatz (Q11) garde son nom et son maId null — le nom est sa seule clé", () => {
    const z = schnappschuss({ monat: "2026-08", lohnRes: LOHN_RES }).lohn.jeMitarbeiter[1];
    expect(z.maId).toBeNull();
    expect(z.name).toBe("Max Mustermann");
    expect(z.brutto).toBe(0);
    expect(z.auszahlung).toBe(-300);
  });

  it("une photo sans calcul de paie n'invente aucune ligne", () => {
    const foto = schnappschuss({ monat: "2026-08" });
    expect(foto.lohn.jeMitarbeiter).toEqual([]);
    // Et le total garde la règle des 245 : brut ABSENT = inconnu, pas zéro.
    expect(foto.lohn.brutto).toBeNull();
  });
});

describe("② l'écran lit la photo, et seulement quand le mois est clos", () => {
  it("le Büro-Tab charge le Monatsabschluss du mois affiché", () => {
    expect(VUE).toContain("abschlussRepository");
    expect(VUE).toMatch(/queryKey:\s*\["abschluss",\s*monat\]/);
    expect(VUE).toMatch(/abschlussRepository\.fuerMonat\(monat\)/);
  });

  it("un mois ROUVERT n'a plus de vérité figée : la photo n'est lue que geschlossen", () => {
    expect(VUE).toMatch(/status\s*===\s*"geschlossen"\s*&&\s*ab\.schnappschuss/);
  });

  it("la ligne se retrouve par maId D'ABORD, par le nom ensuite (Q11 n'a pas de maId)", () => {
    expect(VUE).toContain("jeMitarbeiter");
    expect(VUE).toMatch(/fotoJe\.get\("id:"/);
    expect(VUE).toMatch(/fotoJe\.get\("na:"/);
    // La règle, rejouée : deux lignes photographiées, l'une sans identifiant.
    const je = schnappschuss({ monat: "2026-08", lohnRes: LOHN_RES }).lohn.jeMitarbeiter;
    const m = new Map();
    for (const z of je) {
      if (z.maId) m.set("id:" + z.maId, z);
      const n = String(z.name || "").trim().toLowerCase();
      if (n && !m.has("na:" + n)) m.set("na:" + n, z);
    }
    expect(m.get("id:ma-1").brutto).toBe(202.51);
    expect(m.get("na:max mustermann").brutto).toBe(0);
    expect(m.has("id:")).toBe(false);   // un maId vide n'ouvre aucune porte
  });

  it("le montant venu de la photo est MARQUÉ — jamais confondu avec celui d'aujourd'hui", () => {
    expect(VUE).toContain("AUS_DER_FOTO");
    expect(VUE).toContain("📷");
    expect(VUE).toMatch(/bstFoto\s*!=\s*null/);
  });
});

describe("③ ce qu'on ne fabrique pas", () => {
  it("aucun second moteur de paie : pas de barème relu dans l'écran", () => {
    // Le seul chemin vers un euro reste `berechneLohnMonat` / `bueroLohnMonat`
    // et, à défaut, la photo. Le barème n'est ni importé ni appelé ici — il
    // n'est NOMMÉ que dans les commentaires qui racontent pourquoi.
    expect(VUE).not.toMatch(/import\s*\{[^}]*rateFor/);
    expect(VUE).not.toMatch(/[^`\w]rateFor\(/);
    expect(VUE).not.toMatch(/[^`]sd\.loehne\b/);
  });

  it("le mois pas clos garde « — » et DIT pourquoi, en clair et par tt()", () => {
    expect(VUE).toContain(`tt("${PHRASE}")`);
    expect(VUE).toContain("NUR_NACH_ABSCHLUSS");
    // En clair dans le panneau, pas seulement en infobulle (doctrine n°392 :
    // une infobulle ne se survole pas au doigt).
    // 03.09.2026 (K-1675) : DEUX photos nourrissent ce tableau depuis que le
    // verrou du bureau prend la sienne — la ligne « 📷 » s'affiche dès que
    // l'une des deux existe, et « ℹ Erst nach Monatsabschluss » tant qu'aucune.
    expect(VUE).toMatch(/hint">\{\(foto \|\| bFoto\) \?/);
  });

  // 03.09.2026 (K-1675) — CETTE ATTENTE EST RETOURNÉE, ET C'EST UNE
  // RÉPARATION, PAS UN RENONCEMENT. Elle disait : « la colonne Büro n'a pas
  // de photo, et le tiret le dit au lieu d'en inventer une », et elle gelait
  // la MOITIÉ du défaut de Q15 — un mois de bureau définitivement clos
  // restait sans un euro pour l'Einsatzleitung. `buero.js#monatSchliessen`
  // prend désormais SA photo. Ce qui ne bouge pas : la photo du
  // Monatsabschluss reste celle du CHANTIER seul — elle ne fabrique aucune
  // colonne « buero », les deux calculs ne se mélangent jamais (cahier §6).
  it("la photo du CHANTIER n'invente aucune colonne bureau — deux calculs, deux photos", () => {
    const foto = schnappschuss({ monat: "2026-08", lohnRes: LOHN_RES });
    expect(foto.lohn.jeMitarbeiter.some((z) => "buero" in z)).toBe(false);
    // Et l'écran ne va JAMAIS chercher l'euro du bureau dans la photo du
    // chantier : chaque colonne lit sa propre source.
    expect(VUE).toContain("bueroFotoBetrag");
    expect(VUE).toMatch(/const bueroFoto = bueroOk \? null : bueroFotoBetrag\(z\);/);
    expect(VUE).toMatch(/bFotoJe\s*=\s*useMemo/);
  });

  it("le garde du n°392 survit intact — un euro NUL sans droit reste « — »", () => {
    expect(VUE).toMatch(/betragZeigen\s*=\s*\(betrag,\s*stunden\)\s*=>\s*saetzeLesbar/);
    expect(VUE).toMatch(/saetzeLesbar\s*=\s*!drole\s*\|\|\s*darfLohnsaetze\(drole\)/);
  });
});

describe("④ le commentaire des l.99-102 ne ment plus sur la permission", () => {
  it("`darfLohnsaetze` coïncide avec lohnsatz.select, pas avec lohn.select", () => {
    const i = VUE.indexOf("LE DRAPEAU SE LIT AU RÔLE");
    expect(i, "le bloc du n°392 est toujours là").toBeGreaterThan(-1);
    const bloc = bisMarke(VUE, i, "\n\n");
    expect(bloc).toContain("lohnsatz.select");
    // L'ancienne phrase ne s'efface pas : elle est CITÉE et démentie, pour que
    // personne ne la réécrive de bonne foi dans six mois.
    expect(bloc).toContain("CORRECTION DE CE COMMENTAIRE");
    expect(bloc).toMatch(/C'est FAUX/);
    // Et la migration est nommée, pour qu'on retrouve la décision.
    expect(bloc).toContain("20260903091000");
  });

  it("les trois profils du barème sont bien ceux que le garde laisse passer", () => {
    for (const r of ["master", "chefin", "lohn"]) expect(darfLohnsaetze(r)).toBe(true);
    // L'Einsatzleitung a le SUIVI (lohn.select, Q23) et PAS les taux (Q15).
    expect(darfLohnsaetze("einsatzleiter")).toBe(false);
  });
});
