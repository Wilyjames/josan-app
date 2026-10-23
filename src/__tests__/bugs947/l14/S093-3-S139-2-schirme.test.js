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
import { bisMarke } from "../../_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { kettenRepository as K, ketteId } from "../../../lib/ketten/repository.js";
import { KETTE_ABWESENHEIT } from "../../../lib/ketten/abwesenheit.js";
import { effektiveZelle } from "../../../lib/woche.js";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import i18n from "../../../i18n.auto.js";

const lire = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
/** Le CODE seul. Sans cela une assertion « cette ligne n'existe plus » peut
 *  retomber sur le commentaire qui la CITE pour expliquer pourquoi elle a ete
 *  retiree — mesure faite : c'est arrive a ce banc meme. */
const codeSeul = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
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


  it("l'effet d'ouverture n'efface RIEN quand la porte ne trouve pas : banc CORRIGE", async () => {
    // ------------------------------------------------------------
    //  CE CAS EXIGEAIT L INVERSE, ET IL AVAIT TORT. Je l avais ecrit pour
    //  epingler un `else { setKette(null); setDossier(null); }` que j avais
    //  ajoute PAR SYMETRIE avec la branche du dessus. La question de L02 — « as-tu
    //  ajoute un oubli d etat parce qu un endroit voisin le faisait ? » — m a fait
    //  rejouer, et cet oubli etait une REGRESSION DE MA PROPRE CORRECTION.
    //
    //  LA MESURE, de bout en bout, plus bas dans ce meme cas : l etape 1 de la
    //  chaine ecrit le remplacant dans `abgerechnet` ; `App.jsx` batit
    //  `kontext.abwesender` depuis `effektiveZelle(pd).name`, la personne
    //  EFFECTIVE de la cellule ; apres le geste, cette personne change, donc
    //  `kontext` change, donc l id recalcule par le pere ne designe plus aucun
    //  dossier — et mon `else` effacait alors le dossier que le geste venait tout
    //  juste de rendre, avec le texte de son refus. L utilisateur perdait son
    //  dossier apres la PREMIERE etape et ne pouvait plus jouer les suivantes.
    //
    //  AVANT ma correction, le dossier perime survivait (c'etait le defaut
    //  S139-2) et le parcours marchait PAR ACCIDENT. Ma correction a ferme le
    //  vrai defaut et ouvert celui-la.
    //
    //  CE QUI GARDE LE DEFAUT S139-2 MAINTENANT : l oubli est a UN SEUL endroit,
    //  au rendu, et il porte sur la PORTEE du dossier — changer de Schicht ou de
    //  chaine efface tout avant que l effet ne lise la porte. Le cas suivant le
    //  mesure. Une lecture vide, elle, ne prouve rien : elle dit seulement que le
    //  pere nomme la cellule autrement depuis que la chaine l a modifiee.
    // ------------------------------------------------------------
    const e = SRC.indexOf("kettenRepository.vorschau");
    const bloc = codeSeul(SRC.slice(e, SRC.indexOf("}, [kontextSchluessel", e)));
    expect(bloc).toMatch(/if \(da && !da\.refus\)/);
    expect(bloc, "l'oubli fautif est revenu dans l'effet")
      .not.toMatch(/else\s*\{\s*setKette\(null\)/);

    // LA MESURE. Monde invente, vrai magasin en mode demo.
    setDemo(true);
    for (const k of Object.keys(MEM)) delete MEM[k];
    _resetDemo();
    const TAG = "KW40-26", DATUM = "2026-10-02", ABWESEND = "Karim Muster";
    const leer7 = () => Array.from({ length: 7 }, () => ({}));
    await planungRepository.writeWeek(TAG, { tag: TAG, monday: "2026-09-28", blocks: [{
      addr: "Musterstadt, 76870 Musterstadt", rechnr: "",
      titles: ["", "", "", "", "Musterstadt", "", ""],
      days: [...leer7().slice(0, 4),
        { uhrzeit: "22:00-06:00", kunde: "Musterbahn Beispiel", anr: "A-9001", sid: "sid-musterstadt-1" },
        {}, {}],
      pers: [{ perDay: [{}, {}, {}, {}, { gemeldet: ABWESEND, maId: "ma-karim", funktion: "150 SA" }, {}, {}] }],
    }] });
    await sSet("state:antraege", [{ id: "a1", typ: "Urlaub", name: ABWESEND,
      von: DATUM, bis: DATUM, status: "genehmigt" }]);
    setVerlaufAkteur({ name: "Gerda Muster", drole: "einsatzleiter" });

    const KTX = { block: 0, tag: 4, pi: 0, weekTag: TAG, sid: "sid-musterstadt-1",
      baustelle: "Musterstadt", abwesender: ABWESEND, ersatz: "Adel Muster",
      ersatzMaId: "ma-adel", funktion: "150 SA", datum: DATUM };
    const ID = ketteId(KETTE_ABWESENHEIT, KTX);
    await K.vorbereiten({ kette: KETTE_ABWESENHEIT, kontext: KTX });
    await K.freigeben({ ketteId: ID, schritte: ["plan_ersetzen"] });
    const r = await K.schrittAusfuehren({ ketteId: ID, schritt: "plan_ersetzen",
      woche: await planungRepository.readWeek(TAG),
      darfEingeplant: () => true, kundenregelGeprueft: true });
    expect(r.art, "l'etape 1 n'a pas abouti : la mesure ne prouverait rien").toBe("erledigt");

    // ① Le geste a change la personne EFFECTIVE de la cellule.
    const occupant = effektiveZelle(r.woche.blocks[0].pers[0].perDay[4]);
    expect(occupant.name).toBe("Adel Muster");
    expect(occupant.quelle).toBe("abgerechnet");

    // ② Donc l id que le pere recalcule n'est plus celui du dossier ouvert...
    const idRecalcule = ketteId(KETTE_ABWESENHEIT, { ...KTX, abwesender: occupant.name });
    expect(idRecalcule).not.toBe(ID);
    const introuvable = await K.holen(idRecalcule);
    expect(!introuvable || !!introuvable.refus,
      "le dossier serait retrouvable : la fenetre d'effacement n'existerait pas").toBe(true);

    // ③ ...MAIS la PORTEE du dossier, elle, n'a pas bouge d'un cheveu. C'est
    //    exactement ce sur quoi l'oubli au rendu est desormais branche.
    const portee = (k) => ketteId(KETTE_ABWESENHEIT, { ...k, abwesender: "" });
    expect(portee({ ...KTX, abwesender: occupant.name })).toBe(portee(KTX));

    setVerlaufAkteur(null); setDemo(false);
  });

  it("l'oubli au rendu porte sur la PORTEE du dossier, pas sur le contexte entier", () => {
    const i = SRC.indexOf("const dossierBereich");
    expect(i, "la portee du dossier n'est pas calculee").toBeGreaterThan(0);
    // Elle vient de `ketteId` lui-meme, `abwesender` neutralise : impossible
    // qu'elle derive de la vraie clef des dossiers.
    expect(bisMarke(SRC, i, ";\n")).toMatch(/ketteId\(ketteCode,\s*\{\s*\.\.\.\(kontext \|\| \{\}\),\s*abwesender:\s*""\s*\}\)/);
    const bloc = codeSeul(SRC.slice(SRC.indexOf("const [lageGesehen"), SRC.indexOf("useEffect", i)));
    expect(bloc).toMatch(/dossierBereich !== lageGesehen/);
    expect(bloc, "l'oubli regarde encore le contexte entier").not.toMatch(/kontextSchluessel/);
    for (const r of [/setKette\(null\)/, /setDossier\(null\)/, /setFehler\(""\)/]) {
      expect(bloc, `la remise a zero oublie ${r}`).toMatch(r);
    }
    // LE DEFAUT S139-2 RESTE FERME : changer de Schicht change la portee.
    const a = { sid: "sid-musterstadt-1", abwesender: "Karim Muster" };
    const b = { sid: "sid-beispieldorf-2", abwesender: "Karim Muster" };
    const portee = (k) => ketteId(KETTE_ABWESENHEIT, { ...k, abwesender: "" });
    expect(portee(a)).not.toBe(portee(b));
    // Et la meme Schicht sur une AUTRE chaine est une autre portee.
    expect(ketteId("baustellenende", { ...a, abwesender: "" })).not.toBe(portee(a));
  });

  it("aucune remise a zero n'est faite DANS un effet : c'est la regle de la maison", () => {
    // `react-hooks/set-state-in-effect` interdit un `setState` synchrone dans
    // le corps d'un effet. La forme retenue est celle que React documente pour
    // ajuster un etat quand une prop change — et c'est aussi la seule qui
    // ferme la fenetre de clic decrite plus haut.
    const i = SRC.indexOf("const dossierBereich");
    const avant = codeSeul(SRC.slice(0, i));
    expect(avant, "une remise a zero a ete laissee dans un effet en amont")
      .not.toMatch(/useEffect\([^)]*setKette\(null\)/s);
  });
});
