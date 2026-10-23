// ============================================================
//  R11 · A12 (LE TEMPS) — LA RÉPARATION DU 03.09.2026, PROUVÉE.
//
//  CE QUI A ÉTÉ MESURÉ ET NON RÉPARÉ À 15 H (dossier R11, VII, A12) :
//   « NICHT GESPIELT : le fuseau de Berlin lui-même (étalon n°252).
//     `baustelleEnde` fixe 23:59 avec `setHours` dans le fuseau du RUNTIME
//     et non dans `BERLIN_TZ` (src/lib/dates.js), et le seuil des 7 jours
//     est un `RADAR_TAGE * 86400000` en millisecondes qui ignore les
//     journées de 23 h et 25 h des bascules d'heure d'été. Le prouver
//     demande de piloter `TZ` du process de test ; ce tick ne l'a pas fait
//     et n'invente pas un vert. »
//
//  CE BANC LE FAIT. Il pilote `process.env.TZ` (Node relit le fuseau à
//  chaque changement — vérifié par une assertion, sinon le cas se déclare
//  au lieu de mentir), et il joue les DEUX bascules de 2026 :
//   · 25.10.2026, 03:00 → 02:00 — la journée de 25 heures ;
//   · 29.03.2026, 02:00 → 03:00 — la journée de 23 heures.
//
//  LA RÈGLE POSÉE : `src/lib/dates.js` est l'AUTORITÉ des jours ; le module
//  lui prend `BERLIN_TZ` et ne réécrit pas la constante. L'arithmétique de
//  jours DANS ce fuseau manque encore à dates.js — elle vit pour l'instant
//  en un seul endroit du module (`berlinPlusTage` / `berlinTagEnde` /
//  `aelterAlsTage`) et part dans `offen` avec sa signature.
//
//  CE QUI NE BOUGE PAS : la frontière « älter als 7 Tage » reste celle que
//  la maison mesure déjà au n°305 ⑤ — sept jours pile ne sont pas « plus
//  vieux que sept jours », une milliseconde plus tôt oui. On ne compare pas
//  des numéros de jour : on avance la sortie de sept jours CALENDAIRES de
//  Berlin, à la même heure au mur, et on regarde si c'est déjà passé.
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";
// La maison importe `process` explicitement quand un banc pilote le fuseau
// (cf. `src/lib/__tests__/n252-welcher-tag-ist-heute.test.js`).
import process from "node:process";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { MATERIAL_KEY } from "../repository.js";
import {
  offeneRueckgaben, baustelleEnde, planDraussenVorwochen,
  berlinPlusTage, aelterAlsTage, RADAR_TAGE, RUECKGABE_GRUND,
} from "../logic.js";

const ID = "p-r11a12-kegel";
const BAU = "P-R11A12-BAU";
const TZ_ANFANG = process.env.TZ;
const LOGIC_QUELLE = readFileSync(new URL("../logic.js", import.meta.url), "utf8");
/** Le CODE seul, commentaires ôtés : ce fichier explique longuement ses
 *  défauts passés, et un garde de source qui lirait les explications
 *  rougirait sur la description du défaut au lieu du défaut. */
const LOGIC_CODE = LOGIC_QUELLE.split("\n")
  .filter((l) => !/^\s*(\/\/|\/\*|\*)/.test(l))
  .map((l) => l.replace(/\/\/.*$/, ""))
  .join("\n");

// Les deux nuits de bascule de 2026, en heure de Berlin.
const WINTER = { sortie7: "2026-10-22T06:00:00.000Z",   // 22.10 08:00 CEST
  sortie8: "2026-10-21T06:00:00.000Z",                  // 21.10 08:00 CEST
  jetzt: new Date("2026-10-29T07:00:00.000Z") };        // 29.10 08:00 CET
