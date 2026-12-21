// ============================================================
//  S31 — « Ein Recht wird entzogen, während die Sitzung lebt »
//  (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, ligne 1233)
//
//  CE QUE LE MESUREUR A RENDU, ET CE QUI RESTAIT À PROUVER.
//  Le rendu 31.json est ROUGE. Ses deux rouges ne disent pas la même chose :
//   · le second — « mécanisme central non rejoué au geste » — n'est PAS un
//     défaut de l'app : c'est un SANS MESURE assumé (la matrice des
//     Schreibrechte est un réglage GLOBAL, partagé par les 8 accès réels et
//     les 66 Mitarbeiter d'un soir d'exploitation ; aucun semis préfixé ne
//     l'isole, et un mesureur n'avait pas à la muter). Ce banc joue donc à
//     la machine, sur un magasin d'overrides EN MÉMOIRE, chaque cellule du
//     tableau d'impact que l'écran n'a pas pu jouer — sans toucher à la base.
//   · le premier — un 401 console sur `admin-accounts` — est réel, mais il
//     est mesuré HORS scénario et partagé par S31→S35. Il reste `offen`.
//
//  ET LA CELLULE QUI, ELLE, ÉTAIT FAUSSE. Le tableau d'impact de S31 porte
//  une ligne « Notifications : le profil touché est prévenu, pas laissé dans
//  le noir — cloche P-A2-EL ». La porte (`rechteSpur`, App.jsx) sonnait
//  seulement chez `master` et `chefin` (S83). L'Einsatzleitung à qui l'on
//  vient de retirer le plan n'était prévenue par RIEN : elle l'apprenait en
//  butant sur « Speichern », un brouillon dans les mains. C'est le défaut
//  réparé le 04.09 ; le bas de ce fichier le tient.
// ============================================================
import { describe, it, expect } from "vitest";
import { koerperAb } from "./_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import {
  SCHREIB_BEREICHE, DISPO_PLAN_SCHREIBT,
  schreibRollen, darfSchreiben, schreibRechteFehler, unentziehbar, BETRIEBSREGELN_ROLLEN } from "../lib/roles.js";
import { quelle } from "./_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const APP = quelle();

// Le magasin d'overrides du scénario — en mémoire, jamais la base.
const OHNE = null;
const NACH_ENTZUG = { plan: ["master", "chefin", "teamleiter"] };

describe("S31 ① 14 h 02 — le retrait s'écrit, et les deux saisies fausses sont refusées", () => {
  it("l'état de départ est bien le standard `DISPO_PLAN_SCHREIBT`", () => {
    expect(schreibRollen("plan", OHNE)).toEqual(DISPO_PLAN_SCHREIBT);
    expect(darfSchreiben("plan", "einsatzleiter", OHNE)).toBe(true);
  });

  it("retirer la Geschäftsführung est REFUSÉ, et le motif la nomme (unentziehbar)", () => {
    // 24.10.2026, ORDRE DE PROPRIETAIRE (hotfix) : le Teamleiter sort du grise-standard (« rends ce tableau parametrable pour le teamleiter ») — `unentziehbar` filtre `SCHREIBRECHT_UNENTZIEHBAR` = master + chefin. Clause remplacee 1:1.
    const fehler = schreibRechteFehler("plan", ["master", "einsatzleiter"]);
    expect(fehler).toMatch(/^Diese Profile behalten ihr Schreibrecht: /);
    expect(fehler).toContain("Geschäftsführung");
    // La protection ne va pas au-delà du standard : protéger n'est pas élargir.
    expect(unentziehbar("plan")).toEqual(["master", "chefin"]);
    // 27.10.2026 · INHABER (W4) : « La modification des droits dans l'app doit être EXCLUSIVEMENT réservée à l'admin. » — remplace l'ordre du 24.10 pour CHANGER LES DROITS (DARF_RECHTE_AENDERN = master seul) ; les trois profils gardent les règles d'exploitation (BETRIEBSREGELN_ROLLEN).
    expect(unentziehbar("plan").every((r) => BETRIEBSREGELN_ROLLEN.includes(r))).toBe(true);
  });

  it("la liste VIDE est refusée — jamais acceptée en silence avec retour au standard", () => {
    expect(schreibRechteFehler("plan", [])).toBe(
      "Mindestens eine Rolle wählen — eine leere Liste ändert nichts (Standard bleibt)."
    );
    // La signature d'échec du scénario : la liste vide acceptée, et le
    // standard qui reprend la main sans un mot. L'appliqueur retomberait bien
    // sur le standard — c'est le VALIDATEUR qui doit parler avant lui.
    expect(schreibRollen("plan", { plan: [] })).toEqual(DISPO_PLAN_SCHREIBT);
  });

  it("la liste que la chefin enregistre finalement passe, et retire l'Einsatzleitung", () => {
    expect(schreibRechteFehler("plan", ["master", "chefin", "teamleiter"])).toBe(null);
    expect(schreibRollen("plan", NACH_ENTZUG)).toEqual(["master", "chefin", "teamleiter"]);
    expect(darfSchreiben("plan", "einsatzleiter", NACH_ENTZUG)).toBe(false);
  });
});

