// ============================================================
//  BANC C5 · SECOND ÉTAGE (CHAÎNE) — L'INTÉGRATION DE LA PHASE C.
//  29.09.2026, mission C5 (Wortlaut 219, phase C ; sections 4A, 4B, 5, 7).
//
//  ============================================================
//  UN BANC N'EST PAS UN NAVIGATEUR, ET CE BANC LE DIT.
//
//  Le dépôt n'a ni jsdom ni @testing-library : aucun composant ne se rend
//  ici. Ce banc fait ce que la maison fait déjà pour la cascade et pour les
//  quatre livraisons de la phase C — il PINCE la règle dans la source et la
//  CROISE avec ce qui doit la déclencher. C'est un fait mécanique
//  vérifiable sans navigateur.
//
//  CE QU'IL MESURE VRAIMENT : que le FIL EXISTE. La leçon du 24.09 dit la
//  chose à l'envers — « la règle était juste, mais rien ne l'appelait quand
//  le fait arrivait ». C'est exactement le risque d'une mission
//  d'intégration : cinq écrans parfaits, une porte parfaite, et aucun
//  bouton qui la franchisse. Chaque assertion ci-dessous nomme UN fil et
//  vérifie ses deux bouts.
//
//  CE QU'IL NE PROUVE PAS, et qui reste dû à une sonde d'écran : que le
//  panneau s'ouvre vraiment au clic, qu'il tombe dans l'écran à 375 px, et
//  qu'aucune règle d'un autre fichier n'écrase les siennes. Écrire « PASS ·
//  écran vérifié » d'après ce banc serait un faux vert de plus.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { css } from "../../../styles.js";
import auto from "../../../i18n.auto.js";
import { PHASEC_SCHIRME, PHASEC_REFUS_TEXT } from "../../../lib/phasec.js";

const SRC = path.resolve(process.cwd(), "src");
const lire = (rel) => fs.readFileSync(path.join(SRC, rel), "utf8");

const APP = lire("legacy/App.jsx");
const TOR = lire("modules/phasec/PhaseCTor.jsx");
const HOTE = lire("modules/phasec/PhaseCSchirme.jsx");
const AKTE = lire("modules/projekte/components/AkteAnsicht.jsx");
const POSTFACH = lire("modules/dateien/components/BaustellenPostfach.jsx");
const DATENCENTER = lire("modules/datencenter/components/DatencenterView.jsx");
const SCHICHT = lire("modules/einsatzsteuerung/components/SchichtDetail.jsx");
const LNW_TAB = lire("modules/ln/components/LnwTab.jsx");
const LN_VIEW = lire("modules/ln/components/LnManagementView.jsx");
const STYLES_SRC = lire("styles.js");

const LANGUES = ["fr", "en", "tr", "pl", "ro"];

