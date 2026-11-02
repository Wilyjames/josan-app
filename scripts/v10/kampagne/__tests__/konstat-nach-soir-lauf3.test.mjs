// ============================================================
//  LAUF 3 · 08.10.2026 (jour 1 et soir) — LE CONSTAT NE PASSE JAMAIS AVANT LA
//  BESTÄTIGUNG DU MÊME HOMME ET DU MÊME JOUR.
//
//  LA SOURCE, CITÉE. docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-3-2026-10-08.md
//  §8, l'ordre des dépendances dans la journée :
//    « 4. La voie 2 joue le soir : Feierabend, Tankbelege, Rückgaben,
//         Abweichung melden.
//      5. La voie 1 constate les Durchführungen à l'heure de fin, puis la
//         Zeiterfassung. »
//  Le constat vient donc APRÈS le soir. Avant ce correctif il partait au
//  MATIN : `MOMENT_PAR_FAMILIE` classait une FAMILLE, et la famille « ma-tag »
//  porte deux pas de deux moments différents (la journée du Mitarbeiter et le
//  constat de l'Einsatzleitung). Le moment est désormais un attribut du PAS.
//
//  CE BANC N'OUVRE RIEN : ni Chrome, ni staging. Il ne juge que des fonctions
//  pures et le texte de l'orchestrateur. Chaque fait a son témoin positif et
//  son témoin négatif, et les entrées des témoins négatifs sont construites
//  ICI — jamais relues du code jugé.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import {
  ORDRE_DES_MOMENTS, MOMENT_PAR_REZEPT, REZEPT_BESTAETIGUNG, REZEPT_KONSTAT,
  momentDeFamilie, momentDuPas, pasDuMoment, konstatNachBestaetigung, gruppieren,
  gestenDesTages, DREHBUCH,
} from "../spielen.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const SOURCE_TAG = readFileSync(join(ICI, "..", "tag.mjs"), "utf8");

// Un geste de la famille « ma-tag » tel que `klassifizieren` le rend : deux
// pas, le second étant le constat. Construit ici, pas relu du code jugé.
const gesteMaTag = (maId = "m01", id = "2026-11-26|mitarbeiter|7") => ({
  id, tag: "2026-11-26", profil: "mitarbeiter", familie: "ma-tag",
  text: `${maId.toUpperCase()} confirme sa Schicht (B05 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)`,
  pas: [
    { profil: maId, rezept: REZEPT_BESTAETIGUNG, params: { maId, baustelle: "B05", von: "06:00", bis: "18:00" } },
    { profil: "einsatzleiter", rezept: REZEPT_KONSTAT, params: { maId, baustelle: "B05", von: "06:00", bis: "18:00" } },
  ],
});

describe("l'ordre des moments d'une journée (concept §8 points 2, 4 et 5)", () => {
  it("témoin positif : trois moments, et le constat est le DERNIER — après le soir", () => {
    expect(ORDRE_DES_MOMENTS).toEqual(["matin", "soir", "konstat"]);
    expect(ORDRE_DES_MOMENTS.indexOf("konstat")).toBeGreaterThan(ORDRE_DES_MOMENTS.indexOf("soir"));
    expect(ORDRE_DES_MOMENTS[ORDRE_DES_MOMENTS.length - 1]).toBe("konstat");
  });

  it("témoin positif : la recette du constat est déclarée « konstat », quelle que soit la famille du geste", () => {
    expect(MOMENT_PAR_REZEPT[REZEPT_KONSTAT]).toBe("konstat");
    // La famille « ma-tag » n'est pas déclarée (elle reste « matin »), et la
    // famille « schicht » non plus : c'est bien la RECETTE qui décide.
    expect(momentDeFamilie("ma-tag")).toBe("matin");
    expect(momentDuPas("ma-tag", REZEPT_KONSTAT)).toBe("konstat");
    expect(momentDuPas("schicht", REZEPT_KONSTAT)).toBe("konstat");
  });

  it("témoin négatif : aucune AUTRE recette ne change de moment — le reste du LAUF 2 ne bouge pas d'un cran", () => {
    expect(Object.keys(MOMENT_PAR_REZEPT)).toEqual([REZEPT_KONSTAT]);
    expect(momentDuPas("ma-tag", REZEPT_BESTAETIGUNG)).toBe("matin");
    expect(momentDuPas("schicht", "rz-el-schicht")).toBe("matin");
    expect(momentDuPas("ma-tankbeleg", "rz-ma-tankbeleg")).toBe("soir");
    expect(momentDuPas("kette-T7", "n-importe-quelle-recette")).toBe("soir");
  });
});

