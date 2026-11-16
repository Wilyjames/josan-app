// ============================================================
//  T44 · P3 P53 — LES ANCRES DE TEST QUI MANQUAIENT.
//  Un `data-anker` ne change AUCUN comportement : il ne sert qu'aux bancs et
//  aux captures. D'où : aucun interrupteur (fiche 41-P53).
//  Trois ancres sur quatre sont posées ici. La quatrième,
//  `ma-profil-foto-datei`, N'EST PAS posée : à sa ligne d'origine
//  (App.jsx:21661) elle vit dans `MaProfil`, qui n'est JAMAIS monté
//  (MQ_PROFIL=true, App.jsx:654). L'écran vivant est ProfilMaquette.jsx:394,
//  dont l'écrivain unique est a2-ma (ordre M5) — ce banc épingle les deux
//  faits pour que personne ne la pose au mauvais endroit.
//  ROUGE sur la base 8b2c35a640 : les trois ancres n'y sont pas.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync("src/legacy/App.jsx", "utf8");
const ANTR = readFileSync("src/modules/antraege/components/SonstigeAntraegeBereich.jsx", "utf8");
const PROFIL = readFileSync("src/modules/ma-profil/ProfilMaquette.jsx", "utf8");

describe("P53 · les ancres posées", () => {
  it("konto-passwort-speichern est sur le bouton qui enregistre le mot de passe", () => {
    const l = APP.split("\n").find((x) => x.includes('data-anker="konto-passwort-speichern"'));
    expect(l, "la ligne du bouton").toBeTruthy();
    expect(l).toContain('className="btn-prim"');
    expect(l).toContain("Passwort speichern");
  });

  it("einsatzleiter-plan-kasten-nommer est sur le champ qui nomme le Kasten, avec son identité à côté", () => {
    const l = APP.split("\n").find((x) => x.includes('data-anker="einsatzleiter-plan-kasten-nommer"'));
    expect(l, "la ligne du nommage").toBeTruthy();
    expect(l).toContain('className="k2-name-edit"');
    expect(l).toContain("data-id={bi}");   // schéma K16 : l'ancre reste stable, l'identité voyage à côté
  });

  it("antrag.papierkorb est sur la carte du Papierkorb, avec data-id", () => {
    const l = ANTR.split("\n").find((x) => x.includes('data-anker="antrag.papierkorb"'));
    expect(l, "la carte du Papierkorb").toBeTruthy();
    expect(l).toContain('className="kf-item grau"');
    expect(l).toContain("data-id={a.id}");
  });

  it("chaque ancre neuve n'a qu'UN porteur, et ne double aucune ancre déjà là (schéma K16)", () => {
    for (const [src, nom] of [[APP, "konto-passwort-speichern"], [APP, "einsatzleiter-plan-kasten-nommer"], [ANTR, "antrag.papierkorb"]]) {
      expect((src.match(new RegExp(`data-anker="${nom.replace(".", "\\.")}"`, "g")) || []).length, nom).toBe(1);
    }
    //  l'élément porteur n'avait aucune ancre avant : on en ajoute une, on n'en écrase aucune.
    for (const [src, balise] of [[APP, '<button className="btn-prim" data-anker="konto-passwort-speichern"'],
                                 [APP, '<label className="k2-name-edit" data-anker="einsatzleiter-plan-kasten-nommer" data-id={bi}'],
                                 [ANTR, '<div className="kf-item grau" data-anker="antrag.papierkorb" data-id={a.id}>']]) {
      expect(src, balise.slice(0, 40)).toContain(balise);
      expect(balise.match(/data-anker=/g).length).toBe(1);
    }
  });

  it("ma-profil-foto-datei : NON posée — sa ligne d'origine est dans un écran mort, et l'écran vivant a un autre écrivain", () => {
    expect(APP).toContain("const MQ_PROFIL=true");            // MaProfil n'est jamais monté
    expect(APP).not.toContain('data-anker="ma-profil-foto-datei"');
    expect(PROFIL).toContain('id="pfFoto"');                   // l'entrée vivante, chez a2-ma
    expect(PROFIL).not.toContain('data-anker="ma-profil-foto-datei"');
  });
});
