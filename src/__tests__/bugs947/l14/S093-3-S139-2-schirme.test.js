// ============================================================
//  BUGS-947 · LOT L14 — S093-3 et S139-2, les deux MEDIUM d'ecran dont la
//  preuve ne pouvait pas etre un rendu.
//
//  CE DEPOT N'A PAS DE DOM DE BANC : ni jsdom, ni happy-dom, ni
//  @testing-library — les bancs d'ecran de la maison mesurent le MARQUAGE par
//  `renderToStaticMarkup`. Or ces deux corrections ne vivent pas dans le
//  marquage :
//   · S093-3 est dans un gestionnaire `async` que seul un clic declenche ;
//   · S139-2 est une remise a zero AU RENDU, qui ne se voit qu'entre deux
//     rendus d'un meme arbre vivant — ce qu'un rendu statique ne fait pas.
//
//  Je ne vais donc pas ajouter une dependance de test pour obtenir un vert
//  (ce serait monter l'outillage du banc, ce que mon brief interdit), ni
//  ecrire un banc qui mesure autre chose en faisant semblant. Je mesure ce qui
//  EST mesurable, et je le dis :
//   ① les FAITS DE SOURCE qui etaient faux avant la correction — la forme de
//     la maison pour ce genre de preuve (voir `MEDIUM-schirme.test.jsx`, qui
//     lit `NkRegister.jsx` de la meme facon) ;
//   ② ce qui est VRAIMENT verifiable autour : que le libelle du message est
//     une clef que la maison traduit deja dans les cinq langues, et que les
//     identifiants de dossier de deux contextes differents DIFFERENT — c'est
//     la premisse du defaut S139-2, et elle se mesure sur une fonction pure.
//
//  La preuve d'ecran reste due, et elle est nommee comme telle dans
//  RAPPORT-L14.md.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { ketteId } from "../../../lib/ketten/repository.js";
import { KETTE_ABWESENHEIT } from "../../../lib/ketten/abwesenheit.js";
import i18n from "../../../i18n.auto.js";

const lire = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
const LANGUES = ["fr", "en", "tr", "pl", "ro"];