describe("pasDuMoment : la vague retient des PAS, plus un geste entier", () => {
  it("témoin positif : au matin, le geste « ma-tag » ne garde que la journée du Mitarbeiter", () => {
    const pas = pasDuMoment(gesteMaTag(), "matin");
    expect(pas.map((p) => p.rezept)).toEqual([REZEPT_BESTAETIGUNG]);
  });

  it("témoin positif : au constat, le MÊME geste ne garde que le constat de l'Einsatzleitung", () => {
    const pas = pasDuMoment(gesteMaTag(), "konstat");
    expect(pas.map((p) => p.rezept)).toEqual([REZEPT_KONSTAT]);
    expect(pas[0].profil).toBe("einsatzleiter");
  });

  it("témoin négatif : au soir, ce geste ne joue RIEN (null), il ne se glisse pas dans la vague par défaut", () => {
    expect(pasDuMoment(gesteMaTag(), "soir")).toBeNull();
  });

  it("témoin positif : sans moment demandé, tous les pas reviennent — un rejeu complet reste possible", () => {
    expect(pasDuMoment(gesteMaTag(), "").map((p) => p.rezept)).toEqual([REZEPT_BESTAETIGUNG, REZEPT_KONSTAT]);
  });

  it("témoin positif : un geste « frei » (aucun pas) reste au matin et garde sa liste vide, comme avant", () => {
    const frei = { id: "x", familie: "frei", pas: [] };
    expect(pasDuMoment(frei, "matin")).toEqual([]);
    expect(pasDuMoment(frei, "soir")).toBeNull();
    expect(pasDuMoment(frei, "konstat")).toBeNull();
  });
});

describe("l'appariement dont la recette dépend n'est PAS cassé (rz-el-durchfuehrung lit tous les constats du jour d'un coup)", () => {
  // La recette prend la plus TARDIVE des fins de SES gestes et n'avance
  // l'horloge qu'une fois : elle doit donc recevoir tous les constats du jour
  // en UN SEUL appel. C'est le rassemblement par (joueur, recette) qui le fait.
  const quinze = ["m01", "m02", "m03"].map((x, i) => gesteMaTag(x, `2026-11-26|mitarbeiter|${i}`));

  it("témoin positif : la vague du constat rend UN seul groupe, einsatzleiter/rz-el-durchfuehrung, avec tous les gestes", () => {
    const vague = quinze.map((g) => ({ ...g, pas: pasDuMoment(g, "konstat") }));
    const gr = gruppieren(vague, "2026-11-26");
    expect(gr.length).toBe(1);
    expect(gr[0].profil).toBe("einsatzleiter");
    expect(gr[0].rezept).toBe(REZEPT_KONSTAT);
    expect(gr[0].gesten.length).toBe(3);
  });

  it("témoin positif : la vague du constat sur le VRAI Drehbuch du premier jour rend aussi un seul groupe", () => {
    const vague = gestenDesTages(DREHBUCH.periode.von, "mitarbeiter")
      .map((g) => { const pas = pasDuMoment(g, "konstat"); return pas ? { ...g, pas } : null; })
      .filter(Boolean);
    expect(vague.length).toBeGreaterThan(0);
    const gr = gruppieren(vague, DREHBUCH.periode.von);
    expect(gr.map((x) => `${x.profil}/${x.rezept}`)).toEqual([`einsatzleiter/${REZEPT_KONSTAT}`]);
    expect(gr[0].gesten.length).toBe(vague.length);
  });

  it("témoin négatif : le groupe du constat ne contient JAMAIS un pas d'une autre recette (une journée de Mitarbeiter ne s'y glisse pas)", () => {
    const vague = quinze.map((g) => ({ ...g, pas: pasDuMoment(g, "konstat") }));
    for (const grp of gruppieren(vague, "2026-11-26")) {
      expect(grp.rezept).toBe(REZEPT_KONSTAT);
      for (const g of grp.gesten) expect(g.params.maId).toBeTruthy();
    }
  });
});

