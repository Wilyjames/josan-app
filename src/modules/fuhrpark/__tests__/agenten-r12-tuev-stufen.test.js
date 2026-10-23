// ------------------------------------------------------------
//  R12 · FUHRPARK — LES TROIS ECHELONS DU TUV N'ONT PAS DE PLANCHER,
//  ET LA CLOCHE APPELLE « PLANIFIER » CE QUI EST DEJA EXPIRE.
//
//  CE QUI L'A FAIT NAITRE (lecture du 02.09) : le Wortlaut du 23.07
//  dit « 1er Meldung 2 mois avant, 2e 1 mois avant, 3e 1 semaine
//  avant ». La regle est ecrite en une ligne, logic.js l.684 :
//
//      return TUEV_STUFEN.filter((s) => tage <= s).map(…)
//
//  Il n'y a que la borne HAUTE. Pour un vehicule dont le TUV a expire
//  il y a deux ans, `tage` vaut -730 et les TROIS echelons sont donc
//  « atteints » : 60, 30 et 7. `FuhrparkWaechter.jsx` l.30-46 en fait
//  SIX notifications (trois familles x deux destinataires), et il
//  choisit son titre et sa priorite sur le seul `stufe` :
//
//      prioritaet: stufe <= 7 ? "kritisch" : stufe <= 30 ? "hoch" : "normal",
//      titel: stufe <= 7 ? "TÜV läuft JETZT ab" : "TÜV-Termin planen",
//
//  alors que le TEXTE, lui, sait deja lire `tage < 0` et ecrit
//  « TÜV ist ABGELAUFEN ». La meme cloche dit donc, sur la meme
//  voiture, « TÜV-Termin planen » en priorite NORMALE et
//  « TÜV ist ABGELAUFEN » dans le corps. Le titre ment sur son texte.
//
//  CE QUI EST MESURE ICI :
//   ① la fonction pure sur un TUV expire de deux ans ;
//   ② le meme sur un TUV expire d'un seul jour ;
//   ③ KETTE — la source de la sentinelle : titre et priorite ne
//      lisent jamais `tage`, seulement `stufe` ;
//   ④ un TUV expire ne peut pas RENAITRE : rien ne distingue les
//      trois familles d'une voiture perimee de celles d'une voiture
//      a echeance proche ;
//   ⑤ ce qui tient : rien avant 60 jours, tout apres, aucune
//      exception sur une date absente ou illisible.
//
//  Rubriques R12 : A4 (les declencheurs), A5 (les bords), A12 (le
//  temps), A13 (le message qui ment).
// ------------------------------------------------------------
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { TUEV_STUFEN, tuevMeldungStufen } from "../logic.js";

const WAECHTER = readFileSync(new URL("../components/FuhrparkWaechter.jsx", import.meta.url), "utf8");

/** Un « maintenant » fixe, loin de tout bord d'heure d'ete. */
const JETZT = new Date("2026-09-02T12:00:00.000Z");

