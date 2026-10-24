// ============================================================
//  SIM5 · T11 · 24.10.2026 — LES DÉCISIONS DU TRAIN 11, MESURÉES.
//
//  Ce banc épingle DEUX décisions tranchées par la coordination sous mandat,
//  sur les questions Q1 et Q3 que le lot T10 (« TEAMLEITER : NUR LESEN ») a
//  laissées ouvertes dans son RENDU.md. Il ne rejoue PAS le lot T10 : le banc
//  `sim5-teamleiter-nur-lesen.test.js` tient le tableau complet des 51
//  domaines. Celui-ci tient les DEUX points qui ont bougé, et leurs bords.
//
//  Il ne touche aucune base : aucune écriture, aucun magasin, aucun DOM.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  MATERIAL_SCHREIBT, DISPO_PLAN_SCHREIBT, SCHREIB_BEREICHE, DISPO_ALLOW,
  darfSchreiben, schreibRollen, ansichtenVon, unentziehbar, schreibRechteFehler,
} from "../lib/roles.js";
import { DISPO_CHAT_BEREICHE, darfDispoChatSchreiben } from "../modules/chat/logic.js";

// ============================================================
//  ① Q1 — `material` EST RENDU AU TEAMLEITER : UN ORDRE NOMMÉ BAT LA
//     RÈGLE GÉNÉRALE.
//
//  LE MOTIF, en deux Wortlaute qui se croisent sur deux Bereiche.
//   · 19.07 (roles.js l.924-927) NOMME le Teamleiter titulaire du geste :
//     « seul le Material-Manager, avec l'Einsatzleiter, le Chef et LE
//     TEAMLEITER, peut changer le matériel ; le reste ne fait que lire ».
//   · 24.10 (hotfix) pose une RÈGLE GÉNÉRALE (« tout ce qui n'est pas de son
//     travail il doit lire uniquement ») et NOMME un seul Bereich en propre :
//     « par exemple le Einsatztabelle il peut voir sans écrire ».
//  Donc : `material` revient (ordre nommé contre règle générale — la doctrine
//  déjà appliquée le 24.10 à `durchfuehrung`/`zeitbefund` par la clause 226 et
//  à `antraege` par la décision S30), et `plan` reste retiré (là, l'ordre
//  nommé joue dans l'AUTRE sens).
// ============================================================
describe("① T11/Q1 — le Teamleiter écrit de nouveau au Material, et toujours pas au Plan", () => {
  it("la liste du domaine est EXACTEMENT celle du socle d'avant le hotfix", () => {
    // La restitution est littérale, ordre compris : ce n'est pas une liste
    // neuve, c'est celle que le 19.07 avait écrite.
    expect(MATERIAL_SCHREIBT)
      .toEqual(["master", "chefin", "teamleiter", "einsatzleiter", "material"]);
    expect(SCHREIB_BEREICHE.material.standard).toEqual(MATERIAL_SCHREIBT);
    expect(schreibRollen("material")).toEqual(MATERIAL_SCHREIBT);
  });

  it("les DEUX Bereiche ont désormais DEUX réponses — et c'est le fond de la décision", () => {
    expect(darfSchreiben("material", "teamleiter")).toBe(true);
    expect(darfSchreiben("plan", "teamleiter")).toBe(false);
    // `MATERIAL_SCHREIBT` cesse donc d'être un sur-ensemble de
    // `DISPO_PLAN_SCHREIBT` : deux ordres nommés les tranchent séparément.
    expect(DISPO_PLAN_SCHREIBT).not.toContain("teamleiter");
    expect(DISPO_PLAN_SCHREIBT.every((r) => MATERIAL_SCHREIBT.includes(r))).toBe(true);
    expect(MATERIAL_SCHREIBT.every((r) => DISPO_PLAN_SCHREIBT.includes(r))).toBe(false);
  });

  it("la VUE n'a pas bougé d'un octet : il voyait les deux écrans, il les voit encore", () => {
    for (const v of ["material", "matverfolgung", "plan"]) {
      expect(ansichtenVon("teamleiter"), v).toContain(v);
    }
    expect(DISPO_ALLOW.teamleiter).toHaveLength(36);
  });

  it("PERSONNE D'AUTRE ne gagne ni ne perd ce droit — les quatorze autres profils, domaine `material`", () => {
    const autres = [...SCHREIB_BEREICHE.material.standard]
      .filter((r) => r !== "teamleiter").sort();
    expect(autres).toEqual(["chefin", "einsatzleiter", "master", "material"]);
    // et le titulaire du métier écrit toujours chez lui
    expect(darfSchreiben("material", "material")).toBe(true);
    for (const fremd of ["lohn", "kraftstoff", "fuhrpark", "verwaltung",
      "statistiker", "lnb", "unterkunft", "projektmanager", "qm",
      "fahrgemeinschaft"]) {
      expect(darfSchreiben("material", fremd), fremd).toBe(false);
    }
  });

  it("la case reste PARAMÉTRABLE — le défaut rendu par Q1 n'est pas un plafond (③ du lot T10)", () => {
    // La décision Q1 rend un DÉFAUT, elle ne re-protège rien : l'Administrator
    // peut toujours décocher le Teamleiter de `material`, et le recocher.
    expect(unentziehbar("material")).not.toContain("teamleiter");
    const sans = schreibRollen("material").filter((r) => r !== "teamleiter");
    expect(schreibRechteFehler("material", sans)).toBeNull();
    expect(darfSchreiben("material", "teamleiter", { material: sans })).toBe(false);
    expect(darfSchreiben("material", "teamleiter", { material: MATERIAL_SCHREIBT })).toBe(true);
  });
});

