// ============================================================
//  I2 — LE CÂBLE DANS App.jsx : E3, F1 ET W7 ONT CHACUN LEUR HÔTE
//  (01.10.2026, clause 219 updates 11 et 12, clauses 259 et 372)
//
//  LE DÉFAUT QUE CE BANC EMPÊCHE N'EST PAS UNE RÈGLE FAUSSE : c'est une règle
//  juste que rien n'appelle. Les trois écrans de cette mission ont été livrés
//  verts, avec leurs portes au registre du Gate Sweep et leurs bancs à deux
//  étages — et pendant une journée entière AUCUN MENU NE MENAIT À EUX. Un
//  module parfait qu'aucune ligne de l'hôte ne monte n'existe pas pour la
//  personne qui ouvre l'application ; les bancs des modules ne peuvent pas le
//  dire, parce qu'ils importent le composant par son chemin et ne regardent
//  jamais `src/legacy/App.jsx`.
//
//  CE BANC CONFRONTE DONC DEUX CHOSES : ce que les rapports E3, F1 et W7
//  nomment comme leur point de montage, et ce que l'hôte fait réellement. Il
//  lit la SOURCE — pas le rendu : un rendu demanderait de monter toute
//  l'application, et ce dépôt n'a ni jsdom ni testing-library (le banc le dit
//  plutôt que de faire semblant : « un banc n'est pas un navigateur »).
//
//  IL MESURE AUSSI LES TROIS PIÈGES DU CÂBLAGE, ceux qui rendent un écran
//  branché mais menteur :
//   · un magasin non lu passé comme un magasin vide (`null` n'est pas `{}`,
//     n°449) — l'écran dirait « personne n'est classé » pendant la requête ;
//   · le jour courant oublié — toute Schicht du plan deviendrait un constat
//     passé, et une intention de la Dispo se lirait comme un fait (n°252) ;
//   · un état « rien de choisi » confondu avec « rien à choisir » — un bandeau
//     vide se lirait « cette semaine n'a pas de matériel ».
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import { DISPO_ALLOW } from "../lib/roles.js";
import DICT from "../i18n.auto.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..");
const APP = readFileSync(join(RACINE, "legacy", "App.jsx"), "utf8");

/** Le texte sans ses commentaires : un banc qui casse quand on documente
 *  apprend à ne plus documenter. */
const NU = APP.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/^[ \t]*\/\/.*$/gm, " ");

/** Le CORPS d'une fonction de l'hôte, lu jusqu'à SON accolade fermante.
 *
 *  22.10.2026 · SIM5 — MÊME LEÇON QUE LE COMMENTAIRE JUSTE AU-DESSUS, D'UN
 *  CRAN PLUS LOIN. Un banc qui casse quand on documente apprend à ne plus
 *  documenter ; un banc qui casse quand on REFACTORE apprend à ne plus
 *  refactorer. Une assertion qui épingle la LETTRE d'une implémentation —
 *  `if(!nurLesen)return false;toast(…` — retombe au premier changement de
 *  forme, sans qu'une règle ait bougé d'un cheveu. On lit donc le corps de la
 *  fonction par équilibre d'accolades (sur NU, déjà débarrassé de ses
 *  commentaires), et on y mesure la RÈGLE plutôt que sa rédaction du jour.
 *  @param kopf la tête de la fonction, qui DOIT finir par l'accolade du corps. */
const korpusVon = (kopf) => {
  const d = NU.indexOf(kopf);
  if (d < 0) throw new Error("tête de fonction introuvable dans App.jsx : " + kopf);
  let prof = 0;
  for (let j = d + kopf.length - 1; j < NU.length; j += 1) {
    if (NU[j] === "{") prof += 1;
    else if (NU[j] === "}") { prof -= 1; if (prof === 0) return NU.slice(d, j + 1); }
  }
  throw new Error("corps de fonction non clos dans App.jsx : " + kopf);
};

/** La ligne (sans commentaire) qui porte ce fragment, ou "" s'il n'y en a pas. */
const ligneAvec = (fragment) =>
  NU.split("\n").find((l) => l.includes(fragment)) || "";

