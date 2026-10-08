// ============================================================
//  28.08 · DÉFAUT n°406 — « NUR-LESE-ZUGRIFF » AVAIT RENDU LE
//  FAHRZEUGPOSTFACH ILLISIBLE.
//
//  MESURÉ À L'ÉCRAN, EN PRODUCTION, AVEC SON DIFFÉRENTIEL (rapport
//  docs/AUTOPILOT/V10/R12-A1-POSTFACH-ADAC-VERSICHERUNG-LESEN.json,
//  captures r12-lesen-fuhrpark-A-postfach.jpeg et
//  r12-lesen-kraftstoff-A-postfach.jpeg) : le MÊME écran, le MÊME
//  véhicule P-R12-FLOTTE, ses MÊMES deux documents.
//
//    rôle `fuhrpark`   → clic sur « 📮 Postfach öffnen » → la boîte
//                        s'ouvre, les deux documents se lisent
//                        (r12-adac-ausweis.pdf, r12-adac-ausweis-2.pdf).
//    rôle `kraftstoff` → le bandeau « Nur-Lese-Zugriff » est là, la
//                        carte du véhicule est là, la pastille annonce
//                        « 2 DOKUMENT(E) » — et le clic sur le MÊME
//                        bouton n'ouvre RIEN. Aucune boîte, aucun
//                        document, aucun motif.
//
//  CE QUE LE WORTLAUT DEMANDE, VERBATIM (entrée 23) : « Le
//  KRAFTSTOFF-MANAGER a accès COMPLET au FUHRPARK, mais en LECTURE
//  SEULE (nur lesen) : il VOIT TOUT (véhicules, Zuordnungen,
//  TÜV/Wartung, Ereignisse, Fahrten, Versicherungen, Kfz-Kosten,
//  POSTFACH, Führerscheine, ADAC, protocoles) et ne peut RIEN
//  modifier. » La phrase a DEUX moitiés. Le code n'en tenait qu'une.
//
//  LA CAUSE, exacte et étroite. Le garde de lecture seule
//  (FuhrparkBereich.jsx) enveloppe TOUT le Fuhrpark dans un
//  `<fieldset disabled>`. C'est un bon garde : HTML neutralise ainsi
//  TOUS les contrôles de FORMULAIRE descendants, donc aucun bouton
//  d'écriture ne peut être oublié, même ajouté plus tard. Mais il
//  neutralise EXACTEMENT de la même façon les contrôles qui
//  n'écrivent rien et ne font qu'OUVRIR UNE LECTURE. Or les documents
//  du Fahrzeugpostfach ne vivent QUE dans la boîte <FahrzeugPostfach>,
//  et cette boîte ne s'ouvrait QUE par un `<button>`. Le garde
//  d'écriture avalait donc la seule porte de lecture.
//
//  LA CORRECTION, la plus étroite qui existe : un geste qui n'écrit
//  rien cesse d'être un contrôle de formulaire. `<fieldset disabled>`
//  ne désactive QUE les contrôles de formulaire (button, input,
//  select, textarea) — un élément `role="button"` traverse le garde
//  sans l'affaiblir d'un iota, parce que le garde continue d'attraper
//  chaque VRAI bouton d'écriture, y compris ceux à venir.
//
//  CE BANC NE MESURE PAS L'ÉCRAN — il n'y a ni jsdom ni
//  @testing-library dans ce dépôt, et un banc n'est de toute façon
//  jamais un navigateur. Il tient la STRUCTURE : que le garde soit
//  toujours là, que le chemin de LECTURE n'ait plus un seul contrôle
//  de formulaire, et que les gestes d'ÉCRITURE en soient tous restés.
//  Le verdict, lui, se relit à l'écran après déploiement.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ici = dirname(fileURLToPath(import.meta.url));
const QUELLE = join(ici, "..", "modules", "fuhrpark", "components", "FuhrparkBereich.jsx");
const src = readFileSync(QUELLE, "utf8");

/** Le corps d'une fonction de rendu, du `function X(` au `function ` suivant. */
function korpus(name) {
  const anfang = src.indexOf(`function ${name}(`);
  expect(anfang, `composant ${name} introuvable dans FuhrparkBereich.jsx`).toBeGreaterThan(-1);
  const ende = src.indexOf("\nfunction ", anfang + 1);
  return src.slice(anfang, ende === -1 ? src.length : ende);
}

/** LE NOM DE LA BALISE qui rend cette étiquette. On remonte du texte
 *  jusqu'au `<` le plus proche : c'est l'élément qui le porte. Lire la
 *  LIGNE ne suffisait pas — le JSX de ce fichier coupe régulièrement
 *  entre la balise ouvrante et son contenu, et un banc qui lit la
 *  mauvaise ligne crie une faute qui n'existe pas. */