describe("LA LOI : un constat ne passe jamais avant la Bestätigung du même homme et du même jour", () => {
  it("témoin positif : sur les quatorze jours du VRAI Drehbuch, zéro manquement", () => {
    let constats = 0;
    for (const t of DREHBUCH.tage) {
      const gesten = gestenDesTages(t.datum);
      constats += gesten.filter((g) => (g.pas || []).some((p) => p.rezept === REZEPT_KONSTAT)).length;
      expect(konstatNachBestaetigung(gesten), `jour ${t.datum}`).toEqual([]);
    }
    // Un banc qui ne verrait AUCUN constat serait vert sans rien prouver.
    expect(constats, "le Drehbuch doit porter des constats, sinon ce banc est creux").toBeGreaterThan(100);
  });

  it("témoin positif : chaque constat du Drehbuch a bien sa Bestätigung, pour LE MÊME homme", () => {
    for (const t of DREHBUCH.tage) {
      for (const g of gestenDesTages(t.datum)) {
        for (const k of (g.pas || []).filter((p) => p.rezept === REZEPT_KONSTAT)) {
          const b = (g.pas || []).find((p) => p.rezept === REZEPT_BESTAETIGUNG);
          expect(b, `${g.id} : un constat sans Bestätigung`).toBeTruthy();
          expect(b.params.maId, `${g.id} : la Bestätigung d'un autre homme`).toBe(k.params.maId);
        }
      }
    }
  });

  it("témoin négatif : un constat rangé AVANT le soir de l'homme est nommé (c'est l'état d'avant le correctif)", () => {
    // L'état d'avant : le constat au MATIN, la journée du Mitarbeiter au SOIR.
    // On ne touche pas au code jugé — on donne à la loi l'ordre inversé.
    const ordreInverse = ["konstat", "matin", "soir"];
    const faute = konstatNachBestaetigung([gesteMaTag()], { ordre: ordreInverse });
    expect(faute.length).toBe(1);
    expect(faute[0].grund).toMatch(/le constat passe au moment/);
    expect(faute[0].maId).toBe("m01");
  });

  it("témoin négatif : un constat posé AVANT la Bestätigung dans le même geste et au même moment est nommé", () => {
    const retourne = gesteMaTag();
    retourne.pas = [retourne.pas[1], retourne.pas[0]];
    // Les deux pas au même moment : seul le RANG tranche.
    const faute = konstatNachBestaetigung([retourne], { ordre: ["konstat"] });
    expect(faute.length).toBe(1);
    expect(faute[0].grund).toMatch(/pas 0.*pas 1/);
  });

  it("témoin négatif : un constat pour un homme dont la Bestätigung manque est nommé, jamais toléré en silence", () => {
    const orphelin = gesteMaTag();
    orphelin.pas = [orphelin.pas[1]];
    const faute = konstatNachBestaetigung([orphelin]);
    expect(faute.length).toBe(1);
    expect(faute[0].grund).toMatch(/aucune Bestätigung/);
  });

  it("témoin négatif : la Bestätigung d'un AUTRE homme ne couvre pas le constat", () => {
    const melange = gesteMaTag("m01");
    melange.pas[0].params.maId = "m09";
    const faute = konstatNachBestaetigung([melange]);
    expect(faute.length).toBe(1);
    expect(faute[0].grund).toMatch(/aucune Bestätigung/);
  });

  it("témoin positif : un geste sans aucun constat ne produit aucun manquement (la loi ne parle que de ce qu'elle juge)", () => {
    expect(konstatNachBestaetigung([{ id: "y", familie: "ma-tankbeleg", pas: [{ profil: "m01", rezept: "rz-ma-tankbeleg", params: { maId: "m01" } }] }])).toEqual([]);
  });
});