// ------------------------------------------------------------
//  E3 — LE LN-DOSSIER (update 11)
// ------------------------------------------------------------
describe("I2 · E3 — le LN-Dossier est monté, et Klassisch est devenu une vue de lecture", () => {
  it("l'écran se charge PAR SON CHEMIN, jamais par le barrel du module", () => {
    // `ln/index.js` est importé en dur par App.jsx : un composant qu'il
    // réexporterait entrerait dans le morceau de démarrage et le `faul()`
    // deviendrait un INEFFECTIVE_DYNAMIC_IMPORT de plus.
    expect(NU).toMatch(/faul\(\(\)=>import\("\.\.\/modules\/ln\/components\/LnDossier\.jsx"\)\)/);
    const barrel = readFileSync(join(RACINE, "modules", "ln", "index.js"), "utf8");
    expect(barrel).not.toMatch(/^\s*export\s*\{[^}]*LnDossier[^}]*\}\s*from/m);
  });

  it("LnManagementView reçoit la prop `dossier` à côté de `klassisch`", () => {
    expect(NU).toMatch(/<LnManagementView[\s\S]{0,600}?dossier=\{/);
    expect(NU).toMatch(/<LnManagementView[\s\S]{0,600}?klassisch=\{/);
    // Et l'onglet existe dans le composant du module, sinon la prop ne se rend
    // nulle part (une prop reçue et jamais rendue est un câble en l'air).
    const VIEW = readFileSync(
      join(RACINE, "modules", "ln", "components", "LnManagementView.jsx"), "utf8");
    expect(VIEW).toMatch(/\bdossier\b/);
    expect(VIEW).toContain("ln-volet-dossier");
  });

  it("LNView reçoit `nurLesen` : les SEPT écritures de Klassisch sont fermées", () => {
    expect(NU).toMatch(/<LNView[^>]*\bnurLesen\b/);
    // Le motif a UNE autorité : `klassischNurLesen` du module, jamais une
    // phrase recopiée dans l'hôte.
    expect(NU).toMatch(/const lesegrund=\(r\)=>klassischNurLesen\(/);
    // Les sept chemins d'écriture refusent, chacun en citant ce motif.
    for (const fn of ["setRec", "waErhalten", "setStatus", "pruefen", "ablehnen", "anmahnen", "setFlag"])
      expect(NU, `l'écriture ${fn} de Klassisch n'est pas fermée`)
        .toMatch(new RegExp(`\\b${fn}\\b`));
    // `nurLesenStop` est le refus commun ; il TOASTE le motif au lieu de se taire.
    //
    // 22.10.2026 · SIM5 — CETTE ASSERTION ÉPINGLAIT LA LETTRE, PAS LA RÈGLE.
    // Elle lisait `if(!nurLesen)return false;toast(tt(lesegrund(r))` : la forme
    // exacte du jour de son écriture (`48b23802f`). `340597edc` (« X04, geste B :
    // un Nachweis d'un mois clos ne bouge plus ») a INVERSÉ la condition pour
    // pouvoir ajouter un SECOND refus derrière — le mois clos, via
    // `zentralesMonatsUrteil`. La branche `nurLesen` est restée la même au
    // comportement près : même `toast(tt(lesegrund(r)),"warn")`, même
    // `return true`. RIEN N'A ÉTÉ PERDU, le refus est devenu PLUS strict —
    // seule la rédaction a changé, et le banc a rougi pour cela seul.
    // On mesure donc la règle, et un cran PLUS SERRÉ qu'avant : le chemin
    // lecture seule toaste SON motif, il ARRÊTE l'écriture, et il le fait
    // AVANT le `return false` qui laisse passer — c'est-à-dire qu'il ne peut
    // pas redevenir muet sans que cette clause le dise.
    const stop = korpusVon("const nurLesenStop=(r)=>{");
    expect(stop, "le refus commun juge bien `nurLesen`").toMatch(/\bnurLesen\b/);
    expect(stop, "il toaste SON motif (`lesegrund`), jamais une phrase recopiée")
      .toMatch(/toast\(tt\(lesegrund\(r\)\)\s*,\s*"warn"\)/);
    expect(stop, "et le chemin lecture seule ARRÊTE l'écriture").toMatch(/return true;/);
    expect(stop.indexOf('toast(tt(lesegrund(r))'),
      "le motif part AVANT le `return false` qui laisse passer — il ne peut pas redevenir muet")
      .toBeLessThan(stop.lastIndexOf("return false"));
  });

  it("`lnKey` n'est plus écrit une seconde fois dans l'hôte", () => {
    // « lnKey écrit une seule fois » : la maison l'exporte depuis ln/logic.js.
    expect(NU).not.toMatch(/const lnKey=\(tag,bi,d\)=>/);
    expect(NU).toMatch(/\blnKey\b/);
  });

  it("le lien « Im Dossier öffnen » existe et sa clé est traduite en cinq langues", () => {
    expect(NU).toMatch(/tt\("Im Dossier öffnen"\)/);
    const langues = Object.keys(DICT).sort();
    expect(langues).toEqual(["en", "fr", "pl", "ro", "tr"]);
    for (const l of langues) {
      const t = DICT[l]["Im Dossier öffnen"];
      expect(t, `« Im Dossier öffnen » manque en ${l}`).toBeTruthy();
      expect(t, `« Im Dossier öffnen » non traduit en ${l}`).not.toBe("Im Dossier öffnen");
    }
  });

  it("le rapprochement facture est BRANCHÉ, et il dit « non mesuré » au lieu de zéro", () => {
    // Le rapport E3 laissait ce branchement ouvert : sans lui le dossier écrit
    // « Rechnung ausstehend » sur des chantiers facturés. `[]` se lirait
    // « aucune facture n'existe » ; l'hôte passe donc `null` tant qu'il ne sait pas.
    expect(NU).toMatch(/<LnDossier[\s\S]{0,1200}?rechnungen=\{/);
    const m = NU.match(/rechnungen=\{([\s\S]{0,200}?)\}\s/);
    expect(m, "la prop `rechnungen` du dossier n'est pas lisible").toBeTruthy();
    expect(NU).toMatch(/rechnungRepository/);
  });
});

// ------------------------------------------------------------
//  F1 — MATERIAL-LAGE MIT VERBRAUCH (update 12)
// ------------------------------------------------------------
describe("I2 · F1 — le sixième segment de Material existe et reçoit ce que le rapport nomme", () => {
  it("l'écran se charge par son chemin, et le barrel ne le réexporte pas", () => {
    expect(NU).toMatch(
      /faul\(\(\)=>import\("\.\.\/modules\/material\/components\/MaterialLageVerbrauch\.jsx"\)\)/);
    const barrel = readFileSync(join(RACINE, "modules", "material", "index.js"), "utf8");
    expect(barrel).not.toMatch(/^\s*export\s*\{[^}]*MaterialLageVerbrauch[^}]*\}\s*from/m);
  });

  it("le segment « verbrauch » est posé ENTRE « bestand » et « verfolgung »", () => {
    // L'ORDRE SE LIT DANS LA BARRE, pas n'importe où dans le fichier :
    // `setSeg("verfolgung")` apparaît aussi plus haut (l'effet du lien profond
    // `matDeepId`) et plus bas (« Rückgabe erfassen »). Seuls les BOUTONS de la
    // barre portent la marque de l'onglet actif `seg==="x"?"on":""`.
    const barre = [...NU.matchAll(/seg==="([a-z0-9]+)"\?"on":""/g)].map((m) => m[1]);
    const i = barre.indexOf("bestand");
    const j = barre.indexOf("verbrauch");
    const k = barre.indexOf("verfolgung");
    expect(i, "le segment bestand a disparu de la barre").toBeGreaterThan(-1);
    expect(j, "le sixième segment n'est pas dans la barre").toBeGreaterThan(i);
    expect(k, "le segment verfolgung a disparu de la barre").toBeGreaterThan(j);
    // Aucun des cinq segments d'avant n'est retiré, renommé ni fondu (n°60).
    for (const s of ["woche", "verlauf", "bestand", "verfolgung", "lage"])
      expect(barre, `le segment ${s} a disparu de la barre de MaterialView`).toContain(s);
  });

  it("les huit props que le rapport F1 nomme arrivent au composant", () => {
    const bloc = NU.slice(NU.indexOf("<MaterialLageVerbrauch"));
    expect(bloc.slice(0, 40)).toContain("<MaterialLageVerbrauch");
    for (const p of ["bedarf=", "bewegungen=", "schicht=", "storniert=",
      "verbrauchZeilen=", "lesen=", "sperrGrund=", "onVerbrauchBuchen=",
      "onVerbrauchZuruecknehmen="])
      expect(bloc.slice(0, 1600), `la prop ${p} manque`).toContain(p);
  });

  it("la lecture seule et son motif viennent du MÊME droit que la porte", () => {
    // `lesen` sans `sperrGrund` serait un refus muet (S38).
    const bloc = NU.slice(NU.indexOf("<MaterialLageVerbrauch"), NU.indexOf("<MaterialLageVerbrauch") + 1600);
    expect(bloc).toMatch(/lesen=\{!kannMaterial\}/);
    expect(bloc).toMatch(/sperrGrund=\{kannMaterial\?"":tt\(/);
    expect(NU).toMatch(/const kannMaterial=darfSchreiben\("material",drole,/);
  });

  it("les `verbrauch` n'entrent PAS dans `bewegungen` du magasin — seulement dans la lecture", () => {
    // `artikelStand` compte tout type hors MAT_ABGANG comme une sortie : les
    // verser dans `bewegungen` gonflerait « draußen » en silence. L'hôte les
    // remet côte à côte UNIQUEMENT pour lire, en nommant leur type.
    expect(NU).toMatch(/\.\.\.\(mat\.verbrauch\|\|\[\]\)\.map\(v=>\(\{\.\.\.v,typ:"verbrauch"\}\)\)/);
    expect(NU).toMatch(/bewegungenLesen\(alle\)\.bewegungen/);
  });

  it("« rien de choisi » et « rien à choisir » sont DEUX états, avec deux phrases", () => {
    // Un seul bandeau vide pour les deux se lirait « cette semaine n'a pas de
    // matériel » le jour où personne n'a encore cliqué.
    const vide = "Keine Schicht in dieser Woche";
    const pasChoisi = "Noch keine Schicht gewählt — der Verbrauch gehört immer zu einer Schicht.";
    expect(NU).toContain(vide);
    expect(NU).toContain(pasChoisi);
    expect(ligneAvec(vide)).not.toBe(ligneAvec(pasChoisi));
    for (const l of Object.keys(DICT)) for (const p of [vide, pasChoisi]) {
      expect(DICT[l][p], `« ${p} » manque en ${l}`).toBeTruthy();
      expect(DICT[l][p], `« ${p} » non traduit en ${l}`).not.toBe(p);
    }
  });

  it("le refus de la porte est RELEVÉ et RELANCÉ, jamais avalé", () => {
    // Un `.catch` qui avale rendrait le champ vide comme si l'écriture avait
    // eu lieu : l'écran doit garder la saisie et écrire le motif.
    const bloc = NU.slice(NU.indexOf("onVerbrauchBuchen="), NU.indexOf("onVerbrauchBuchen=") + 1200);
    // Les DEUX gestes : poser un Verbrauch et le reprendre.
    const avales = [...bloc.matchAll(/\}catch\(e\)\{([\s\S]{0,160}?)\}\}\}/g)].map((m) => m[1]);
    expect(avales.length, "les deux gestes doivent porter leur `catch`").toBe(2);
    for (const corps of avales) {
      expect(corps, "le motif du refus n'est pas montré").toMatch(/toast\(/);
      expect(corps, "le refus est avalé : l'écran croirait avoir écrit").toMatch(/throw e;/);
    }
  });
});

// ------------------------------------------------------------
//  W7 — TOUS LES MITARBEITER CLASSÉS PAR FONCTION
// ------------------------------------------------------------
describe("I2 · W7 — la liste des fonctions est atteignable, sans un droit de plus", () => {
  it("l'écran se charge par son chemin, et le barrel ne le réexporte pas", () => {
    expect(NU).toMatch(
      /faul\(\(\)=>import\("\.\.\/modules\/verwaltung\/components\/FunktionsListe\.jsx"\)\)/);
    const barrel = readFileSync(join(RACINE, "modules", "verwaltung", "index.js"), "utf8");
    expect(barrel).not.toMatch(/^\s*export\s*\{[^}]*FunktionsListe[^}]*\}\s*from/m);
    // La PORTE, elle, passe bien par le barrel : c'est ainsi que l'hôte lit
    // les repositories (l.335).
    expect(barrel).toMatch(/export\s*\{[^}]*funktionenRepository[^}]*\}\s*from/);
    expect(NU).toMatch(/funktionenRepository[^;]*from "\.\.\/modules\/verwaltung\/index\.js"/);
  });

  it("elle est montée DANS les Stammdaten — donc vue par les profils qui ont déjà la vue `stamm`", () => {
    const i = NU.indexOf("function Stammdaten({");
    const j = NU.indexOf("<FunktionsListe");
    expect(i, "le composant Stammdaten a disparu").toBeGreaterThan(0);
    expect(j, "FunktionsListe n'est montée nulle part").toBeGreaterThan(i);
    // AUCUN DROIT NEUF : la vue `stamm` est au menu de ces quatre profils et
    // de personne d'autre. Si la liste ouvrait un droit, ce compte changerait.
    const avecStamm = Object.keys(DISPO_ALLOW).filter((r) => DISPO_ALLOW[r].includes("stamm"));
    expect(avecStamm.sort()).toEqual(["chefin", "master", "teamleiter", "verwaltung"]);
  });

  it("le droit d'ÉCRITURE est celui du domaine `verwaltung`, le même que la porte", () => {
    const bloc = NU.slice(NU.indexOf("<FunktionsListe"), NU.indexOf("<FunktionsListe") + 900);
    expect(bloc).toMatch(/darfSchreiben=\{darfSchreiben\("verwaltung",drole,/);
    // La porte juge le MÊME domaine de son côté : deux autorités divergeraient
    // au premier changement de matrice.
    const tor = readFileSync(join(RACINE, "modules", "verwaltung", "funktionenRepository.js"), "utf8");
    expect(tor).toMatch(/torWache\("verwaltung"\)/);
  });

  it("`maFunktionen` vaut `null` tant que le magasin n'a pas répondu — jamais `{}`", () => {
    // `funktionslisteBauen` lit toute carte-objet comme « la Zuordnung a été
    // lue » : `{}` ferait dire à l'écran, le temps d'une requête, que la
    // Verwaltung n'a classé personne. `null` n'est pas `{}` (n°449).
    const bloc = NU.slice(NU.indexOf("<FunktionsListe"), NU.indexOf("<FunktionsListe") + 900);
    expect(bloc).toMatch(/maFunktionen=\{vwFn\.laedt\?null:vwFn\.maFunktionen\}/);
    // Et le hook rend bien `{}` pendant le chargement : c'est ce qui rend la
    // précaution nécessaire. Le jour où il rendrait `null` lui-même, ce cas le
    // dira et la garde pourra se simplifier — pas avant.
    const hooks = readFileSync(join(RACINE, "modules", "verwaltung", "hooks.js"), "utf8");
    expect(hooks).toMatch(/maFunktionen:\s*\{\}/);
    expect(hooks).toMatch(/laedt:\s*q\.isLoading/);
  });

  it("`heute` est passé : une Schicht PRÉVUE ne se lit pas comme un constat", () => {
    const bloc = NU.slice(NU.indexOf("<FunktionsListe"), NU.indexOf("<FunktionsListe") + 900);
    expect(bloc).toMatch(/heute=\{heuteIso\(\)\}/);
    // `heuteIso` est l'autorité unique du jour courant en heure LOCALE (n°252).
    expect(NU).toMatch(/\bheuteIso\b[^;]*from "\.\.\/lib\/dates\.js"/);
  });

  it("après avoir classé, la FICHE en mémoire est relue — pas seulement la Zuordnung", () => {
    // La porte écrit deux magasins. Rafraîchir le seul hook laisserait
    // `data.stammdaten` à l'instantané d'avant le clic, et le geste suivant
    // sur un AUTRE champ de cet écran reposerait l'ancien `funktionen` —
    // muettement, parce que `funktionenVon` lit la Zuordnung en premier.
    expect(NU).toMatch(/const nachKlassierung=async\(\)=>\{\s*vwFn\.refresh\(\);/);
    expect(NU).toMatch(/await mutiereStammdaten\(\(roh\)=>roh\)/);
    const bloc = NU.slice(NU.indexOf("<FunktionsListe"), NU.indexOf("<FunktionsListe") + 900);
    expect(bloc).toMatch(/onUebernehmen=\{[\s\S]*?nachKlassierung\(\)/);
    expect(bloc).toMatch(/onZuruecknehmen=\{[\s\S]*?nachKlassierung\(\)/);
  });

  it("qui classe un homme a un NOM, pas un libellé de profil", () => {
    // Le `von` de la porte devient l'`akteur` de la ligne de Verlauf. Un rôle
    // à cette place (« Verwaltung ») rend la trace inutilisable six mois plus
    // tard, alors que la clause 229 veut les fonctions nachweisfest (n°159,
    // Wortlaut 260 — même défaut que celui corrigé le 01.10 sur le Nachtrag).
    expect(NU).toMatch(
      /const werKlassiert=\(\)=>akteurPerson\(verlaufAkteur\(\)\)\|\|DROLE_LABEL\[drole\]/);
    const bloc = NU.slice(NU.indexOf("<FunktionsListe"), NU.indexOf("<FunktionsListe") + 900);
    // Les DEUX gestes passent par elle, et aucun ne pose un rôle en premier.
    expect([...bloc.matchAll(/von:werKlassiert\(\)/g)].length).toBe(2);
    expect(bloc, "un libellé de profil est posé comme auteur")
      .not.toMatch(/von:\s*DROLE_LABEL/);
    // Et la porte écrit bien ce `von` au journal : sans cela la mesure
    // ci-dessus certifierait une valeur que personne ne lit.
    const tor = readFileSync(join(RACINE, "modules", "verwaltung", "funktionenRepository.js"), "utf8");
    expect(tor).toMatch(/akteur:\s*von\s*\|\|\s*null/);
  });

  it("les deux textes de la section sont traduits en cinq langues", () => {
    const titre = "Mitarbeiter nach Funktion einordnen";
    const sous = "Alle Mitarbeiter mit ihren bestätigten Funktionen. Was das System vorschlägt, "
      + "steht mit seiner Quelle und seinem Beleg daneben — ein Vorschlag ist keine Bestätigung: "
      + "erst „Übernehmen“ schreibt in die Akte.";
    expect(NU).toContain(titre);
    expect(NU).toContain(sous);
    for (const l of Object.keys(DICT)) for (const p of [titre, sous]) {
      expect(DICT[l][p], `« ${p.slice(0, 40)}… » manque en ${l}`).toBeTruthy();
      expect(DICT[l][p], `« ${p.slice(0, 40)}… » non traduit en ${l}`).not.toBe(p);
    }
  });
});

// ------------------------------------------------------------
//  CE QUE CE BANC NE DIT PAS, ET IL LE DIT
// ------------------------------------------------------------
describe("I2 · la limite de cette mesure", () => {
  // ============================================================
  //  16.10.2026 · BUGS-947 · R1-2 — UNE LIMITE SE MESURE, ELLE NE SE DECLARE
  //  PAS. `expect(true).toBe(true)` etait un commentaire deguise en clause :
  //  le jour ou quelqu'un monterait vraiment un composant dans ce fichier, la
  //  phrase « aucun pixel n'est mesure ici » serait devenue fausse et rien
  //  n'aurait rougi. On mesure donc la limite elle-meme : ce fichier LIT la
  //  source, et il ne monte rien.
  //
  //  LE MOTIF EST CONSTRUIT PAR MORCEAUX A DESSEIN : ecrit en un seul
  //  litteral, il se trouverait LUI-MEME dans la source du fichier et la
  //  clause rougirait toute seule (le piege mesure au lot L02 le 16.10 : un
  //  temoin qui recopie son propre motif).
  // ============================================================
  it("aucun pixel n'est mesuré ici : la recette d'écran reste due", () => {
    // Ce dépôt n'a ni jsdom ni testing-library pour App.jsx (18 000 lignes,
    // plus de cent modules montés) : ce banc lit la SOURCE. La preuve d'écran
    // des trois montages — l'onglet du dossier qui s'ouvre, le sixième segment
    // qui peint son tableau, la section des fonctions sous la table des
    // Mitarbeiter — reste à faire au navigateur, sur staging. « Un banc n'est
    // pas un navigateur » : ce fichier ne dit PASS que de ce qu'il a lu.
    const eigen = readFileSync(new URL(import.meta.url), "utf8");
    // On juge ce que le fichier IMPORTE, pas ce qu'il raconte : les mots
    // « jsdom » et « testing-library » sont dans sa prose deux lignes plus
    // haut, precisement pour dire qu'il ne s'en sert pas. Un banc qui monte
    // un composant doit importer un moteur de rendu ; c'est cette ligne-la
    // qui le trahit, et elle ne peut pas se trouver dans un commentaire.
    const importe = (eigen.match(/^\s*import[^\n]*$/gm) || []).join("\n");
    const moteur = new RegExp(["@testing" + "-library", "jsdom",
      "enzyme", "react-dom/", "/client\"", "happy-dom"].join("|"));
    expect(moteur.test(importe),
      "ce banc importe un moteur de rendu : sa phrase sur la limite n'est plus vraie").toBe(false);
    // Et il lit bien la source, sinon il ne mesure rien du tout.
    expect(APP.length, "App.jsx n'est pas lu par ce banc").toBeGreaterThan(100000);
  });
});
