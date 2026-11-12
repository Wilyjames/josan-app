// ============================================================
//  05.09.2026 · SUPERVISEUR DES CENT — CONFIRMATION À BLANC.
//
//  RÈGLE DE LE PROPRIÉTAIRE DU 05.09 : « un correctif est confirmé quand un banc
//  PROUVE ce qu'il prétend ». Les cent scénarios ont été joués à l'écran les
//  04 et 05.09 ; la confirmation, elle, se fait désormais au banc.
//
//  CE BANC EXISTE PARCE QUE TROIS LIGNES DE `repariert` DE TROIS .fix.json
//  DIFFÉRENTS N'AVAIENT AUCUN BANC — leur `beweis` disait « eslint propre »,
//  « même autorité que le repository » ou citait une chaîne de caractères que
//  personne ne relisait. Une correction d'écran dont la preuve est un linter
//  n'est pas prouvée : le linter dirait la même chose si la ligne disparaissait
//  demain. Les trois vivent dans le MÊME fichier d'écran
//  (`UnterkunftHaeuser.jsx`), et elles se tiennent l'une l'autre : la carte de
//  la maison propose de l'argent, nomme l'autre maison et nomme le lit.
//
//   · S53 (24.fix « ET APRÈS F5 »)  — colonne « Wer » : puce rouge nommant
//     l'AUTRE maison, lue à chaque rendu par `hausKonflikte`, la même autorité
//     que le repository. Beweis d'origine : aucun banc.
//   · S54 (54.fix, ligne 2)         — le champ Betrag SUIT le mois choisi.
//     Beweis d'origine : la citation d'une ligne de code, non relue.
//   · S98 (98.fix, ligne 5)         — colonne 🛏 Bett + puce « ⚠ n doppelt ».
//     Beweis d'origine : « eslint propre ».
//
//  DEUX ÉTAGES, JAMAIS UN SEUL :
//   (A) LA RÈGLE — jouée sur la logique pure, avec les chiffres des scénarios
//       (S54 : 1 600,00 € de loyer, 900,00 € versés, 700,00 € de reste ;
//        S98 : le même lit B1, cinq nuits, deux hommes).
//   (B) LA CHAÎNE (KETTE) — l'écran appelle bien CETTE règle-là, à CET
//       endroit-là. Sans (B), la règle pourrait être juste et l'écran muet :
//       c'est exactement l'état que les trois corrections ont réparé.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import {
  bettKonflikte, bettKonfliktSatz, hausKonflikte, hausKonfliktSatz,
  restMieteFuerMonat,
} from "../logic.js";

const CARTE = readFileSync(
  path.resolve(process.cwd(), "src/modules/unterkunft/components/UnterkunftHaeuser.jsx"),
  "utf8");

// Le sol des scénarios : une maison à 1 600,00 €/mois, cinq têtes, un lit B1.
const VERTRAEGE = [{ id: "v-linden", unterkunftId: "P-UK-HAUS-LINDEN",
  von: "2026-06-01", bis: "", betrag: 1600, nebenkosten: 0, status: "Aktiv" }];
const faellig = (monat, ist = 0) => ({ id: `uz:v-linden:${monat}`,
  unterkunftId: "P-UK-HAUS-LINDEN", vertragId: "v-linden", monat,
  faelligAm: `${monat}-01`, betragSoll: 1600, betragIst: ist,
  bezahltAm: ist ? `${monat}-09` : "", status: "" });

const LINDEN = {
  id: "P-UK-HAUS-LINDEN", name: "Haus Linden", kostenMonat: 1600,
  vertragsBeginn: "2026-06-01", zahlungen: [],
  betten: ["B1", "B2", "B3"],
  belegungen: [
    { id: "b-marlene", maId: "P-MA-MARLENE", name: "Marlene Voss", bett: "B1",
      von: "2026-09-14", bis: "2026-09-18" },
    { id: "b-tomasz", maId: "P-MA-TOMASZ", name: "Tomasz Wilk", bett: "B1",
      von: "2026-09-15", bis: "2026-09-17" },
  ],
};
const ROSEN = {
  id: "P-UK-HAUS-ROSEN", name: "Haus Rosen", kostenMonat: 900, betten: ["R1"],
  belegungen: [
    { id: "b-tomasz-2", maId: "P-MA-TOMASZ", name: "Tomasz Wilk", bett: "R1",
      von: "2026-09-15", bis: "2026-09-17" },
  ],
};

