// n°211 — UN REFUS QUI NE SE COMPTE PAS NE PEUT PAS ESCALADER
//
// Le module LN escalade au Teamleiter des le 2e refus, et il dit pourquoi
// dans son propre commentaire :
//   « Escalade : au-dela du seuil, ce n est plus une affaire entre deux
//     personnes — la coordination doit reprendre la main. »
//   (`managementRepository.js:181`)
// Mecanique : `anzahl = (rec.anzahlAblehnungen || 0) + 1`, ecrit dans le rec,
// puis `eskalation = anzahl >= LN_ESKALATION_SCHWELLE`.
//
// La table hebdomadaire du legacy refusait sans jamais incrementer ce
// compteur. MESURE EN PRODUCTION, KW 53, `28.12-03.01.27|0|2` :
//   refus 1 -> motiv « P-TEST34 : Stundenzettel unleserlich … »
//   refus 2 -> motiv « P-TEST34 refus n2 : Seiten fehlen … »
//   anzahlAblehnungen : ABSENT dans les deux cas
// Deux refus, seuil a 2, et l escalade hors d atteinte pour toujours.
//
// Famille (iii) — un declencheur manquant. La regle existe et elle est juste ;
// le fait arrive ; rien ne maintient la condition qui l appelle.
//
// Reference : le seuil du module, JAMAIS une constante recopiee ici — si
// l entreprise change le seuil, ce banc doit suivre, pas resister.

import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import { LN_ESKALATION_SCHWELLE } from "../managementRepository.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

function sansCommentaires(rel) {
  return readFileSync(join(RACINE, rel), "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/^[ \t]*\/\/.*$/gm, " ");
}

const ANCRE = "const waErhalten=";

function corpsDe(src, nom) {
  const base = src.indexOf(ANCRE);
  if (base < 0) return null;
  const depuis = /^(lnLog|lnAblehnungZaehlen)$/.test(nom) ? 0 : base;
  const i = src.indexOf(`const ${nom}=`, depuis);
  if (i < 0) return null;
  const debut = src.indexOf("{", src.indexOf("=>", i));
  if (debut < 0) return null;
  let n = 0;
  for (let k = debut; k < src.length; k++) {
    if (src[k] === "{") n++;
    else if (src[k] === "}" && --n === 0) return src.slice(debut, k + 1);
  }
  return null;
}

/** La regle metier, isolee du JSX : le compteur monte de 1 par refus, et
 *  l escalade se declenche au seuil — jamais avant. */
const compte = (rec) => ((rec && rec.anzahlAblehnungen) || 0) + 1;
const escalade = (n) => n >= LN_ESKALATION_SCHWELLE;

describe("n211 — UNIT : la regle du comptage et du seuil", () => {
  it("le seuil du module est celui d une entreprise, pas un magique", () => {
    expect(Number.isInteger(LN_ESKALATION_SCHWELLE)).toBe(true);
    expect(LN_ESKALATION_SCHWELLE).toBeGreaterThanOrEqual(2);
  });

  it("un premier refus compte 1 et n escalade pas", () => {
    // Un seul refus reste une affaire entre deux personnes.
    expect(compte(undefined)).toBe(1);
    expect(compte({})).toBe(1);
    expect(escalade(1)).toBe(false);
  });

  it("le compteur reprend la ou il en etait — il ne repart pas de zero", () => {
    expect(compte({ anzahlAblehnungen: 1 })).toBe(2);
    expect(compte({ anzahlAblehnungen: 4 })).toBe(5);
  });

  it("l escalade part AU seuil et ne redescend jamais", () => {
    expect(escalade(LN_ESKALATION_SCHWELLE)).toBe(true);
    expect(escalade(LN_ESKALATION_SCHWELLE + 3)).toBe(true);
    expect(escalade(LN_ESKALATION_SCHWELLE - 1)).toBe(false);
  });
});

describe("n211 — UNIT : les deux portes de refus du legacy comptent", () => {
  const src = sansCommentaires(join("legacy", "App.jsx"));

  it("le helper existe et lit le compteur AVANT de l incrementer", () => {
    const corps = corpsDe(src, "lnAblehnungZaehlen");
    expect(corps, "lnAblehnungZaehlen introuvable").toBeTruthy();
    expect(corps).toMatch(/r\.rec\s*&&\s*r\.rec\.anzahlAblehnungen/);
    expect(corps).toMatch(/\+\s*1/);
  });

  it("le seuil vient du module, il n est pas recopie en dur", () => {
    const corps = corpsDe(src, "lnAblehnungZaehlen");
    expect(corps).toMatch(/LN_ESKALATION_SCHWELLE/);
    // Un `>= 2` en dur survivrait a un changement de politique d entreprise
    // sans que personne le remarque.
    expect(corps).not.toMatch(/anzahl\s*>=\s*\d/);
    expect(src).toMatch(/import\s*\{[^}]*LN_ESKALATION_SCHWELLE[^}]*\}\s*from\s*"\.\.\/modules\/ln\/index\.js"/);
  });

  // ------------------------------------------------------------
  //  05.09.2026 · S06 — LES DEUX PORTES SONT DEVENUES UNE.
  //
  //  n°211 exigeait que les DEUX chemins de refus du legacy comptent, et que
  //  le <select> ne compte QUE quand il refuse. Les deux exigences visaient
  //  un seul danger : un refus qui echappe au compteur d escalade.
  //
  //  Le <select> ne decide plus de refus du tout. Il faisait pire que ne pas
  //  compter : il ecrivait un motif INVENTE (« unleserlich / unvollstaendig »)
  //  sans dialogue, l accusation exacte que le n°27 avait fait retirer du
  //  bouton voisin — et S06 exige « le motif du client » au Verlauf. Il
  //  ROUTE desormais vers `ablehnen`, qui exige le motif et compte.
  //
  //  L invariant du n°211 n est pas affaibli, il est RENFORCE : une seule
  //  porte compte, il n y a plus de second chemin a tenir d accord avec elle.
  //  Ce banc verifie donc maintenant les deux moities du meme fait.
  // ------------------------------------------------------------
  it("`ablehnen` ecrit `anzahlAblehnungen` dans le rec", () => {
    const corps = corpsDe(src, "ablehnen");
    expect(corps, "ablehnen introuvable").toBeTruthy();
    expect(corps).toMatch(/anzahlAblehnungen\s*[:=]\s*(anzahl|lnAblehnungZaehlen\()/);
  });

  it("le <select> ne decide plus un refus : il passe par la porte qui parle", () => {
    const corps = corpsDe(src, "setStatus");
    expect(corps, "setStatus introuvable").toBeTruthy();
    // Il ROUTE vers `ablehnen` et sort.
    expect(corps).toMatch(/st===\s*"abgelehnt"\s*\)\s*\{?\s*ablehnen\(r\)/);
    // Et il n ecrit plus ni statut refuse, ni motif invente, ni compteur.
    expect(corps).not.toMatch(/rec\.motiv\s*=/);
    expect(corps).not.toMatch(/rec\.anzahlAblehnungen\s*=/);
  });

  it("une panne de notification ne fait pas echouer le refus", () => {
    const corps = corpsDe(src, "lnAblehnungZaehlen");
    expect(corps).toMatch(/catch/);
    expect(corps).toMatch(/console\.warn/);
  });
});