function balise(name, marke) {
  const korp = korpus(name);
  const i = korp.indexOf(marke);
  expect(i, `« ${marke} » ne se rend plus dans ${name}`).toBeGreaterThan(-1);
  const treffer = [...korp.slice(0, i).matchAll(/<([A-Za-z][A-Za-z0-9]*)/g)].pop();
  expect(treffer, `aucune balise ne porte « ${marke} » dans ${name}`).toBeTruthy();
  return treffer[1];
}

// ------------------------------------------------------------
//  ÉTAGE 1 — UNIT : le garde tient, et il ne mange plus la lecture.
// ------------------------------------------------------------
describe("n°406 · UNIT — le garde d'écriture ne mange plus la lecture", () => {
  it("le garde de lecture seule est TOUJOURS un <fieldset disabled> — rien n'est affaibli", () => {
    // Non-régression du garde lui-même : c'est lui qui garantit qu'aucun
    // bouton d'écriture ne peut être oublié. La correction n°406 ne le
    // touche pas, elle sort la LECTURE de sa portée.
    expect(src).toMatch(/<fieldset disabled/);
    expect(src).toMatch(/Nur-Lese-Zugriff/);
  });

  it("un geste qui n'ouvre qu'une lecture n'est plus un contrôle de formulaire", () => {
    // Le helper existe et dit ce qu'il est : sinon la correction serait un
    // <span> muet posé au hasard, que le prochain lecteur retransformerait
    // en <button> sans savoir ce qu'il casse.
    expect(src, "le helper de lecture LeseKnopf n'existe pas").toMatch(/function LeseKnopf\(/);
    const helper = korpus("LeseKnopf");
    expect(helper, "LeseKnopf doit être annoncé comme bouton aux lecteurs d'écran").toMatch(/role="button"/);
    expect(helper, "LeseKnopf doit rester atteignable au clavier").toMatch(/tabIndex/);
    expect(helper, "LeseKnopf doit répondre à Entrée et Espace comme un vrai bouton").toMatch(/onKeyDown/);
    expect(helper, "LeseKnopf ne doit JAMAIS être un <button> — il serait ravalé par le garde")
      .not.toMatch(/<button/);
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : le chemin ENTIER de la lecture d'un document,
//  de la liste des véhicules jusqu'à l'aperçu du fichier, sans un
//  seul contrôle de formulaire — pendant que TOUTES les écritures
//  restent des <button> pris par le garde.
// ------------------------------------------------------------
describe("n°406 · KETTE — de la liste au document, la lecture traverse le garde", () => {
  it("① la porte d'entrée : « Postfach öffnen » ouvre une lecture, pas un formulaire", () => {
    expect(balise("PostfachTab", "Postfach öffnen"),
      "« Postfach öffnen » est encore un <button> : le garde l'avale (n°406)").toBe("LeseKnopf");
  });

  it("② dans la boîte : « Öffnen » montre le document, il n'écrit rien", () => {
    expect(balise("FahrzeugPostfach", "Öffnen\""),
      "l'aperçu du document est encore un <button> — illisible en lecture seule").toBe("LeseKnopf");
  });

  it("③ la sortie : refermer la boîte n'est pas davantage une écriture", () => {
    // Sans ceci, un rôle en lecture seule ouvrait la boîte et ne pouvait
    // plus la fermer autrement qu'en cliquant le fond — un refus muet de
    // plus, exactement la faute que n°406 corrige.
    expect(balise("FahrzeugPostfach", "m-x")).toBe("LeseKnopf");
  });

  it("④ NON-RÉGRESSION : chaque geste d'ÉCRITURE du postfach est resté un <button>", () => {
    expect(balise("FahrzeugPostfach", "Dokument hochladen"),
      "le TÉLÉVERSEMENT doit rester un <button> — le garde doit continuer de l'avaler").toBe("button");
    expect(balise("FahrzeugPostfach", "loeschen(d)"),
      "la SUPPRESSION doit rester un <button>").toBe("button");
    // le choix du type de document est une saisie : un vrai <select>
    expect(korpus("FahrzeugPostfach")).toMatch(/<JosanWahl className="inp( w-kurz)?"/); // 04.09 responsive : largeur nommee
  });

  it("⑤ NON-RÉGRESSION : les écritures d'ADAC et de Versicherung n'ont pas bougé", () => {
    // Les deux autres surfaces du TEST 73, mesurées le même soir : leurs
    // données se LISENT déjà en place (pastille ADAC, ligne du tableau
    // d'assurance), donc rien n'y était à ouvrir — et leurs écritures
    // doivent rester exactement sous le garde.
    expect(balise("AdacTab", "Bearbeiten")).toBe("button");
    expect(balise("AdacTab", "ADAC-Ausweis hochladen")).toBe("button");
    expect(balise("VersicherungTab", "＋ ")).toBe("button");
  });
});
