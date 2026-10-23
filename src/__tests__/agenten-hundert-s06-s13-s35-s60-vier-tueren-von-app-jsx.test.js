// ============================================================
//  05.09.2026 · SUPERVISEUR DES CENT — CONFIRMATION À BLANC.
//
//  QUATRE CORRECTIONS DE QUATRE SCÉNARIOS DIFFÉRENTS, TOUTES DANS
//  `src/legacy/App.jsx`, TOUTES SANS BANC. Leur `beweis` commun, mot pour
//  mot dans les .fix.json : « npx eslint src/legacy/App.jsx — propre ».
//
//  Un linter dit qu'un fichier PARSE. Il dira exactement la même chose le jour
//  où la ligne corrigée disparaîtra. Ces quatre-là sont donc des corrections
//  vivantes que rien ne retient — c'est précisément ce que la règle du 05.09
//  interdit : « un correctif est confirmé quand un banc PROUVE ce qu'il
//  prétend ».
//
//   · S06 (06.fix ③) — « Der Nachweis, der zurückkam ». Le dialogue de refus
//     d'un LN affichait `${r.baustelle}` et `${r.datum}` : DEUX CHAMPS QUI
//     N'EXISTENT SUR AUCUNE LIGNE de cet écran (les rows portent `title` et
//     `dd`). La question posée avant de refuser disait donc « — », sans
//     chantier ni date, à un homme qui a douze lignes sous les yeux. Refuser
//     le mauvais Nachweis était à un clic.
//   · S13 (13.fix ②) — l'écran nommé « Speicher » ne disait pas où vit la
//     sauvegarde. Une LIGNE (pas un bouton : on ne double pas une porte, on la
//     nomme) renvoie à System-Health · Datensicherung.
//   · S35 (35.fix ⑧) — la bascule du régime documentaire est une DÉCISION :
//     `frage()` avant l'acte, `gefahr` vers le régime strict, okLabel qui dit
//     ce qu'on signe.
//   · S60 (60.fix ②) — le sélecteur de semaine n'avait pas de nom : trois
//     commandes muettes (deux chevrons + un select), donc KW38 inatteignable
//     pour qui ne voit pas les icônes.
//
//  À BLANC, ET SUR LE TEXTE DE LA SOURCE (banc KETTE, comme la maison en tient
//  déjà pour App.jsx) : rien n'est rendu, rien n'est cliqué, aucun navigateur.
// ============================================================
import { describe, it, expect } from "vitest";
import { koerperAb } from "./_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import auto from "../i18n.auto.js";

const APP = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
const LANGUES = ["fr", "en", "tr", "pl", "ro"];
const traduit = (mot) => LANGUES.every((l) => Object.prototype.hasOwnProperty.call(auto[l], mot));

describe("S06 — le dialogue de refus NOMME le Nachweis qu'il va refuser", () => {
  const ABLEHNEN = (() => {
    const i = APP.indexOf('frage({titel:tt("Leistungsnachweis ablehnen?")');
    return i > 0 ? koerperAb(APP, i) : "";
  })();

  it("LE DÉFAUT NE PEUT PAS REVENIR : les deux champs fantômes ont quitté CE dialogue", () => {
    // `r.baustelle` et `r.datum` n'existent sur aucune ligne de l'écran LN.
    // Ailleurs dans App.jsx d'autres `r` les portent légitimement : ce qui est
    // tenu ici, c'est la boîte de refus du Leistungsnachweis, et elle seule.
    expect(ABLEHNEN, "le dialogue de refus doit exister").not.toBe("");
    expect(ABLEHNEN).not.toContain("${r.baustelle}");
    expect(ABLEHNEN).not.toContain("${r.datum}");
  });

  it("le dialogue affiche les DEUX vrais champs de la ligne : le chantier et sa date", () => {
    // `title` et `dd` : c'est ce que `rows.push({bi,d,title,dd,team,sak,D,rec})`
    // construit, et c'est ce que les deux autres dialogues du même écran
    // (akzeptanzZurueck) employaient déjà. Une seule forme pour un seul fait.
    const ablehnen = APP.slice(APP.indexOf('frage({titel:tt("Leistungsnachweis ablehnen?")'));
    expect(ablehnen.slice(0, 900))
      .toContain('text:`${r.title||"—"}${r.dd?" · "+dateLabel(r.dd):""}`');
  });

  it("et le motif reste OBLIGATOIRE et VIDE au départ — le n°27 tient", () => {
    // Un motif pré-rempli accuse le déposant d'un défaut que personne n'a
    // constaté. La correction S06 nomme le Nachweis ; elle ne rouvre pas
    // cette porte-là.
    const ablehnen = APP.slice(APP.indexOf('frage({titel:tt("Leistungsnachweis ablehnen?")'), APP.indexOf('frage({titel:tt("Leistungsnachweis ablehnen?")') + 1400);
    expect(ablehnen).toContain("pflicht:true");
    expect(ablehnen).not.toContain("unleserlich / unvollständig");
  });
});