const SOMMER = { sortie7: "2026-03-25T07:00:00.000Z",   // 25.03 08:00 CET
  sortie8: "2026-03-24T07:00:00.000Z",                  // 24.03 08:00 CET
  jetzt: new Date("2026-04-01T06:00:00.000Z") };        // 01.04 08:00 CEST

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  MEM[MATERIAL_KEY] = {
    inventar: [{ id: ID, name: "P-R11A12 Leitkegel", kategorie: "absperrung",
      einheit: "Stück", bestand: 20, mindest: 0, preis: 12.5 }],
    bewegungen: [], rueckgaben: [], audit: [], vorschlagEntscheidungen: {},
  };
});
afterAll(() => { process.env.TZ = TZ_ANFANG; });

const inv = () => MEM[MATERIAL_KEY].inventar;
const bew = () => MEM[MATERIAL_KEY].bewegungen;
/** Une sortie à un instant NOMMÉ — les sept jours se vivent, ils ne se
 *  fabriquent pas : on ne feint aucune horloge, on date le mouvement. */
const ausgabeAm = (ts, menge = 3, baustelle = BAU) => {
  bew().push({ id: "b-" + ts + "-" + baustelle, artikelId: ID, typ: "ausgabe",
    menge, baustelle, wer: "Lager", empfaenger: "Alex Nguefack",
    empfaengerId: "alex-nguefack", einheitNr: null, uebergabeArt: "direkt",
    zustand: "einsatzbereit", ts });
};
const radar = (jetzt, weeks = []) => offeneRueckgaben(inv(), bew(), weeks, jetzt, [])[0];

describe("R11 A12 ① — la nuit de 25 heures ne vole pas un jour au chantier", () => {
  it("un Einsatz qui traverse le passage à l'heure d'hiver garde ses 7 jours calendaires à Berlin", () => {
    ausgabeAm(WINTER.sortie7);
    const o = radar(WINTER.jetzt);
    expect(o.menge).toBe(3);

    // LA MESURE DU DÉFAUT, écrite noir sur blanc : entre les deux instants il
    // s'est écoulé 169 heures — SEPT jours calendaires de Berlin, dont un de
    // 25 heures. L'ancien seuil (`RADAR_TAGE * 86400000`) comparait ces
    // 169 heures à 168 et tirait.
    const ecoule = WINTER.jetzt.getTime() - new Date(WINTER.sortie7).getTime();
    expect(ecoule / 3600000, "169 heures pour sept jours de calendrier").toBe(169);
    expect(ecoule > RADAR_TAGE * 86400000, "l'ancienne arithmétique disait « trop vieux »").toBe(true);

    // LA RÉPARATION : sept jours de calendrier ne sont pas PLUS VIEUX que
    // sept jours. Le cône est encore dans son délai, le 29 au matin.
    expect(o.zuLangeDraussen, "sept jours pile, même après la bascule").toBe(false);
    expect(o.ueberfaellig).toBe(false);
    expect(o.grund).toBe(null);
  });

  it("…et le HUITIÈME jour tire, lui — la règle n'est pas devenue plus molle", () => {
    ausgabeAm(WINTER.sortie8);
    const o = radar(WINTER.jetzt);
    expect(o.zuLangeDraussen, "huit jours calendaires : le radar tire").toBe(true);
    expect(o.grund).toBe(RUECKGABE_GRUND.alter);
  });

  it("la frontière reste à la milliseconde (n°305 ⑤), bascule comprise", () => {
    // Une seconde APRÈS le septième jour révolu : le radar tire.
    const juste = new Date(WINTER.jetzt.getTime() + 1000);
    ausgabeAm(WINTER.sortie7);
    expect(radar(WINTER.jetzt).zuLangeDraussen, "à l'instant pile : non").toBe(false);
    expect(radar(juste).zuLangeDraussen, "une seconde plus tard : oui").toBe(true);
  });
});

