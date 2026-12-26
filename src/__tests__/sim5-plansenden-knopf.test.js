// ============================================================
//  SIM5 · LA LIGNE « PLAN SENDEN » — RE-VISÉE DU 24.10.2026.
//
//  CE BANC ÉPINGLAIT UN ÉCRAN QUE PROPRIETAIRE A DEPUIS DÉCIDÉ AUTREMENT, et il
//  faut le dire avant tout le reste. Sa première forme mesurait un BOUTON
//  monté dans la `header.mainbar`, à côté du `<WeekPicker/>`, dont seul le
//  GABARIT était en cause : « mettre le bouton là là-bas est tout sauf
//  esthétique et premium, change ça ». DOUZE clauses tenaient ce dessin.
//
//  LE SECOND ORDRE PÉRIME LE PREMIER, et il ne parle pas de style mais
//  d'EMPLACEMENT (capture à l'appui, mot pour mot) :
//
//    « Ce n'est pas là-bas que tu dois mettre ce bouton... ça surcharge et
//      c'est pas beau... Mets ça dans le Planungsassistent... ce paramètre
//      doit venir à la ligne après Zwilling... ça doit être premium. Le
//      chiffre entre parenthèses... si c'est le nombre de personnes qui
//      n'ont pas encore reçu leur plan, c'est très faux. Quand on clique, ça
//      doit envoyer le planning chez tous les mitarbeiter ; si un
//      mitarbeiter a déjà reçu le planning, ça ne doit plus envoyer à ce
//      mitarbeiter-là. »
//
//  Le premier mot disait « corrige le gabarit », le second dit « l'endroit
//  est faux ». On ne pouvait pas garder les deux : un banc qui asserte le
//  montage dans la barre rend FAUX un écran que Proprietaire a demandé ailleurs.
//  La version déménagée est de surcroît celle qui SERT EN PRODUCTION
//  (lignée `hotfix-uk-jeton-manuell`), et elle porte plus que l'emplacement —
//  elle corrige aussi le sens du compteur et le renvoi inutile.
//
//  LE COMPTE EXACT, parce qu'une re-visée se juge au chiffre et pas au mot :
//  DOUZE clauses avant, QUATORZE après. Aucune n'a été retirée en gardant
//  son objet ; SIX ont PERDU leur objet, et c'est autre chose. Elles
//  mesuraient la FORME d'un bouton de barre dans la feuille — `flex:0 0
//  auto` qui l'empêche de flotter, hauteur et rayon par les jetons, le
//  plancher `--tap` au doigt, les six états, le badge `.plansend-n`, la
//  couleur venue des jetons d'état. Le composant ne porte plus la classe
//  `plansend` : ces six clauses ne tiendraient plus un écran, elles
//  tiendraient des RÈGLES CSS QUE PLUS RIEN N'APPLIQUE. On ne garde pas une
//  digue devant un terrain qui n'est plus là. (Les règles `.mainbar
//  .plansend` dorment encore dans `src/styles.js` — leur retrait est un
//  geste de feuille, pas de banc, et il ne se fait pas dans une fonte.)
//  DEUX clauses sont RETOURNÉES, mot pour mot sur le même objet : « il porte
//  la classe de la barre » devient « il ne la porte plus », et « App.jsx
//  n'est pas touché, le montage reste à côté du WeekPicker » devient « le
//  montage vit après Zwilling ». C'est l'ordre de Proprietaire qui les retourne,
//  pas une commodité de mesure.
//
//  CE QUI N'A PAS BOUGÉ, et que ce banc continue de tenir mot pour mot : le
//  fabricant unique (`../planSenden.js`), la digue du Wortlaut 444 (aucune
//  couleur en dur), les mots par `tt()`, le refus du grand bouton sombre, le
//  chiffre qui ne se lit pas dans le libellé brut, et le silence quand il
//  n'y a rien à dire.
//
//  CE BANC MESURE LA SOURCE, jamais des pixels.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ZEILE = readFileSync(fileURLToPath(
  new URL("../modules/einsatzsteuerung/components/PlanSendenKnopf.jsx", import.meta.url)), "utf8");