describe("S13 — l'écran « Speicher » dit enfin où vit la sauvegarde", () => {
  const RENVOI = "Dieser Bereich gibt nur Dateien frei. Vollbackup, Wiederherstellungspunkte und Rückwege stehen unter System-Health · Datensicherung (Administrator).";

  it("le renvoi existe, et il passe par tt() comme tout texte d'écran", () => {
    expect(APP).toContain(`{tt("${RENVOI}")}`);
  });

  it("c'est une LIGNE, pas un second bouton — on ne double pas une porte", () => {
    // La forme est le fond : deux boutons de restauration à deux endroits,
    // c'est deux vérités possibles sur le même geste.
    const i = APP.indexOf(RENVOI);
    expect(i, "le renvoi doit être dans SpeicherView").toBeGreaterThan(0);
    expect(APP.slice(i - 200, i)).toContain('<div className="hint">');
  });

  it("il est posé AVANT la liste des Leistungsnachweise — là où le mesureur a cherché", () => {
    expect(APP.indexOf(RENVOI)).toBeLessThan(APP.indexOf("LEISTUNGSNACHWEISE JE WOCHE"));
  });

  it("et il est lisible dans les cinq langues", () => {
    expect(traduit(RENVOI), "le renvoi doit exister en fr/en/tr/pl/ro").toBe(true);
  });
});

describe("S35 — changer le régime documentaire est une DÉCISION, pas un clic", () => {
  const bloc = () => {
    const i = APP.indexOf("const dokRegelWechseln=async(r)=>{");
    expect(i, "dokRegelWechseln doit exister").toBeGreaterThan(0);
    return koerperAb(APP, i);
  };

  it("la bascule passe par frage() AVANT tout appel de la porte", () => {
    const b = bloc();
    expect(b).toContain('frage({titel:tt("Sperrregel für die Planung ändern?")');
    expect(b.indexOf("frage(")).toBeLessThan(b.indexOf("dokumentRegelSetzen"));
    expect(b).toContain("if(!await frage(");
  });

  it("elle porte le DANGER quand elle va vers le régime strict — et lui seul", () => {
    // `auch_fehlend` bloque immédiatement tous les hommes à dossier incomplet.
    // C'est ce que Wilfrid a maintenu le 05.09 (décision 13) : le régime reste,
    // donc l'écran doit dire ce qu'il coûte.
    expect(bloc()).toContain('gefahr:r==="auch_fehlend"');
  });

  it("le okLabel dit ce qu'on signe, et les deux régimes sont décrits", () => {
    const b = bloc();
    expect(b).toContain('okLabel:tt("Regel ändern")');
    expect(b).toContain("Streng: ohne hinterlegten Nachweis keine Planung.");
    expect(b).toContain("Standard: eine unvollständige Akte hält den Betrieb nicht an;");
  });

  it("et le compte des hommes nouvellement bloqués est DIT, pas avalé", () => {
    expect(bloc()).toContain('tt("Mitarbeiter neu gesperrt")');
  });

  it("les quatre mots de la décision vivent dans les cinq langues", () => {
    for (const mot of ["Sperrregel für die Planung ändern?", "Regel ändern",
      "Mitarbeiter neu gesperrt"]) {
      expect(traduit(mot), `${mot} doit être traduit 5/5`).toBe(true);
    }
  });
});

describe("S60 — les trois commandes de la semaine ont un nom", () => {
  it("les deux chevrons portent aria-label ET title — jamais l'un sans l'autre", () => {
    expect(APP).toContain('<button aria-label={tt("Vorherige Woche")} title={tt("Vorherige Woche")}');
    expect(APP).toContain('<button aria-label={tt("Nächste Woche")} title={tt("Nächste Woche")}');
  });

  it("le sélecteur de semaine se nomme lui aussi — c'est par lui qu'on atteint KW38", () => {
    // 08.10.2026 · Wortlaut 459 : la liste native est devenue <JosanWahl>, meme verrou.
    expect(APP).toMatch(/<(?:select|JosanWahl) aria-label=\{tt\("Woche wählen"\)\} title=\{tt\("Woche wählen"\)\}/);
  });

  it("les trois mots sont dans les cinq langues (la dette rendue le 05.09 est payée)", () => {
    for (const mot of ["Vorherige Woche", "Nächste Woche", "Woche wählen"]) {
      expect(traduit(mot), `${mot} doit être traduit 5/5`).toBe(true);
    }
  });
});