// ------------------------------------------------------------
//  S093-3 — UN SIGNALEMENT TOMBE NE PASSAIT PLUS POUR ENVOYE.
// ------------------------------------------------------------
describe("S093-3 · le formulaire du Mitarbeiter ne se referme plus en silence", () => {
  const SRC = lire("../../../modules/audit/components/MaAbweichungMelden.jsx");
  const MELDEN = SRC.slice(SRC.indexOf("const senden = useCallback"), SRC.indexOf("return (", SRC.indexOf("const senden = useCallback")));

  it("le gestionnaire a un `catch`, et non plus un `try/finally` muet", () => {
    // LE DEFAUT. `erfassen` levait (reseau tombe, magasin muet) et le
    // Mitarbeiter voyait son formulaire se rendre la main sans un mot : il
    // croyait avoir signale, la Qualitatsstelle n'avait rien.
    expect(MELDEN).toMatch(/\}\s*catch\s*\(/);
    // La garde de forme : le `finally` qui relache le bouton est toujours la.
    expect(MELDEN).toMatch(/finally\s*\{\s*setBusy\(false\)/);
  });

  it("le catch DIT l'echec, et le panneau reste OUVERT pour ne pas perdre la saisie", () => {
    const i = MELDEN.search(/\}\s*catch\s*\(/);
    const bloc = MELDEN.slice(i, MELDEN.indexOf("} finally {", i));
    expect(bloc, "l'echec ne se dit pas").toMatch(/toast\(/);
    expect(bloc, "le message n'est pas marque comme une erreur").toMatch(/"err"/);
    expect(bloc, "fermer le panneau perdrait le texte tape avec le message")
      .not.toMatch(/schliessen\(/);
    // Et le succes, lui, ferme toujours : la correction n'a pas fige l'ecran.
    expect(MELDEN.slice(0, i)).toMatch(/schliessen\(\)/);
  });

  it("le libelle employe est une clef que la maison traduit DEJA dans les cinq langues", () => {
    // CE QUI EST VRAIMENT MESURE ICI, et pas une lecture de mon propre
    // commentaire : aucune clef neuve n'a ete inventee. `src/i18n.auto.js`
    // appartient au lot L02 ; un texte neuf y manquerait et la garde
    // `i18n.logik` rougirait chez la coordination, pas chez moi.
    const CLEF = "Die Nachricht konnte nicht gesendet werden.";
    expect(MELDEN).toContain(CLEF);
    for (const l of LANGUES) {
      expect(i18n[l], `langue ${l} absente du fichier`).toBeTruthy();
      expect(i18n[l][CLEF], `« ${CLEF} » n'est pas traduit en ${l}`).toBeTruthy();
    }
  });
});

// ------------------------------------------------------------
//  S139-2 — LE DOSSIER DE LA SCHICHT D'AVANT RESTAIT A L'ECRAN.
// ------------------------------------------------------------
describe("S139-2 · l'hote ne montre plus le dossier d'un autre contexte", () => {
  const SRC = lire("../../../modules/ketten/components/ErsatzKetteHost.jsx");

  it("LA PREMISSE, mesuree sur la fonction pure : deux contextes, deux identifiants", () => {
    // Pourquoi le defaut etait grave : c'est `kette.id` qui part dans `onJa`,
    // `onSchrittAusfuehren` et `onSchrittZurueckziehen`. Si l'ancienne `kette`
    // survit a un changement de contexte, un oui donne devant l'ecran d'une
    // Schicht part sur le dossier d'une AUTRE. Monde invente.
    const a = { sid: "sid-musterstadt-1", abwesender: "Karim Muster" };
    const b = { sid: "sid-beispieldorf-2", abwesender: "Nora Beispiel" };
    const ida = ketteId(KETTE_ABWESENHEIT, a);
    const idb = ketteId(KETTE_ABWESENHEIT, b);
    expect(ida).toBeTruthy();
    expect(idb).toBeTruthy();
    expect(ida, "deux contextes rendent le meme identifiant : le defaut serait sans objet")
      .not.toBe(idb);
  });

  it("la remise a zero se fait AU RENDU, sur le code de chaine ET le contexte", () => {
    // LE DEFAUT. L'effet d'ouverture n'appelait `setKette` QUE lorsque `holen`
    // trouvait une chaine ; pour un contexte neuf qui n'en a pas, l'ancienne
    // restait affichee. Et une remise a zero placee DANS l'effet n'arriverait
    // qu'apres la lecture de la porte : un clic dans cette fenetre irait
    // encore au mauvais dossier.
    const i = SRC.indexOf("lageGesehen");
    expect(i, "la remise a zero au rendu n'existe pas").toBeGreaterThan(0);
    const bloc = SRC.slice(i, SRC.indexOf("useEffect", i));
    // Elle depend des DEUX : la meme Schicht sur une autre chaine est un autre
    // dossier (`ketteId` prend le code en premier element de la clef).
    expect(bloc).toMatch(/ketteCode\}\|\$\{kontextSchluessel/);
    for (const r of [/setKette\(null\)/, /setDossier\(null\)/, /setFehler\(""\)/]) {
      expect(bloc, `la remise a zero oublie ${r}`).toMatch(r);
    }
    // Et elle est bien AVANT l'effet d'ouverture dans le corps du composant.
    expect(i).toBeLessThan(SRC.indexOf("kettenRepository.vorschau"));
  });

  it("l'effet d'ouverture a desormais sa branche `else` : rien trouve, rien a l'ecran", () => {
    const e = SRC.indexOf("kettenRepository.vorschau");
    const bloc = SRC.slice(e, SRC.indexOf("}, [kontextSchluessel", e));
    expect(bloc).toMatch(/if \(da && !da\.refus\)/);
    expect(bloc, "sans branche else, l'ancien dossier survit a une lecture vide")
      .toMatch(/else\s*\{\s*setKette\(null\);\s*setDossier\(null\);/);
  });

  it("aucune remise a zero n'est faite DANS un effet : c'est la regle de la maison", () => {
    // `react-hooks/set-state-in-effect` interdit un `setState` synchrone dans
    // le corps d'un effet. La forme retenue est celle que React documente pour
    // ajuster un etat quand une prop change — et c'est aussi la seule qui
    // ferme la fenetre de clic decrite plus haut.
    const i = SRC.indexOf("lageGesehen");
    const avant = SRC.slice(0, i);
    expect(avant, "une remise a zero a ete laissee dans un effet en amont")
      .not.toMatch(/useEffect\([^)]*setKette\(null\)/s);
  });
});