describe("l'orchestrateur joue bien le constat APRÈS le soir et AVANT la vague documentaire", () => {
  // LE GARDE EST ÉCRIT SUR LE PROCESSUS LUI-MÊME. L'ordre des vagues d'une
  // journée vit dans la suite des appels de `executerLesJours` ; une liste de
  // noms recopiée ici en ferait une seconde source, qui dériverait au premier
  // déplacement ([[un-plafond-vit-a-deux-endroits]]). Le banc lit donc le
  // texte de tag.mjs, et exige que chaque marqueur n'y paraisse QU'UNE FOIS :
  // un second site d'appel ne peut pas se cacher derrière le premier.
  const unique = (motif) => {
    const n = SOURCE_TAG.split(motif).length - 1;
    expect(n, `le marqueur ${motif} doit paraître exactement une fois dans tag.mjs (lu ${n})`).toBe(1);
    return SOURCE_TAG.indexOf(motif);
  };

  it("témoin positif : les vagues du matin, puis le soir, puis le constat, puis la vague documentaire", () => {
    // Le matin a DEUX sites (la pose du plan par la voie 1, puis la journée du
    // Mitarbeiter) : c'est le DERNIER qui doit précéder le soir.
    const matins = [...SOURCE_TAG.matchAll(/\{ moment: "matin" \}/g)].map((m) => m.index);
    expect(matins.length, "les deux vagues du matin : la voie 1 et la voie 2").toBe(2);
    const soir = unique('{ moment: "soir" }');
    const konstat = SOURCE_TAG.indexOf('{ moment: "konstat" }');
    const docu = unique("for (const entry of VAGUE_DOCUMENTAIRE)");
    expect(Math.max(...matins)).toBeLessThan(soir);
    expect(konstat).toBeGreaterThan(soir);
    expect(docu).toBeGreaterThan(konstat);
  });

  it("témoin positif : les deux familles qui portent un constat (ma-tag et les Ausgleich de schicht) sont jouées à la vague du constat", () => {
    expect(SOURCE_TAG).toContain('voie(tag, "mitarbeiter", null, { moment: "konstat" })');
    expect(SOURCE_TAG).toContain('voie(tag, "einsatzleiter", "schicht", { moment: "konstat" })');
  });

  it("témoin négatif : la vague A ne joue plus les constats (elle est explicitement bornée au matin)", () => {
    expect(SOURCE_TAG).toContain('avecAssistant(tag, "einsatzleiter", "schicht", { moment: "matin" })');
    // L'ancien appel sans moment aurait emporté le constat avec la pose du plan.
    expect(SOURCE_TAG).not.toContain('avecAssistant(tag, "einsatzleiter", "schicht");');
  });

  it("témoin négatif : aucune vague du constat ne se joue en PARALLÈLE d'une autre (le constat lit ce que le soir a écrit)", () => {
    const bloc = SOURCE_TAG.slice(SOURCE_TAG.indexOf('{ moment: "konstat" }'));
    const lignes = bloc.split("\n").slice(0, 6).join("\n");
    expect(lignes).toContain("await voie(");
    expect(lignes).not.toContain("Promise.all");
  });
});
