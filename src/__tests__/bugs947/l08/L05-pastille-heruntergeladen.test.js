// ============================================================
//  L05 → L08 — LA PASTILLE DE « heruntergeladen ».
//
//  Demande du lot L05 : il fait de `heruntergeladen` une situation a part
//  entiere de la dimension CIRCULATION (`DIMENSION_LAGEN.umlauf`,
//  lib/dokument/vertrauen.js). Jusque-la, un PDF descendu sur un appareil
//  etait rendu comme `app_gesendet`, avec `weg: HERUNTERLADEN` dans ses
//  details (vertrauen.js l.973-974) : la situation `heruntergeladen`
//  n'atteignait jamais la table des couleurs de l'ecran.
//
//  CE QUE CE BANC TIENT, et pourquoi il vaut mieux qu'une assertion sur une
//  seule clef : l'INVARIANT. Aucune situation du vocabulaire FERME de
//  `vertrauen.js` ne doit tomber dans le repli `|| "slate"` de l'ecran, parce
//  que slate n'y est pas une absence de couleur — il VEUT DIRE « pas mesure »
//  (le bloc de commentaire de DokumentAnsicht.jsx le dit en toutes lettres).
//  Le banc lit le catalogue A L'EXECUTION : le jour ou L05 pose
//  `heruntergeladen` dans `DIMENSION_LAGEN.umlauf`, il verifie tout seul que
//  la couleur est la — et il rougira a la prochaine situation ajoutee sans la
//  sienne, par n'importe quel lot.
// ============================================================
import { describe, it, expect } from "vitest";
import { DIMENSIONEN, DIMENSION_LAGEN, DIMENSION_SATZ } from "../../../lib/dokument/vertrauen.js";
import { DIM_FARBE } from "../../../modules/dateien/components/DokumentAnsicht.jsx";

const KLASSEN = ["slate", "amber", "green", "blue", "red"];

describe("la table des couleurs couvre le vocabulaire ferme des dimensions", () => {
  it("chaque situation de chaque dimension a sa couleur", () => {
    const ohne = [];
    for (const dim of DIMENSIONEN) {
      for (const lage of DIMENSION_LAGEN[dim] || []) {
        if (!DIM_FARBE[lage]) ohne.push(`${dim}.${lage}`);
      }
    }
    // Un repli sur slate dirait « nicht gemessen » d'un fait mesure.
    expect(ohne).toEqual([]);
  });

  it("aucune couleur n'est inventee hors des cinq classes", () => {
    for (const [lage, farbe] of Object.entries(DIM_FARBE)) {
      expect(KLASSEN, `${lage} → ${farbe}`).toContain(farbe);
    }
  });

  it("« nicht gemessen » est slate, et slate n'est porte que par l'inconnu ou l'inerte", () => {
    expect(DIM_FARBE.nicht_gemessen).toBe("slate");
    // Les deux seules autres situations en slate sont des etats sans action
    // due ni verdict : un brouillon et une piece remplacee.
    const slate = Object.entries(DIM_FARBE).filter(([, f]) => f === "slate").map(([l]) => l).sort();
    expect(slate).toEqual(["entwurf", "ersetzt", "nicht_gemessen"]);
  });
});

describe("« heruntergeladen » — sa couleur, et la raison de ce choix", () => {
  it("elle existe, donc la pastille ne retombe pas sur slate", () => {
    expect(DIM_FARBE.heruntergeladen).toBeTruthy();
    expect(DIM_FARBE.heruntergeladen).not.toBe("slate");
  });

  it("elle est celle de ses trois voisines de la dimension CIRCULATION", () => {
    // La couleur dit la CLASSE (un pas de distribution est observe), pas quel
    // pas : la phrase de DIMENSION_SATZ dit lequel.
    expect(DIM_FARBE.heruntergeladen).toBe("blue");
    expect(DIM_FARBE.app_gesendet).toBe("blue");
    expect(DIM_FARBE.app_geoeffnet).toBe("blue");
    expect(DIM_FARBE.teilen_angefragt).toBe("blue");
  });

  it("elle n'est PAS amber : un telechargement n'est pas plus alarmant qu'un envoi non ouvert", () => {
    expect(DIM_FARBE.heruntergeladen).not.toBe("amber");
    // `zu_senden` — rien n'est parti — est la seule situation due de cette
    // dimension, et c'est elle qui porte l'amber.
    expect(DIM_FARBE.zu_senden).toBe("amber");
  });

  it("elle n'ajoute AUCUNE sixieme teinte a l'ecran", () => {
    expect(new Set(Object.values(DIM_FARBE)).size).toBeLessThanOrEqual(KLASSEN.length);
  });

  it("le choix suit ce que la maison disait deja de ce fait", () => {
    // Avant L05, vertrauen.js rendait un telechargement comme `app_gesendet`.
    // La couleur ne change donc rien a ce qu'un lecteur voyait : elle le
    // conserve au moment ou la situation gagne son nom propre.
    const src = String(DIMENSION_SATZ && DIMENSION_SATZ["umlauf.app_gesendet"] || "");
    expect(src.length).toBeGreaterThan(0);
    expect(DIM_FARBE.heruntergeladen).toBe(DIM_FARBE.app_gesendet);
  });
});