describe("S53 · S54 · S98 — la carte de la maison tient ses trois promesses", () => {
  // ---------------------------------------------------------------
  //  S54 — « Teilzahlung, Restsoll und das je Kopf ohne Nenner »
  // ---------------------------------------------------------------
  it("S54 (A) · la règle : 1 600,00 € de loyer, 900,00 € versés → 700,00 € de reste", () => {
    const zahlungen = [faellig("2026-09", 900)];
    expect(restMieteFuerMonat(LINDEN, "2026-09", zahlungen, VERTRAEGE)).toBe(700);
  });

  it("S54 (A) · DEUX mois côte à côte ne portent JAMAIS le même reste", () => {
    // C'est le défaut exact de la ligne 2 de 54.fix : changer le mois du
    // formulaire laissait le reste d'un AUTRE mois dans le champ. La règle,
    // elle, n'a jamais confondu les deux mois — c'était l'écran qui ne la
    // rappelait pas. Septembre : 900,00 € déjà versés, reste 700,00 €.
    // Octobre : rien versé, reste le loyer entier.
    const zahlungen = [faellig("2026-09", 900), faellig("2026-10", 0)];
    expect(restMieteFuerMonat(LINDEN, "2026-09", zahlungen, VERTRAEGE)).toBe(700);
    expect(restMieteFuerMonat(LINDEN, "2026-10", zahlungen, VERTRAEGE)).toBe(1600);
  });

  it("S54 (B) · KETTE : le onChange du MOIS recalcule le champ Betrag par restMieteFuerMonat", () => {
    // Le champ suit le mois : `e.target.value` — la valeur QUI VIENT D'ÊTRE
    // CHOISIE — et non `zahlung.monat`, l'ancienne, qui aurait rendu le reste
    // du mois qu'on vient de quitter.
    expect(CARTE).toContain(
      "betrag: String(restMieteFuerMonat(u, e.target.value, zahlungen, vertraege))");
    // Et le défaut d'origine ne peut pas revenir : aucun repli sur le loyer
    // entier dans ce formulaire (R13 : `||` confond « rien à payer » et
    // « pas de valeur »).
    expect(CARTE).not.toContain("betrag: u.kostenMonat");
  });

  // ---------------------------------------------------------------
  //  S98 — « Dasselbe Bett sagt sich »
  // ---------------------------------------------------------------
  it("S98 (A) · la règle : B1 porte deux hommes les mêmes nuits — le conflit est nommé", () => {
    const kf = bettKonflikte(LINDEN, LINDEN.belegungen[0], { ausser: "b-marlene" });
    expect(kf).toHaveLength(1);
    expect(bettKonfliktSatz("B1", kf)).toContain("B1");
    expect(bettKonfliktSatz("B1", kf)).toContain("Tomasz Wilk");
  });

  it("S98 (A) · un lit libre ne dit rien — aucune puce inventée", () => {
    const seul = { id: "b-solo", maId: "P-MA-SOLO", name: "Ana Solo", bett: "B2",
      von: "2026-09-14", bis: "2026-09-18" };
    expect(bettKonflikte({ ...LINDEN, belegungen: [...LINDEN.belegungen, seul] },
      seul, { ausser: "b-solo" })).toEqual([]);
  });

  it("S98 (B) · KETTE : la LIGNE d'occupation porte sa colonne Bett et lit bettKonflikte", () => {
    // « Le toast dure 2,6 s, le conflit dure cinq nuits » : après F5 le toast
    // n'est plus là, la colonne si.
    expect(CARTE).toContain('data-testid={"uk-bett-zeile-" + b.id}');
    expect(CARTE).toContain("bettKonflikte(u, b, { ausser: b.id })");
    expect(CARTE).toContain("bettKonfliktSatz(b.bett, kf)");
    // Le nom de la ligne n'écrase pas celui du <select> du formulaire : deux
    // choses différentes ne portent pas le même nom.
    expect(CARTE).toContain('data-testid={"uk-bett-" + u.id}');
  });

  // ---------------------------------------------------------------
  //  S53 — « Das Bett folgt dem Plan »
  // ---------------------------------------------------------------
  it("S53 (A) · la règle : le même homme logé dans DEUX maisons — l'autre maison est nommée", () => {
    const hk = hausKonflikte([LINDEN, ROSEN], ROSEN.belegungen[0],
      { ausserHaus: ROSEN.id, ausser: "b-tomasz-2" });
    expect(hk.map((x) => x.haus)).toContain("Haus Linden");
    expect(hausKonfliktSatz(hk)).toContain("Haus Linden");
  });

  it("S53 (A) · une seule maison ne fabrique aucun conflit", () => {
    expect(hausKonflikte([LINDEN], LINDEN.belegungen[0],
      { ausserHaus: LINDEN.id, ausser: "b-marlene" })).toEqual([]);
  });

  it("S53 (B) · KETTE : la colonne « Wer » lit hausKonflikte À CHAQUE RENDU", () => {
    // La ligne n'est pas retirée et le double loyer n'est pas empêché : il est
    // MONTRÉ (règle 15). Ce que le banc tient, c'est que l'écran interroge la
    // même autorité que le magasin — pas une copie qui divergerait.
    expect(CARTE).toContain('data-testid={"uk-haus-zeile-" + b.id}');
    expect(CARTE).toContain("hausKonflikte(unterkuenfte, b, { ausserHaus: u.id, ausser: b.id })");
    expect(CARTE).toContain("hausKonfliktSatz(hk)");
  });

  it("les trois puces sont rouges et portent leur phrase en infobulle — jamais un rouge muet", () => {
    // n°403 : un signe qui ne dit pas pourquoi ne vaut pas mieux que rien.
    const rouges = CARTE.match(/className="wchip red"/g) || [];
    expect(rouges.length).toBeGreaterThanOrEqual(2);
    expect(CARTE).toContain("title={hausKonfliktSatz(hk)}");
    expect(CARTE).toContain("title={bettKonfliktSatz(b.bett, kf)}");
  });
});