describe("R12 — l'echelier du TUV n'a pas de plancher", () => {
  it("① UNIT — un TUV expire depuis deux ans declenche encore les TROIS echelons", () => {
    const stufen = tuevMeldungStufen({ id: "f1", kennzeichen: "DA-TU 1", tuevBis: "2024-09-02" }, JETZT);
    // REPARE 02.09.2026 (regle retenue Q59) : un TUV deja perime n'est plus un
    // echelier, c'est UNE seule relance, la plus urgente. L'assertion qui
    // attendait encore [60,30,7] mesurait le defaut, pas la regle.
    expect(
      stufen,
      "logic.js — `TUEV_STUFEN.filter((s) => tage <= s)` n'avait aucune borne basse : un TUV perime ouvrait tout l'echelier",
    ).toHaveLength(1);
    expect(stufen.map((s) => s.stufe), "une seule famille, la plus urgente").toEqual([7]);
    expect(stufen[0].abgelaufen, "et l'expiration se nomme a la source").toBe(true);
  });

  it("② UNIT — expire d'UN SEUL jour, la voiture recoit deja les trois echelons", () => {
    const stufen = tuevMeldungStufen({ id: "f2", kennzeichen: "DA-TU 2", tuevBis: "2026-09-01" }, JETZT);
    expect(stufen).toHaveLength(1);
  });

  it("③ KETTE — le titre et la priorite de la cloche ignorent `tage`, que le texte lit pourtant", () => {
    // Le corps du message SAIT distinguer l'expire : `tage < 0 ? … ABGELAUFEN`.
    expect(WAECHTER, "le texte, lui, lit tage").toMatch(/tage\s*<\s*0/);
    // Le titre et la priorite, non : ils ne lisent que `stufe`.
    const titelZeile = (WAECHTER.match(/titel:.*/g) || []).join("\n");
    const prioZeile = (WAECHTER.match(/prioritaet:.*/g) || []).join("\n");
    // REPARE 02.09.2026 : l'expiration est desormais NOMMEE a la source
    // (`abgelaufen`, = `tage < 0`), et le titre comme la priorite la lisent —
    // le regex accepte donc les deux ecritures du meme jugement.
    expect(
      titelZeile + prioZeile,
      "FuhrparkWaechter.jsx — le titre et la priorite doivent lire l'expiration, comme le texte",
    ).toMatch(/abgelaufen|tage/);
  });

  it("④ UNIT — rien dans la sortie ne distingue « bientot » de « depuis longtemps »", () => {
    const bald = tuevMeldungStufen({ id: "f3", tuevBis: "2026-10-15" }, JETZT);   // dans ~43 jours
    const tot = tuevMeldungStufen({ id: "f4", tuevBis: "2020-01-01" }, JETZT);    // expire depuis 6 ans
    // La sortie ne porte que { stufe, tage } : le consommateur doit refaire le
    // jugement lui-meme, et la sentinelle ne le fait qu'a moitie (texte oui,
    // titre et priorite non). La regle merite un drapeau explicite.
    expect(bald.every((s) => "abgelaufen" in s)).toBe(true);
    expect(
      tot.every((s) => s.abgelaufen === true),
      "logic.js:678-685 — la fonction rend { stufe, tage } et rien d'autre : l'expiration n'est pas nommee a la source",
    ).toBe(true);
  });
});

describe("R12 — ce qui tient (mesure de protection)", () => {
  it("⑤ SAIN — a 200 jours de l'echeance, la cloche se tait", () => {
    expect(tuevMeldungStufen({ id: "f5", tuevBis: "2027-06-01" }, JETZT)).toEqual([]);
  });

  it("⑥ SAIN — les trois echelons du Wortlaut sont bien 60 / 30 / 7", () => {
    expect(TUEV_STUFEN).toEqual([60, 30, 7]);
  });

  it("⑦ SAIN — une date absente, vide ou illisible ne jette aucune exception", () => {
    expect(tuevMeldungStufen(null, JETZT)).toEqual([]);
    expect(tuevMeldungStufen({ id: "f6" }, JETZT)).toEqual([]);
    expect(tuevMeldungStufen({ id: "f7", tuevBis: "" }, JETZT)).toEqual([]);
    expect(tuevMeldungStufen({ id: "f8", tuevBis: "kein Datum" }, JETZT)).toEqual([]);
  });

  it("⑧ SAIN — un vehicule stillgelegt est ecarte AVANT l'echelier (source)", () => {
    expect(WAECHTER).toContain('f.status === "stillgelegt"');
  });

  // BUGS-947 S137-2 / S137-1 : la cle porte maintenant la DATE et l ETAT, pas
  // le seul etage. Un TÜV perime rend `stufe` 7 — la MEME cle que l etage
  // « moins d une semaine » : la cloche critique « TÜV ist ABGELAUFEN » ne
  // partait donc jamais dans une session qui avait deja vu l etage 7. Et sans
  // la date, une TÜV repoussee puis echue a nouveau ne donnait rien de neuf.
  // Ce que la clause garde est intact : l id est DETERMINISTE (il se derive du
  // vehicule et de son etat, jamais d un aleatoire ou d une horloge), donc la
  // cloche remplace au lieu d empiler.
  it("⑨ SAIN — les ids sont deterministes : la cloche remplace, elle n'empile pas", () => {
    expect(WAECHTER).toContain("`fz-tuev:${f.id}:${f.tuevBis || \"-\"}:${abgelaufen ? \"abgelaufen\" : stufe}`");
    expect(WAECHTER, "aucune part d aleatoire ni d horloge dans la cle")
      .not.toMatch(/const key = [^;]*(Math\.random|Date\.now|new Date\(\))/);
  });
});
