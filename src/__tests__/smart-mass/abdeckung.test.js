// ============================================================
//  SMART · CH14 (PLAN-SMART-1112, fenêtre M2-F1) — LE BANC DE COUVERTURE.
//  (Concept V5 §12 : « on ressent le SMART » devient un chiffre.)
//
//  CE QU'IL FAIT. Il PUBLIE les chiffres de la couche SMART (tableau dans la
//  sortie du banc), profil par profil pour les seize, et il tient deux
//  promesses :
//   ① AUS = AUJOURD'HUI. Tous les interrupteurs SMART à AUS, les chiffres
//     CALCULÉS sont exactement ceux du point de départ (`BASIS_AUS`). Un
//     chantier qui les bouge sans son interrupteur est rouge ici.
//   ② RIEN NE REDESCEND. Tous les interrupteurs EIN, chaque chiffre est au
//     moins à son plancher (`BODEN_EIN`) et jamais au-delà de sa cible.
//     Chaque chantier CH1…CH11 qui livre MONTE son plancher dans son commit :
//     le banc est alors rouge sans le chantier, vert avec.
//
//  POINT DE DÉPART MESURÉ (base @bcf6e6d236, 12.11) : coques bande+bouton 2/2,
//  Lage complète 1/16 (le MA seul : aucune Lage de bureau ne dit « Heute
//  zuerst »), Radar chiffré dans la Lage 0/5, objets Verbunden 3/8 (personne,
//  Schicht, Baustelle — le plan disait 2, l'Akte monte déjà la Baustelle),
//  dimensions reliées à ≥ 2 autres 3/7, dimensions qui parlent dans la bande
//  5/7 (4 au premier jet : la leçon du monde de banc était mal formée, voir
//  BASIS_AUS), pastille du MA 0/1 (calcul) et 0/1 (montée).
//
//  LECTURE SEULE : aucun réseau, aucune écriture, aucun navigateur.
// ============================================================
import { describe, it, expect } from "vitest";
import { messen, zahlen, ALLE_EIN, ZIELE, MONTAGE, BUERO_PROFILE } from "./_messen.js";

/** Les chiffres CALCULÉS quand tout est AUS : l'app d'aujourd'hui. */
const BASIS_AUS = Object.freeze({
  lageVoll: 1, radarInLage: 0,
  // 5 et non 4 : au lot CH14 la leçon du monde de banc n'avait pas la forme
  // de `lektionenFuerLage` (sans `stand`), et l'Erfahrung, qui parle bien
  // aujourd'hui sur les écrans de planification, ne se comptait pas (CH1, 12.11).
  bandDimensionen: 5, maPastille: 0,
});

/** Les planchers, interrupteurs EIN (et code monté). Un chantier livré les
 *  monte ; personne ne les descend. */
const BODEN_EIN = Object.freeze({
  schalen: 2,
  lageVoll: 16,   // CH11 (12.11) : « Heute zuerst » dans la Lage des quinze profils de bureau, smart.morgen_abend
  radarInLage: 5,   // CH6 (smart-f2, union 12.11) : carte Radar dans la Lage de GF, TL, QM, LN-Management, PM ; smart.radar_lage
  verbunden: 12,   // 24.12 : Unterkunft, Fahrt, Projekt, Artikel ; CH5 (smart-f4, union 12.11) : VerbundenKnopf sur LN, Fahrzeug, Monat, Dossier, Dokument
  dimensionenVerknuepft: 3,
  bandDimensionen: 7,   // CH1 (smart-f4, union 12.11) : bandSieben.js, la bande parle les sept dimensions, smart.band_sieben
  maPastille: 1,   // CH2 (12.11) : maPastille.js, interrupteur smart.ma_pastille
  maPastilleMontiert: 0,   // monte à 1 quand A.chef-uniques pose docs/smart-f1-patches/CH2-App.jsx.patch
});

const AUS = messen({});
const EIN = messen(ALLE_EIN);

function tabelle() {
  const a = zahlen(AUS);
  const e = zahlen(EIN);
  const zeilen = ["| Chiffre | AUS | EIN | Cible |", "|---|---|---|---|"];
  for (const k of Object.keys(ZIELE)) zeilen.push(`| ${k} | ${a[k]} | ${e[k]} | ${ZIELE[k]} |`);
  zeilen.push("", "| Profil | Lage complète (EIN) | Heute zuerst | Radar % | Bande : vues | silencieuses | dimensions |", "|---|---|---|---|---|---|---|");
  for (const p of [...BUERO_PROFILE, "mitarbeiter"]) {
    const l = EIN.lage.je[p];
    const b = EIN.band.je[p];
    zeilen.push(`| ${p} | ${l.voll ? "oui" : "non"} | ${l.heuteZuerst ? "oui" : "non"} | ${l.radarProzent ? "oui" : "non"} | ${b ? b.ansichten : "—"} | ${b ? b.still : "—"} | ${b ? b.dimensionen.join(", ") : "—"} |`);
  }
  zeilen.push("", `Taux de silence de la bande : AUS ${AUS.band.stilleQuote} · EIN ${EIN.band.stilleQuote}`);
  zeilen.push(`Objets Verbunden montés : ${EIN.verbunden.objekte.join(", ")}`);
  zeilen.push(`Liens entre dimensions : ${Object.entries(EIN.links.je).map(([d, l]) => `${d}→[${l.join(",")}]`).join(" ")}`);
  return zeilen.join("\n");
}

describe("SMART · CH14 — la couverture se mesure et se publie", () => {
  it("publie ses chiffres pour les seize profils", () => {
    console.log("\nSMART-ABDECKUNG (CH14)\n" + tabelle());
    expect(Object.keys(EIN.lage.je)).toHaveLength(16);
    expect(BUERO_PROFILE).toHaveLength(15);
    expect(typeof AUS.band.stilleQuote).toBe("number");
    expect(AUS.band.ansichten, "la bande n'a été mesurée sur aucune vue").toBeGreaterThan(0);
  });

  it("① interrupteurs AUS : les chiffres calculés sont ceux d'aujourd'hui", () => {
    const a = zahlen(AUS);
    for (const [k, v] of Object.entries(BASIS_AUS)) expect(a[k], k).toBe(v);
  });

  it("① interrupteurs AUS : la bande dit, vue par vue, la même chose qu'aujourd'hui", () => {
    for (const p of BUERO_PROFILE) {
      expect(AUS.band.je[p].still, p).toBeLessThanOrEqual(AUS.band.je[p].ansichten);
    }
    expect(AUS.band.dimensionen).toEqual(["erfahrung", "kette", "kompass", "radar", "vorschau"]);
  });

  it("② interrupteurs EIN : chaque chiffre tient son plancher et ne dépasse pas sa cible", () => {
    const e = zahlen(EIN);
    for (const [k, v] of Object.entries(BODEN_EIN)) {
      expect(e[k], `${k} sous son plancher`).toBeGreaterThanOrEqual(v);
      expect(e[k], `${k} au-delà de sa cible`).toBeLessThanOrEqual(ZIELE[k]);
    }
  });

  it("② le code monté ne dépend pas de l'interrupteur", () => {
    const a = zahlen(AUS);
    const e = zahlen(EIN);
    for (const k of MONTAGE) expect(e[k], k).toBe(a[k]);
  });

  it("② EIN ne fait jamais moins qu'AUS", () => {
    const a = zahlen(AUS);
    const e = zahlen(EIN);
    for (const k of Object.keys(ZIELE)) expect(e[k], k).toBeGreaterThanOrEqual(a[k]);
  });
});