// ------------------------------------------------------------
//  ① LE FIL EXISTE — six appelants franchissent vraiment la porte.
// ------------------------------------------------------------
describe("C5 · CHAÎNE — chaque écran a un déclencheur, pas seulement une règle", () => {
  it("l'hôte est monté UNE fois, et par le tourniquet, pas par le gros fichier", () => {
    // Deux montages feraient deux abonnés : le second écraserait le premier
    // dans `phaseCHostSetzen`, et un panneau ouvert depuis l'un se
    // fermerait chez l'autre.
    expect(APP.match(/<PhaseCTor\b/g) || []).toHaveLength(1);
    expect(APP).toMatch(/import PhaseCTor from "\.\.\/modules\/phasec\/PhaseCTor\.jsx"/);
    // Le gros hôte n'est JAMAIS importé par App.jsx : il ne doit arriver
    // qu'au premier clic.
    expect(APP).not.toMatch(/PhaseCSchirme\.jsx/);
  });

  it("le tourniquet ne monte le gros hôte QUE lorsqu'un écran est demandé", () => {
    // Sans ce `if`, `faul` rendrait son squelette de chargement dans la
    // coquille à chaque ouverture de l'app, pour un panneau que personne
    // n'a demandé.
    expect(TOR).toMatch(/if \(!ziel\) return null;/);
    expect(TOR).toMatch(/faul\(\(\) => import\("\.\/PhaseCSchirme\.jsx"\)\)/);
    expect(TOR).toMatch(/phaseCHostSetzen\(setZiel\)/);
  });

  it("le Baustellen-Postfach ouvre les TROIS portes du dossier", () => {
    expect(POSTFACH).toMatch(/phaseCOeffnen\(/);
    for (const s of ["AKTE", "CHECKLISTE", "KONTROLLE"]) {
      expect(POSTFACH, s).toContain(`PHASEC_SCHIRME.${s}`);
    }
    // Et la clé qui part est CELLE DU KASTEN — la même que le LN-Management,
    // le carburant et les photos emploient déjà.
    expect(POSTFACH).toMatch(/baustelleKey: kasten && kasten\.key/);
  });

  it("le Datencenter ouvre la Dokument-Ansicht — et seulement sur les lignes qui en ont une", () => {
    expect(DATENCENTER).toContain("PHASEC_SCHIRME.DOKUMENT");
    // `herkunft` portait « sert au clic ouvrir la source » depuis le 29.09 et
    // personne ne l'appelait. Voici les deux bouts du fil.
    expect(DATENCENTER).toMatch(/d\.herkunft && d\.herkunft\.view === "dokument"/);
    expect(DATENCENTER).toMatch(/dokumentId: d && d\.herkunft && d\.herkunft\.id/);
  });

  it("le Schicht-Detail ouvre Checkliste et Kontrolle, et emporte SON jour", () => {
    expect(SCHICHT).toContain("PHASEC_SCHIRME.CHECKLISTE");
    expect(SCHICHT).toContain("PHASEC_SCHIRME.KONTROLLE");
    // Tout le prix de ce deuxième chemin : sans `tag`, il faudrait recocher
    // le jour qu'on vient de désigner.
    expect(SCHICHT).toMatch(/PHASEC_SCHIRME\.KONTROLLE, \{ tag: Number\(tag\) \}/);
    // Et App.jsx lui donne bien la clé, dans la graphie de la maison.
    // Chaîne 11, 08.10.2026 : depuis le lot H (Wortlaut 455, recette sd-r3), la clé
    // n'est posée que si le Kasten porte un nom ; sinon elle est vide et le panneau
    // ferme les deux portes en disant pourquoi. Le banc lisait l'ancienne forme sans
    // condition ; il lit maintenant la clé ET sa condition.
    expect(APP).toMatch(/baustelleKey=\{\(\(b\.titles\|\|\[\]\)\.find\(Boolean\)\)\?`\$\{week\.tag\}\|\$\{zDetail\.bi\}`:""\}/);
  });

  it("les Stammdaten reçoivent l'onglet Kunden, et le module ln l'onglet LNW", () => {
    expect(APP).toMatch(/<KundenStammdaten stammdaten=\{sd\}/);
    expect(APP).toMatch(/KundenStammdaten=faul\(/);
    expect(LN_VIEW).toMatch(/setSeg\("lnw"\)/);
    expect(LN_VIEW).toMatch(/<LnwTab data=\{data\}/);
  });

  it("l'Akte elle-même rouvre un document et les deux écrans du dossier", () => {
    expect(AKTE).toContain("PHASEC_SCHIRME.DOKUMENT");
    expect(AKTE).toContain("PHASEC_SCHIRME.CHECKLISTE");
    expect(AKTE).toContain("PHASEC_SCHIRME.KONTROLLE");
  });

  it("l'hôte sait rendre les QUATRE écrans que la porte sait ouvrir — aucun orphelin", () => {
    // Un écran déclaré dans la porte et absent de l'hôte s'ouvrirait sur du
    // vide ; l'inverse serait du code mort. On compte les deux sens.
    for (const s of Object.keys(PHASEC_SCHIRME)) {
      expect(HOTE, s).toContain(`PHASEC_SCHIRME.${s}`);
    }
    for (const c of ["DokumentAnsicht", "Checkliste", "KontrolleVorbereiten", "AkteAnsicht"]) {
      expect(HOTE, c).toMatch(new RegExp(`<${c}\\b`));
    }
  });

  it("l'hôte ne se donne PAS le droit d'écrire : il le lit dans la matrice", () => {
    // Un panneau qui poserait `darfSchreiben={true}` serait la trentième
    // fonction `security definer` de cette maison.
    expect(HOTE).toMatch(/darfSchreiben\("dateien", drole, schreibRechte\)/);
    expect(HOTE).not.toMatch(/darfSchreiben=\{true\}/);
    expect(APP).toMatch(/schreibRechte=\{\(data&&data\.stammdaten&&data\.stammdaten\.schreibrechte\)\|\|null\}/);
  });
});

// ------------------------------------------------------------
//  ② CE QUI N'EST PAS LU NE VAUT PAS « AUCUN » (n°450).
// ------------------------------------------------------------
describe("C5 · CHAÎNE — un inconnu n'est jamais montré comme un fait", () => {
  it("l'hôte distingue « pas encore lu » de « lu et vide »", () => {
    expect(HOTE).toMatch(/dokQ\.data === undefined \? null : \(dokQ\.data \|\| \[\]\)/);
  });

  it("l'écran Akte le distingue aussi, pour les documents ET pour le registre", () => {
    expect(AKTE).toMatch(/if \(dokQ\.data === undefined\) return null;/);
    expect(AKTE).toMatch(/aktenQ\.data === undefined \? null : aktenRegisterAus/);
    // Et une liste NON LUE se dit, au lieu de se taire.
    expect(AKTE).toMatch(/eintraege === null[\s\S]{0,120}Wird geladen/);
  });

  it("l'écran Akte dit quand la LECTURE A ÉCHOUÉ — il ne montre pas « aucun »", () => {
    expect(AKTE).toMatch(/dokQ\.isError &&/);
    expect(AKTE).toContain("Die Dokumente konnten nicht gelesen werden.");
  });

  it("l'onglet LNW ne transforme pas une liste non lue en liste vide", () => {
    expect(LNW_TAB).toMatch(/dokQ\.data === undefined \? null : \(dokQ\.data \|\| \[\]\)/);
  });

  it("AUCUN écran ne lit un champ qui N'EXISTE PAS sur `data`", () => {
    // DEUX DÉFAUTS MESURÉS ICI, et tous deux MUETS.
    //  · `data.projekte` n'existe pas — les projets vivent dans
    //    `state:projekte`. `checklisteAbgleich` ne regarde ses projets que
    //    sous `Array.isArray(...)` : il aurait simplement CESSÉ de vérifier,
    //    et le rapprochement « aucun projet connu » ne serait jamais apparu.
    //  · `data.ist` n'existe pas — `ist` descend en prop depuis App.jsx.
    //    `lnwZeilen` serait retombé sur le prévu, et le justificatif serait
    //    parti à la signature avec les heures du PLAN.
    // Ni l'un ni l'autre n'aurait produit la moindre erreur à l'écran.
    for (const [nom, src] of [["Akte", AKTE], ["hôte", HOTE], ["onglet LNW", LNW_TAB]]) {
      expect(src, `${nom} lit data.projekte`).not.toMatch(/data\s*&&\s*data\.projekte/);
      expect(src, `${nom} lit data.ist`).not.toMatch(/data\s*&&\s*data\.ist\b/);
    }
    // …et les deux lisent bien LEUR source.
    expect(AKTE).toMatch(/projekteRepository\.liste\(\)/);
    expect(HOTE).toMatch(/projekteRepository\.liste\(\)/);
    expect(LN_VIEW).toMatch(/<LnwTab[\s\S]{0,120}ist=\{props\.ist\}/);
  });

  it("un champ inconnu de l'Akte porte le MOT, pas seulement une couleur", () => {
    // « Une couleur seule ne se lit pas sur un écran en noir et blanc ni par
    // qui ne distingue pas l'ambre. »
    expect(AKTE).toMatch(/const OFFEN = "zu ergänzen";/);
    expect(AKTE).toMatch(/<span className="akt-offen">\{tt\(OFFEN\)\}<\/span>/);
  });

  it("le compteur de menu ne compte pas ZÉRO sur une lecture non faite", () => {
    // Un `|| []` ici aurait peint un menu calme sur une lecture qui n'a pas
    // eu lieu — et personne n'aurait su qu'il manquait quelque chose.
    //
    // ── LA MOITIE DE LA FENETRE (posee dans le commit de fusion, prescrite par
    //    L10), gardee mot pour mot parce qu'elle porte la moitie du diagnostic
    //    que la mienne ne porte pas :
    // BUGS-947 S027-6 (L01) : la propriete, et plus le litteral `?0` qui la
    // contredisait. Le canal « pas mesure » de `menueZaehler` est la clef a
    // `null` ; rendre `undefined` seul ne suffisait pas. (Remplacement prescrit
    // par L10, pose par la fenetre la ou les deux moities existent.)
    //
    // ── LA MOITIE DE L01 (16.10.2026), qui dit POURQUOI l'ancre d'avant ne
    //    pouvait pas attraper ca : elle epinglait `dokBadgeQ.data===undefined?0`,
    //    ET CE `0` EST EXACTEMENT CE QUE LE TITRE DE CE CAS INTERDIT. Le `|| []`
    //    que le commentaire du haut proscrit et le `?0` que l'ancre exigeait
    //    peignent la meme chose, par le meme chemin. L'ancre gardait donc la
    //    faute qu'elle nommait, et elle etait VERTE dessus sur la base, depuis
    //    toujours.
    //
    // ── ET POURQUOI LA FORME EST UNE CAPTURE ET NON DEUX LITTERAUX : un garde
    //    ancre sur un texte exact rougit quand le code qu'il protege devient
    //    meilleur (L10, 16.10). `?void 0` ou toute autre ecriture du meme fait
    //    feraient tomber un litteral et laissent passer celle-ci. Dents
    //    mesurees : cette forme est ROUGE SUR LA BASE, avec le bon motif —
    //    « une lecture non faite est rendue comme un NOMBRE ».
    const t = APP.match(/const dokOffen=dokBadgeQ\.data===undefined\?(\w+)/);
    expect(t, "le compteur de documents ne distingue plus la lecture non faite").not.toBeNull();
    expect(t[1], "une lecture non faite est rendue comme un NOMBRE").not.toMatch(/^\d+$/);
    // la seconde moitie, et c'est elle qui fait que l'ecran n'affiche RIEN :
    expect(APP, "le menu ne sait pas que la lecture n'a pas eu lieu")
      .toContain('if(dokBadgeQ.data===undefined&&!("postfach" in f))f.postfach=null;');
  });
});

// ------------------------------------------------------------
//  ③ UN REFUS PORTE SON MOTIF, AVANT ET APRÈS LE CLIC.
// ------------------------------------------------------------
describe("C5 · CHAÎNE — aucun geste ne refuse en silence", () => {
  it("les deux textes de refus de la porte existent dans les cinq langues", () => {
    for (const text of Object.values(PHASEC_REFUS_TEXT)) {
      for (const l of LANGUES) expect(auto[l], `${l} · ${text}`).toHaveProperty(text);
    }
  });

  it("chaque bouton de la phase C porte son motif AVANT le clic (title)", () => {
    // Le banc `audit-knopf-ohne-grund` garde l'app entière ; celui-ci garde
    // nommément les surfaces de cette mission, pour que le jour où l'un des
    // six appelants perd son `title`, le rouge dise « C5 ».
    for (const [nom, src] of [["Postfach", POSTFACH], ["Schicht-Detail", SCHICHT]]) {
      const morceaux = src.split("phaseCTor(");
      expect(morceaux.length, nom).toBeGreaterThan(1);
      // Chaque bouton qui appelle la porte est précédé d'un `title` ternaire.
      for (const m of morceaux.slice(1)) {
        const avant = src.slice(0, src.indexOf(m));
        expect(avant.slice(-600), nom).toMatch(/title=\{/);
      }
    }
    expect(DATENCENTER).toMatch(/title=\{d\.herkunft\.id[\s\S]{0,200}\}/);
  });

  it("le refus s'affiche APRÈS le clic, dans un champ à lui", () => {
    // Un champ d'erreur partagé efface le refus du voisin — leçon du 29.09
    // sur `kopieFehler`.
    expect(POSTFACH).toMatch(/setPhaseCFehler\(tt\(r\.refus\.text\)\)/);
    expect(SCHICHT).toMatch(/setPhaseCFehler\(tt\(r\.refus\.text\)\)/);
    expect(AKTE).toMatch(/setFehler\(tt\(r\.refus\.text\)\)/);
    // Le Datencenter n'a pas de bandeau : il le dit par un toast.
    expect(DATENCENTER).toMatch(/toast && toast\(tt\(r\.refus\.text\), "warn"\)/);
  });
});

// ------------------------------------------------------------
//  ④ LES MENUS SONT SACRÉS (n°60), ET LES COMPTEURS ONT UNE SOURCE.
// ------------------------------------------------------------
describe("C5 · CHAÎNE — section 4A : rien ne disparaît, deux chiffres s'ajoutent", () => {
  // La table du menu, bornée par son ouverture et sa fermeture. Le repère de
  // fin est cherché À PARTIR de l'ouverture : « Multi-profils par compte »
  // apparaît aussi l.783, bien avant, et une recherche depuis le début du
  // fichier rendait une tranche VIDE — donc un banc vert qui ne mesurait
  // rien. Un banc qui se trompe de tranche est pire qu'un banc absent.
  const debut = APP.indexOf("const NAVG=[");
  const NAVG = APP.slice(debut, APP.indexOf("// Multi-profils par compte", debut));

  // 30.09.2026 · P5 — LE COMPTE MONTE À 63, ET C'EST UN AJOUT DÉCLARÉ.
  // D5 a posé l'écran « Entscheidungen » (la file unique, clause 219 règle
  // ①). La règle n°60 dit qu'aucune entrée ne DISPARAÎT ni ne change de nom ;
  // elle n'interdit pas d'en ajouter une. Le banc mesure donc les deux sens :
  // le compte exact, ET l'ajout nommé — sans quoi un retrait compensé par un
  // ajout passerait sans bruit.
  // 01.10.2026 · QM3 — LE COMPTE EXACT ÉTAIT UN PIÈGE, ET IL S'EST REFERMÉ.
  // Le point exigeait quinze groupes et soixante-trois entrées. Le registre
  // des écarts est arrivé le 01.10 avec son groupe « QUALITÄT » et son entrée
  // « abweichungen » : seize et soixante-quatre, donc rouge, pour un AJOUT que
  // la règle n°60 autorise en propres termes. Et un compte figé ne tenait
  // même pas ce qu'il promettait : il laissait passer un retrait compensé par
  // un ajout, puisque le total, lui, ne bougeait pas.
  //
  // Le point tient donc la règle elle-même, dans ses deux sens : AUCUN code du
  // socle ne disparaît — ils sont nommés un par un, c'est cela qui interdit le
  // retrait compensé — et le menu ne peut que GRANDIR. Compte du jour, pour
  // mémoire : seize groupes, soixante-quatre entrées au 01.10.2026.
  const SOCLE = Object.freeze([
    "entscheidungen", "gfcockpit", "berichte", "koord", "todosall", "ziele",
    "ueberwachung", "cockpit", "monat", "finanzen", "rentab", "statzuord",
    "statkosten", "defizit", "plan", "quartal", "bilanz", "postfach",
    "datencenter", "fuel", "material", "matverfolgung", "ln", "notation", "wa",
    "unbest", "durchfuehrung", "msgs", "antr", "abwesenheiten", "todos",
    "unterkunft", "fahrgemeinschaft", "fzliste", "fzzuord", "fzprotokoll",
    "fzpostfach", "fzfuehrerschein", "fzadac", "fzwartung", "fzereignis",
    "fzfahrten", "fzversicherung", "fzkosten", "dokumente", "schulungen",
    "urlaubverw", "bestaetigungen", "kosten", "psakleidung", "medizinisch",
    "lohnauto", "lohn", "lohnmonat", "loehne", "speicher", "stamm", "projekte",
    "abweichungen", "qmcockpit", "assistent", "dokumentation", "verlauf",
    "diagnose", "konto", "showroom",
  ]);
  // Le socle a gagne le groupe ASSISTENT (clause 325) : dix-sept groupes.
  const GROUPES_SOCLE = 17;

  it("aucune entrée du socle ne disparaît, et le menu ne peut que grandir", () => {
    const groupes = NAVG.match(/^ \["[A-ZÄÖÜ&\s]+",\[/gm) || [];
    expect(groupes.length,
      "un groupe du menu a disparu — la règle n°60 l'interdit")
      .toBeGreaterThanOrEqual(GROUPES_SOCLE);
    const entrees = NAVG.match(/\["[a-z0-9]+","[^"]+",I\.[a-z]+\]/g) || [];
    expect(entrees.length).toBeGreaterThanOrEqual(SOCLE.length);
    // NOMMÉES UNE PAR UNE : c'est ce qui interdit le retrait compensé.
    const codes = entrees.map((e) => /\["([a-z0-9]+)"/.exec(e)[1]);
    const perdues = SOCLE.filter((c) => !codes.includes(c));
    expect(perdues, `entrée(s) du menu disparue(s) : ${perdues.join(", ")}`).toEqual([]);
    // Et les dernières arrivées, nommées une par une : la file unique de D5,
    // le registre des écarts de QM2, l Ubersicht du QM, et le Josan-Assistent
    // de la clause 325.
    expect(NAVG).toContain('["entscheidungen","Entscheidungen"');
    expect(NAVG).toContain('["abweichungen","Abweichungen & Maßnahmen"');
    expect(NAVG).toContain('["qmcockpit","QM-Übersicht"');
    expect(NAVG).toContain('["assistent","Josan-Assistent"');
  });

  it("les entrées que la phase C touche existent, avec leur libellé d'origine", () => {
    // n°60 : « restaure les menu d avant … remets la version comme c etait ».
    // Un compteur s'ajoute SUR l'entrée ; il ne la renomme pas.
    expect(NAVG).toContain('["postfach","Baustellen-Postfach"');
    expect(NAVG).toContain('["stamm","Stammdaten"');
    expect(NAVG).toContain('["ln","Leistungsnachweise"');
    expect(NAVG).toContain('["datencenter","Datencenter"');
  });

  // 30.09.2026 · P5 — LA FORME A CHANGÉ, LA SOURCE NON. `badge(id)` était
  // une chaîne de ternaires `id==="x"&&…` ; D5 l'a remplacée par la table
  // `altZaehler`, que `menueZaehler` lit. Ce que ce banc mesurait — « le
  // chiffre vient d'une source mesurable, pas d'une déduction » — se mesure
  // exactement pareil sur la table. Ce n'est pas un assouplissement : les
  // deux CALCULS eux-mêmes (`offenePflicht`, `lnwTyp`) sont toujours exigés
  // mot pour mot, et c'est eux qui portent la mesure.
  it("les deux compteurs neufs lisent une source MESURABLE, pas une déduction", () => {
    // `postfach` : ce que le document déclare lui-même comme obligatoire et
    // manquant. `stamm` : le client dont le LNW-Typ n'est pas réglé.
    expect(APP).toMatch(/postfach:dokOffen/);
    expect(APP).toMatch(/stamm:kundenOffen/);
    expect(APP).toMatch(/offenePflicht\(d\)\.length>0/);
    expect(APP).toMatch(/!norm\|\|!norm\.lnwTyp/);
  });

  it("les cinq badges d'avant sont intacts — aucun n'a été remplacé", () => {
    // Les cinq sources d'avant sont rangées telles quelles dans la table, et
    // le banc les y lit avec LEUR variable : `msgs:unread` ne peut pas passer
    // pour `msgs:0`. Une entrée retirée de la table rougit ici.
    const quelle = { antr: "openA", msgs: "unread", ln: "lnOffen", unbest: "ubBadge", fuel: "kfBadge" };
    for (const [id, v] of Object.entries(quelle)) {
      expect(APP, id).toMatch(new RegExp(`${id}:${v}\\b`));
    }
  });
});

// ------------------------------------------------------------
//  ⑤ LA CHARTE 4B SUR LES DEUX FAMILLES NEUVES (.akt-*, .phc-*).
// ------------------------------------------------------------
describe("C5 · CHAÎNE — charte 4B sur l'Akte et le panneau", () => {
  // La tranche commence AU `/*` qui ouvre le bloc, pas au titre : sinon le
  // commentaire d'en-tête est amputé de son ouverture, le retrait des
  // commentaires ne l'attrape plus, et le mot « !important » écrit DANS la
  // phrase qui énonce la règle se compte comme une infraction. C'est
  // exactement le faux rouge que la fusion des quatre livraisons a produit
  // sur le sweep 4B, à l'échelle d'un seul bloc.
  //
  //  29.09.2026 · P2 — ET LA TRANCHE SE FERME. Elle n'avait pas de FIN :
  //  elle courait du titre de C5 jusqu'au bout du fichier. Tant que C5 était
  //  le dernier bloc de la feuille, cela ne se voyait pas. Dès que P0 a posé
  //  ses vingt-quatre jetons de rôle sous lui, cette garde a compté les
  //  VALEURS DE CES JETONS comme vingt-huit couleurs en dur de la livraison
  //  C5 — vingt-huit couleurs qu'aucune règle de C5 n'écrit, et que P0
  //  écrit légitimement puisque déclarer un jeton, c'est écrire une couleur
  //  une fois pour que plus personne n'ait à le faire.
  //  Mesuré au commit de fusion, AVANT que P2 n'écrive une ligne : 28.
  //  La tranche s'arrête donc au `/*` qui ouvre le bloc ancré suivant. Ce
  //  n'est pas un affaiblissement : la garde retrouve exactement ce qu'elle
  //  voulait juger — le bloc de SA livraison — au lieu de juger la feuille
  //  entière. Les blocs ancrés ont chacun leur propre garde (P0 :
  //  p0.design-premium ; P2 : p2.phasec-premium), qui les juge au même
  //  critère et avec leur témoin positif.
  // 29.09.2026, P1 — ET ELLE S'ARRÊTE OÙ LE BLOC S'ARRÊTE. La tranche
  // courait jusqu'à la FIN du gabarit : tout bloc écrit après celui de C5
  // lui était imputé. La phase P a posé les siens à la suite (les jetons de
  // rôle de P0, qui DÉCLARENT vingt-huit couleurs parce que c'est leur
  // travail), et cette garde est devenue rouge pour des règles qui ne sont
  // pas les siennes. Ce n'est pas un affaiblissement : la garde lit
  // désormais exactement ce qu'elle dit lire, donc elle redevient capable
  // de condamner le bloc de C5 — un faux rouge qui s'installe finit par
  // être ignoré, et c'est ainsi qu'un vrai passe. La borne est le premier
  // bloc nommé qui suit (`== ANKER-…`), et à défaut la fin du fichier.
  const titre = STYLES_SRC.indexOf("C5 · 29.09.2026 — L'AKTE");
  // 29.09 (après P0) : le bloc s'arrête où commence le premier bloc ANCRÉ qui
  // le suit (`== ANKER-… ==`) — sinon la tranche courait jusqu'au bout du
  // fichier et jugeait les jetons de P0 comme des couleurs en dur de l'Akte.
  // La borne est prise au COMMENTAIRE qui ouvre ce bloc ancré, pas au
  // marqueur lui-même : sinon l'en-tête du voisin entrait dans la tranche.
  const debut = STYLES_SRC.lastIndexOf("/*", titre);
  const suivant = STYLES_SRC.indexOf("== ANKER-", titre);
  const fin = suivant > -1 ? STYLES_SRC.lastIndexOf("/*", suivant) : STYLES_SRC.length;
  const BLOC = STYLES_SRC.slice(debut, fin);

  it("la tranche jugée EST celle de C5, et elle s'arrête au bloc suivant", () => {
    // TÉMOIN DE L'INSTRUMENT. Une tranche sans fin jugerait tout ce qui
    // vient après C5 dans la feuille ; une tranche vide ne jugerait rien.
    expect(BLOC.length, "la tranche de C5 est vide ou introuvable").toBeGreaterThan(3000);
    expect(BLOC, "la tranche ne contient pas la règle d'ouverture de C5").toContain(".phc-voile{");
    expect(BLOC, "la tranche ne contient pas la dernière famille de C5").toContain(".akt-mehr{");
    expect(BLOC, "la tranche déborde sur le bloc ancré suivant").not.toContain("== ANKER-");
  });

  it("aucune couleur écrite en dur dans le bloc de la livraison (point 1)", () => {
    const hex = BLOC.match(/#[0-9a-fA-F]{3,8}\b/g) || [];
    expect(hex, `couleurs en dur : ${hex.join(", ")}`).toEqual([]);
    // …et la preuve que le bloc emploie bien les jetons du thème.
    expect(BLOC).toMatch(/\$\{C\.line\}/);
    expect(BLOC).toMatch(/\$\{C\.amber\}/);
    expect(BLOC).toMatch(/\$\{C\.red\}/);
  });

  it("zéro !important neuf (point 7)", () => {
    expect((BLOC.replace(/\/\*[\s\S]*?\*\//g, "").match(/!important/g) || []).length).toBe(0);
  });

  it("une colonne sous 430 px, et des cibles de 44 px (point 3)", () => {
    expect(css).toMatch(/@media\(max-width:430px\)\{[\s\S]*?\.akt-gitter\{grid-template-columns:1fr\}/);
    for (const klasse of [".akt-x", ".akt-d-btn", ".akt-mehr", ".phc-x", ".sd-mehr"]) {
      const re = new RegExp(`\\${klasse}\\{[^}]*(min-height:44px|height:44px)`);
      expect(css, klasse).toMatch(re);
    }
  });

  it("le rembourrage n'ajoute rien à la hauteur : les deux boîtes sont en border-box", () => {
    // Leçon mesurée : un rembourrage ajouté à `100svh` déborde.
    expect(css).toMatch(/\.phc-voile\{[^}]*box-sizing:border-box/);
    expect(css).toMatch(/\.phc-panel\{[^}]*box-sizing:border-box/);
  });

  it("le mode sombre est COMPLET, pas partiel (point 10)", () => {
    for (const klasse of [".akt", ".akt-x", ".phc-x", ".akt-hinweis", ".akt-d-btn", ".sd-mehr"]) {
      expect(css, klasse).toContain(`[data-theme=dark] ${klasse}`);
    }
  });

  it("un statut se lit dans sa PASTILLE, jamais dans la couleur d'un bouton (point 6)", () => {
    // L'écran Akte range ses états dans `wchip`, la pastille de la maison —
    // et aucun bouton de l'écran ne prend une couleur d'état.
    expect(AKTE).toMatch(/className=\{`wchip \$\{ZUSTAND_CHIP\[d\.zustand\] \|\| "slate"\}`\}/);
    expect(AKTE).not.toMatch(/className="[^"]*akt-mehr[^"]*(green|red|amber)/);
  });

  it("SAIN — les classes posées dans le JSX existent vraiment dans le gabarit", () => {
    // Une classe posée « au cas où », sans règle en face, est une classe
    // morte : elle promet un style que personne n'écrira.
    const posees = new Set();
    for (const m of AKTE.matchAll(/className="([^"{}]+)"/g)) {
      for (const c of m[1].split(/\s+/)) if (c.startsWith("akt-") || c === "akt") posees.add(c);
    }
    expect(posees.size).toBeGreaterThan(10);
    for (const c of posees) expect(css, `.${c} sans règle`).toContain(`.${c}`);
  });
});