describe("S31 ② 14 h 03–14 h 05 — la session vit, l'écriture non ; le Teamleiter passe", () => {
  it("l'Einsatzleitung perd l'écriture du plan SANS perdre son profil", () => {
    expect(darfSchreiben("plan", "einsatzleiter", NACH_ENTZUG)).toBe(false);
    // Le retrait ne touche que ce domaine : le profil existe toujours et
    // écrit ailleurs. Une session coupée de force est une signature d'échec.
    expect(darfSchreiben("material", "einsatzleiter", NACH_ENTZUG)).toBe(true);
    expect(darfSchreiben("bestaetigung", "einsatzleiter", NACH_ENTZUG)).toBe(true);
    expect(darfSchreiben("durchfuehrung", "einsatzleiter", NACH_ENTZUG)).toBe(true);
  });

  it("le Teamleiter, lui, enregistre le même brouillon — il a gardé le droit", () => {
    expect(darfSchreiben("plan", "teamleiter", NACH_ENTZUG)).toBe(true);
  });
});

describe("S31 ③ 14 h 08 — LE RETRAIT NE DÉBORDE PAS (la preuve est l'inchangé)", () => {
  it("`material` garde son standard entier, override de `plan` ou non", () => {
    expect(schreibRollen("material", NACH_ENTZUG)).toEqual(schreibRollen("material", OHNE));
    expect(darfSchreiben("material", "material", NACH_ENTZUG)).toBe(true);
  });

  it("aucun autre domaine de la matrice ne bouge d'un seul rôle", () => {
    for (const b of Object.keys(SCHREIB_BEREICHE)) {
      if (b === "plan") continue;
      expect(schreibRollen(b, NACH_ENTZUG), `domaine ${b}`).toEqual(schreibRollen(b, OHNE));
    }
  });
});

describe("S31 ④ 14 h 12 — la chefin ne peut pas se retirer d'`abschluss` non plus", () => {
  it("le même refus, nommé, sur un autre domaine", () => {
    const fehler = schreibRechteFehler("abschluss", ["master", "lohn"]);
    expect(fehler).toMatch(/^Diese Profile behalten ihr Schreibrecht: /);
    expect(fehler).toContain("Geschäftsführung");
  });
});

describe("S31 ⑤ 14 h 20 — la restitution, et le F5 qui n'est qu'une relecture", () => {
  it("remettre `einsatzleiter` rend l'écriture, sans reconnexion", () => {
    const zurueck = { plan: ["master", "chefin", "teamleiter", "einsatzleiter"] };
    expect(schreibRechteFehler("plan", zurueck.plan)).toBe(null);
    expect(darfSchreiben("plan", "einsatzleiter", zurueck)).toBe(true);
  });

  it("effacer la surcharge rend EXACTEMENT le standard — le sol du scénario", () => {
    expect(schreibRollen("plan", {})).toEqual(DISPO_PLAN_SCHREIBT);
  });
});

// ------------------------------------------------------------
//  ⑥ LE DÉFAUT RÉPARÉ — LA CLOCHE DE CELUI QUI PERD LE DROIT
// ------------------------------------------------------------
describe("S31 ⑥ Notifications — le profil TOUCHÉ est prévenu, pas seulement la maison", () => {
  const i = APP.indexOf('aktion:"schreibrechte_geaendert"');
  const bloc = APP.slice(i, APP.indexOf("const rechteStandard", i));

  it("la porte existe et garde sa cloche S83 (master + chefin) intacte", () => {
    expect(i).toBeGreaterThan(-1);
    expect(bloc).toMatch(/\["master","chefin"\]\.forEach\(ziel=>\{/);
    expect(bloc).toMatch(/an:"dispo:"\+ziel,typ:"recht_geaendert"/);
  });

  it("les profils touchés sont calculés dans les DEUX sens — perdu et reçu", () => {
    expect(bloc).toMatch(/vorRollen\.filter\(r=>!nachRollen\.includes\(r\)\)/);
    expect(bloc).toMatch(/nachRollen\.filter\(r=>!vorRollen\.includes\(r\)\)/);
    expect(bloc).toMatch(/dazu\?tt\("Schreibrecht erhalten"\):tt\("Schreibrecht entzogen"\)/);
  });

  it("chacun reçoit la sienne à son adresse `dispo:<rolle>`, et l'id est déterministe", () => {
    expect(bloc).toMatch(/an:"dispo:"\+rolle,typ:"recht_geaendert"/);
    expect(bloc).toMatch(/id:`recht-geaendert:\$\{bereich\}:\$\{rolle\}`/);
  });

  it("master et chefin ne reçoivent pas DEUX cloches pour un seul fait", () => {
    expect(bloc).toMatch(/beruehrt\.filter\(b=>b\.rolle!=="master"&&b\.rolle!=="chefin"\)/);
  });

  it("le calcul des deux listes est celui que `rechteSpur` reçoit : des noms joints par « , »", () => {
    // `rechteSetzen` passe `schreibRollen(...).join(", ")` en vorher/nachher.
    expect(APP).toMatch(/rechteSpur\(bereich,vorher,schreibRollen\(bereich,\{\[bereich\]:liste\}\)\.join\(", "\)\)/);
    expect(bloc).toMatch(/String\(s\|\|""\)\.split\(","\)\.map\(x=>x\.trim\(\)\)\.filter\(Boolean\)/);
  });

  it("le journal ne dit toujours pas le rien — aucune cloche sur un non-changement", () => {
    const j = APP.indexOf("const rechteSpur=(bereich,vorher,nachher)=>{");
    expect(j).toBeGreaterThan(-1);
    expect(koerperAb(APP, j)).toMatch(/if\(vorher===nachher\)return;/);
  });
});