describe("R11 A12 ② — la nuit de 23 heures ne rend pas le radar sourd", () => {
  it("le passage à l'heure d'été faisait tirer un jour TROP TARD : huit jours calendaires tirent", () => {
    ausgabeAm(SOMMER.sortie8);
    const ecoule = SOMMER.jetzt.getTime() - new Date(SOMMER.sortie8).getTime();
    expect(ecoule / 3600000, "191 heures pour huit jours de calendrier").toBe(191);
    expect(ecoule > RADAR_TAGE * 86400000, "l'ancienne arithmétique disait déjà « trop vieux »").toBe(true);
    expect(radar(SOMMER.jetzt).zuLangeDraussen).toBe(true);
  });

  it("sept jours calendaires au printemps ne tirent pas davantage", () => {
    ausgabeAm(SOMMER.sortie7);
    const ecoule = SOMMER.jetzt.getTime() - new Date(SOMMER.sortie7).getTime();
    expect(ecoule / 3600000, "167 heures — la journée de 23 h").toBe(167);
    expect(radar(SOMMER.jetzt).zuLangeDraussen).toBe(false);
  });
});

describe("R11 A12 ③ — la fin de l'Einsatz est 23:59:59 À BERLIN, jamais dans le fuseau du lecteur", () => {
  const weeks = [{ monday: "2026-08-31", blocks: [{ titles: [BAU],
    days: [{ uhrzeit: "07:00" }, { uhrzeit: "07:00" }, null, null, null, null, null] }] }];
  // 01.09.2026 23:59:59 heure de Berlin (CEST, UTC+2) = 21:59:59 UTC.
  const ATTENDU = "2026-09-01T21:59:59.000Z";

  it("le même instant sous QUATRE fuseaux de runtime — c'est l'entreprise qui décide, pas le navigateur", () => {
    const vus = [];
    for (const tz of ["Europe/Berlin", "UTC", "Asia/Tokyo", "Pacific/Auckland"]) {
      process.env.TZ = tz;
      expect(Intl.DateTimeFormat().resolvedOptions().timeZone,
        "Node doit vraiment relire TZ, sinon ce banc ne prouve rien").toBe(tz);
      vus.push(baustelleEnde(weeks, BAU).toISOString());
    }
    process.env.TZ = TZ_ANFANG;
    expect(new Set(vus).size, "un seul instant pour les quatre fuseaux").toBe(1);
    expect(vus[0]).toBe(ATTENDU);
  });

  it("l'ANCIENNE formule (`setHours` du runtime), elle, changeait de réponse avec le fuseau", () => {
    // La contre-épreuve : on rejoue à la main ce que le code faisait avant.
    const alt = (tz) => {
      process.env.TZ = tz;
      const d = new Date("2026-09-01T00:00:00.000Z");
      d.setHours(23, 59, 59, 0);
      return d.toISOString();
    };
    const berlin = alt("Europe/Berlin"), tokyo = alt("Asia/Tokyo");
    process.env.TZ = TZ_ANFANG;
    expect(berlin, "à Berlin l'ancienne formule tombait juste").toBe(ATTENDU);
    expect(tokyo, "…et ailleurs, non : c'est le défaut mesuré").not.toBe(ATTENDU);
  });

  it("conséquence métier : pendant la Schicht du dernier jour, rien n'est überfällig — où qu'on lise", () => {
    ausgabeAm("2026-09-01T04:00:00.000Z", 3);
    const morgens = new Date("2026-09-01T06:00:00.000Z");   // 08:00 à Berlin
    for (const tz of ["Europe/Berlin", "Pacific/Auckland"]) {
      process.env.TZ = tz;
      const o = offeneRueckgaben(inv(), bew(), weeks, morgens, [])[0];
      expect(o.einsatzVorbei, `l'équipe travaille encore (${tz})`).toBe(false);
      expect(o.ueberfaellig).toBe(false);
    }
    process.env.TZ = TZ_ANFANG;
    // Et le lendemain matin, l'Einsatz est bien fini.
    const danach = new Date("2026-09-02T06:00:00.000Z");
    expect(offeneRueckgaben(inv(), bew(), weeks, danach, [])[0].einsatzVorbei).toBe(true);
  });
});