describe("n211 — KETTE : l escalade parle a la coordination, pas au salarie", () => {
  const leg = sansCommentaires(join("legacy", "App.jsx"));
  const mod = sansCommentaires(join("modules", "ln", "managementRepository.js"));

  // Sens 1 — AMONT : le legacy vise le MEME destinataire, le meme type et la
  // meme priorite que le module. Une escalade envoyee au salarie refuse
  // serait pire que pas d escalade du tout.
  it("le destinataire du legacy est celui que le module a choisi", () => {
    const cible = mod.match(/an:\s*"(dispo:[a-z]+)",\s*typ:\s*"ln_eskalation"/);
    expect(cible, "l escalade du module a change de forme").toBeTruthy();

    const corps = corpsDe(leg, "lnAblehnungZaehlen");
    expect(corps).toMatch(new RegExp(`an:\\s*"${cible[1]}"`));
    expect(corps).toMatch(/typ:\s*"ln_eskalation"/);
    expect(corps).toMatch(/prioritaet:\s*"kritisch"/);
  });

  it("les deux chemins partagent la meme cle de deduplication", () => {
    // Sinon le Teamleiter recoit DEUX alertes pour un seul Nachweis, selon
    // l ecran par lequel le refus est passe.
    expect(mod).toMatch(/id:\s*`ln-eskalation:\$\{key\}`/);
    const corps = corpsDe(leg, "lnAblehnungZaehlen");
    expect(corps).toMatch(/id:\s*`ln-eskalation:\$\{lnKey\(week\.tag,\s*r\.bi,\s*r\.d\)\}`/);
  });

  // Sens 2 — AVAL : le compteur ecrit par le legacy est celui que le module
  // relira au refus suivant. Meme nom de champ, sinon chacun compte pour soi
  // et le seuil n est jamais atteint par personne.
  it("le champ compte est celui que le module relit", () => {
    expect(mod).toMatch(/anzahlAblehnungen:\s*anzahl/);
    // 16.10.2026 · BUGS-947 S159-2 — CE QUE CETTE MESURE GARDE, ET CE QUI A
    // CHANGÉ SOUS ELLE.
    //
    // Elle citait la formule du module au caractère près :
    // `((rec && rec.anzahlAblehnungen) || 0) + 1`. Ce qu'elle veut dire est
    // « même nom de champ des deux côtés, et le compteur monte de 1 par
    // refus ». Le défaut S159-2 a montré que cette formule-là lisait l'état
    // de l'ÉCRAN : un second refus décidé depuis un écran périmé écrivait 1
    // par-dessus un 2 stocké, et le seuil d'escalade se perdait. Le module
    // prend désormais le PLUS GRAND du stocké et du reçu, puis ajoute 1.
    //
    // La mesure garde donc les deux choses qu'elle gardait — le champ
    // `anzahlAblehnungen` lu du rec, et le `+ 1` — et elle EXIGE en plus que
    // le magasin soit relu, ce qui est la seule façon d'assurer ce qu'elle
    // promet (« le compteur écrit par le legacy est celui que le module
    // relira »). La chaîne complète est jouée en aval, au banc
    // src/__tests__/bugs947/l09/S159-managementRepository.test.js.
    expect(mod).toMatch(/rec\.anzahlAblehnungen\)/);
    expect(mod).toMatch(/const anzahl = Math\.max\(/);
    expect(mod).toMatch(/\)\s*\+\s*1;/);
    expect(mod).toMatch(/const gespeichert = \(await sGet\(LN_KEY, \{\}\)\)\[key\]/);

    const corps = corpsDe(leg, "lnAblehnungZaehlen");
    expect(corps).toMatch(/anzahlAblehnungen/);
  });

  it("un refus par le legacy puis un par le module atteint le seuil", () => {
    // La chaine complete, jouee sur la regle partagee : peu importe par quel
    // ecran chaque refus passe, le second escalade.
    const apresLegacy = compte({});
    expect(escalade(apresLegacy)).toBe(false);

    const apresModule = compte({ anzahlAblehnungen: apresLegacy });
    expect(apresModule).toBe(2);
    expect(escalade(apresModule)).toBe(true);
  });
});