const APP = readFileSync(fileURLToPath(new URL("../legacy/App.jsx", import.meta.url)), "utf8");

describe("Plan senden ① — la ligne a QUITTÉ la barre pour le Planungsassistent", () => {
  it("le montage vit après Zwilling, dans l'assistant — plus à côté du WeekPicker", () => {
    expect(APP, "la ligne est montée dans le Planungsassistent")
      .toMatch(/<PlanSendenZeile data=\{data\} week=\{week\}/);
    expect(APP, "le montage ne colle plus au sélecteur de semaine")
      .not.toMatch(/<WeekPicker[^>]*\/>\}\{view==="plan"&&week&&<PlanSenden/);
  });

  it("LE DÉFAUT d'origine est parti : plus de grande action sombre dans ce fichier", () => {
    expect(ZEILE, "`btn-dark` était le gabarit de l'appel à l'action de PAGE")
      .not.toMatch(/btn-dark/);
  });

  it("il ne porte plus aucune classe de la barre : le dessin de la barre est abandonné", () => {
    expect(ZEILE, "`plansend` était la classe du bouton de barre").not.toMatch(/plansend["'\s]/);
    expect(ZEILE, "il n'est plus un enfant de `.mainbar`").not.toMatch(/mainbar/);
  });
});

describe("Plan senden ② — même langage visuel que la ligne Zwilling", () => {
  it("elle est une ligne de l'assistant, pliable comme ses voisines", () => {
    expect(ZEILE, "le conteneur est celui des lignes de l'assistant").toMatch(/DispoFalte/);
    expect(ZEILE, "elle se nomme pour l'assistant").toMatch(/k="plan-senden"/);
  });

  it("l'action est un `linkbtn`, discrète — pas un bouton plein", () => {
    expect(ZEILE, "l'action porte le gabarit discret de la maison")
      .toMatch(/className="linkbtn"/);
  });

  it("l'étiquette est en gras et l'état discret, comme la ligne Zwilling", () => {
    expect(ZEILE, "étiquette en gras").toMatch(/<b>📨 \{tt\("Plan senden"\)\}<\/b>/);
    expect(ZEILE, "état en petit, discret").toMatch(/className="fns"/);
  });
});

describe("Plan senden ③ — le compteur dit la vérité, pas un total", () => {
  it("le chiffre est CEUX QUI N'ONT PAS REÇU, jamais le nombre d'eingeplante", () => {
    expect(ZEILE, "« si c'est le nombre de personnes qui n'ont pas encore reçu leur plan, c'est très faux »")
      .toMatch(/const n = lage\.zuSenden\.length/);
    expect(ZEILE, "le total ne sert que de dénominateur, pas de compteur")
      .toMatch(/\$\{n\} \/ \$\{lage\.mitFiche\.length\}/);
  });

  it("quand tout le monde a reçu, la ligne le dit et l'action se tait", () => {
    expect(ZEILE, "la phrase du cas « tout le monde a reçu »")
      .toMatch(/An alle Eingeplanten gesendet/);
    expect(ZEILE, "l'action n'apparaît que s'il reste quelqu'un à servir")
      .toMatch(/\{n > 0 && <button/);
  });

  it("la seconde dette — reçu AVANT une modification — se lit EN TOUTES LETTRES", () => {
    expect(ZEILE, "une couleur seule ne se lit pas : il faut les mots")
      .toMatch(/lage\.veraltet\.length === 1 \? tt\("Änderung noch nicht gesendet"\) : tt\("Änderungen noch nicht gesendet"\)\}/);   // revue 11.11 (P031-F3) : le singulier juste, toujours en toutes lettres
    expect(ZEILE, "et elle compte les concernés").toMatch(/lage\.veraltet\.length/);
  });
});

describe("Plan senden ④ — le comportement : un seul fabricant, et pas de renvoi inutile", () => {
  it("le corps de l'envoi reste le fabricant UNIQUE", () => {
    expect(ZEILE, "un seul fabricant pour l'app et pour WhatsApp")
      .toMatch(/from "\.\.\/planSenden\.js"/);
    expect(ZEILE, "aucun envoi écrit à la main dans la vue").not.toMatch(/fetch\(|supabase\./);
  });

  it("le clic n'envoie QU'À CEUX qui n'ont pas reçu", () => {
    expect(ZEILE, "« si un mitarbeiter a déjà reçu le planning, ça ne doit plus envoyer à ce mitarbeiter-là »")
      .toMatch(/nurNeue: true/);
  });

  it("elle se tait sans droit, sans semaine, ou quand personne n'est planifié", () => {
    //  27.10.2026 R3.3 (Koordinator-Entscheid, kein neues Recht) : le droit
    //  d'envoyer est nommé PAR role_permissions — `schreiben.plan`, dont les
    //  porteurs mesurés sont exactement master/chefin/einsatzleiter
    //  (r33-schreiben-plan-halter-pglite). La liste figée est partie.
    //  30.10.2026 · QCM C11 (Inhaber) : « une seule source pour écrire et envoyer » — la MÊME
    //  question que l'écriture de l'Einsatztabelle (`darfSchreiben("plan", …)`, surcharge comprise).
    expect(ZEILE, "le droit d'envoyer est celui d'écrire le plan")
      .toMatch(/darfSchreiben\("plan", drole, /);
    expect(ZEILE).not.toMatch(/\["master", "chefin", "einsatzleiter"\]\.includes/);
    //  24.10.2026 — CETTE LIGNE ÉPINGLAIT `lage.mitFiche.length`, ET LE CODE DIT
    //  MAINTENANT `lage.alle.length`. Ce n'est pas un relâchement : c'est
    //  l'URGENCE KW44 (`bee692b87`, en ligne) — la ligne doit PARAÎntRE quand des
    //  eingeplante n'ont pas de fiche, justement pour le DIRE ; se taire alors
    //  aurait caché le cas que Proprietaire voulait voir. L'intention de la clause,
    //  écrite dans son titre, ne bouge pas d'un mot : la ligne se tait sans
    //  droit, sans semaine, ou quand PERSONNE n'est planifié — et `alle` dit
    //  « personne » plus justement que `mitFiche`, qui disait « personne avec
    //  fiche ». Le banc n'avait pas été re-visé avec le code : il est rouge EN
    //  PRODUCTION depuis cette pose, et c'est la fonte du train 11 qui l'a vu.
    expect(ZEILE, "une ligne qui ne peut rien n'a rien à montrer")
      .toMatch(/if \(!darf \|\| !week \|\| !lage\.alle\.length\) return nachziehen/);
    //  26.12. (JUMEAU-2) : personne n'est planifié, mais quelqu'un avait dit oui et l'ignore → une phrase, jamais sans droit ni semaine.
    expect(ZEILE).toMatch(/const nachziehen = darf && week && !aktenFehlen \? <ZusagenNachziehen /);
    expect(ZEILE, "et l'ancienne garde, qui taisait les eingeplante sans fiche, ne revient pas")
      .not.toMatch(/!lage\.mitFiche\.length\) return null/);
  });
});

describe("Plan senden ⑤ — la digue du Wortlaut 444 tient", () => {
  it("aucune couleur en dur dans la ligne neuve", () => {
    expect(ZEILE, "pas un hexadécimal").not.toMatch(/#[0-9a-fA-F]{3,6}\b/);
    expect(ZEILE, "pas un rgb()").not.toMatch(/\brgba?\(/);
    expect(ZEILE, "pas un font-weight littéral").not.toMatch(/font-?[Ww]eight/);
  });

  it("tous les mots visibles passent par `tt()` — aucun littéral nu à l'écran", () => {
    for (const mot of ["Plan senden", "haben den Plan noch nicht erhalten",
      "An alle Eingeplanten gesendet", "Änderungen noch nicht gesendet",
      "Plan an alle senden"]) {
      expect(ZEILE, `« ${mot} » doit passer par tt()`)
        .toMatch(new RegExp('tt\\("' + mot.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + '"\\)'));
    }
  });
});