describe("R11 A12 ④ — l'autre radar (le plan) compte les mêmes jours", () => {
  it("`planDraussenVorwochen` ne compte plus en millisecondes fixes non plus", () => {
    // Lundi 19.10.2026 : la semaine planifiée traverse la bascule du 25.10.
    const bestand = [{ name: "Absperrgitter", status: "auf Baustelle",
      monday: new Date("2026-10-19T00:00:00.000Z") }];
    // 7 jours calendaires plus tard, à l'heure près : pas encore « vorwochen ».
    expect(planDraussenVorwochen(bestand, berlinPlusTage(bestand[0].monday, 7))).toEqual([]);
    // Une seconde plus tard : oui.
    const apres = new Date(berlinPlusTage(bestand[0].monday, 7).getTime() + 1000);
    expect(planDraussenVorwochen(bestand, apres)).toHaveLength(1);
    // Et l'ancienne borne en millisecondes tombait une heure trop tôt.
    expect(berlinPlusTage(bestand[0].monday, 7).getTime()
      - (bestand[0].monday.getTime() + 7 * 86400000), "la nuit de 25 h").toBe(3600000);
  });
});

describe("R11 A12 ⑤ — un seul juge du temps, et dates.js reste l'autorité", () => {
  it("`aelterAlsTage` dit seule la même chose que le radar", () => {
    expect(aelterAlsTage(WINTER.sortie7, WINTER.jetzt, RADAR_TAGE)).toBe(false);
    expect(aelterAlsTage(WINTER.sortie8, WINTER.jetzt, RADAR_TAGE)).toBe(true);
    expect(aelterAlsTage(null, WINTER.jetzt, RADAR_TAGE), "sans date, pas de verdict").toBe(false);
    expect(aelterAlsTage("pas-une-date", WINTER.jetzt, RADAR_TAGE)).toBe(false);
  });

  it("le module ne fabrique plus de journée de 86 400 000 ms pour ses 7 jours", () => {
    expect(LOGIC_CODE).not.toContain("RADAR_TAGE * 86400000");
    expect(LOGIC_CODE).not.toContain("tage * 86400000");
  });

  // BUGS-947, lot L04, 16.10.2026 — CETTE MESURE A ÉTÉ RESSERRÉE, PAS EFFACÉE.
  // Elle exigeait que `BERLIN_TZ` soit IMPORTÉ de dates.js, parce que le module
  // fabriquait ici son propre `Intl.DateTimeFormat` et avait donc besoin du nom
  // du fuseau. Ce formateur, le décalage et l'inverse à deux passes ont été
  // SUPPRIMÉS : dates.js expose désormais `berlinTeile` et `berlinInstant`, et
  // le module n'a plus besoin du nom du fuseau du tout. Le « un seul juge du
  // temps » du titre est donc PLUS vrai qu'avant, pas moins — ce qui est exigé
  // ici est l'invariant d'origine dans sa forme forte : l'autorité du temps
  // vient de dates.js, et aucun fuseau ne s'écrit à la main dans ce fichier.
  it("l'autorité du temps vient de dates.js — aucun fuseau ne s'écrit ici", () => {
    expect(LOGIC_CODE, "les deux portes de l'heure murale sont importées, pas réécrites")
      .toMatch(/berlinTeile[^;]*berlinInstant[^;]*from "\.\.\/\.\.\/lib\/dates\.js"/);
    expect(LOGIC_CODE, "aucun « Europe/Berlin » en dur ici").not.toContain("Europe/Berlin");
    expect(LOGIC_CODE, "plus de formateur Intl fabriqué dans le module")
      .not.toContain("Intl.DateTimeFormat");
  });

  it("`setHours` a disparu du module : plus personne n'y pose une heure de runtime", () => {
    expect(LOGIC_CODE).not.toContain("setHours(");
  });
});