// ============================================================
//  ② LA CONSÉQUENCE DÉRIVÉE DE Q1 — LE FIL DE CHANTIER SE ROUVRE, ET
//     CE BANC LE MESURE AU LIEU DE LE SUPPOSER.
//
//  LE LOT T10 L'AVAIT RAPPORTÉE DANS L'AUTRE SENS (RENDU.md § « LES
//  CONSÉQUENCES RAPPORTÉES » ①) : le fil de chantier de la Disposition s'était
//  fermé pour le Teamleiter parce que le hotfix lui retirait LES DEUX Bereiche
//  dont ce droit se déduit. Q1 lui rend `material` ; et `darfDispoChatSchreiben`
//  (modules/chat/logic.js l.419-423) est une UNION — `DISPO_CHAT_BEREICHE.some`,
//  l.417 — pas une intersection. UN des deux suffit donc, et le fil SE ROUVRE.
//
//  RIEN N'A ÉTÉ POSÉ POUR LE REFERMER, et le motif est mesuré ici :
//   · passer l'union en intersection retirerait son propre fil au profil
//     `material`, qui n'a PAS `plan` — un profil perdrait un droit ;
//   · nommer le Teamleiter en exception dans ce fichier serait la seconde
//     autorité sur la même question que logic.js l.401-407 s'interdit depuis
//     le n°319, et contre le Wortlaut qui NOMME les trois profils du fil.
// ============================================================
describe("② T11 — le fil de chantier de la Disposition, droit DÉRIVÉ et mesuré", () => {
  it("le droit se déduit de l'UNION des deux Bereiche, et `material` seul suffit", () => {
    expect(DISPO_CHAT_BEREICHE).toEqual(["plan", "material"]);
    expect(darfDispoChatSchreiben("teamleiter")).toBe(true);
    // ...et il n'a QUE `material` : la preuve que c'est bien une union
    expect(darfSchreiben("material", "teamleiter")).toBe(true);
    expect(darfSchreiben("plan", "teamleiter")).toBe(false);
  });

  it("les trois profils que le Wortlaut nomme au fil y sont, tous les trois", () => {
    for (const r of ["einsatzleiter", "material", "teamleiter"]) {
      expect(darfDispoChatSchreiben(r), r).toBe(true);
    }
    // et la Geschäftsführung, qui porte les deux Bereiche
    expect(darfDispoChatSchreiben("chefin")).toBe(true);
    expect(darfDispoChatSchreiben("master")).toBe(true);
  });

  it("l'intersection coûterait un droit au profil `material` — la mesure qui ferme la porte à ce choix", () => {
    const intersection = (drole) =>
      DISPO_CHAT_BEREICHE.every((b) => darfSchreiben(b, drole));
    expect(intersection("material")).toBe(false);   // il perdrait SON fil
    expect(intersection("teamleiter")).toBe(false); // (et le Teamleiter avec)
    expect(darfDispoChatSchreiben("material")).toBe(true);
  });

  it("le fil n'est PAS une place publique : les autres profils restent dehors", () => {
    for (const r of ["lohn", "verwaltung", "statistiker", "qm", "lnb",
      "fuhrpark", "kraftstoff", "unterkunft", "projektmanager",
      "fahrgemeinschaft", "mitarbeiter"]) {
      expect(darfDispoChatSchreiben(r), r).toBe(false);
    }
    expect(darfDispoChatSchreiben(null)).toBe(false);
  });

  it("et il se REFERME par la matrice, pas par une exception : décocher les DEUX suffit", () => {
    expect(darfDispoChatSchreiben("teamleiter",
      { plan: ["master"], material: ["master"] })).toBe(false);
    // un seul des deux recoché le rend
    expect(darfDispoChatSchreiben("teamleiter",
      { plan: ["master"], material: ["master", "teamleiter"] })).toBe(true);
  });
});
