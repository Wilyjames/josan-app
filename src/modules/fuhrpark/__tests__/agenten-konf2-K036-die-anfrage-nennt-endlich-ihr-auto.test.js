// ============================================================
//  K036 — « S46 : LA DEMANDE PEUT NOMMER SA VOITURE ».
//  LA PORTE LE POUVAIT DEPUIS S46 ; L'ÉCRAN, LUI, NE LE POUVAIT PAS.
//
//  LE ROUGE DE CONFIRMATION (KONF2, voie 2, deux passages) :
//    « La boîte "Fahrzeug anfragen" ne porte AUCUN select de véhicule. […]
//      L'UNIQUE appelant réel (App.jsx) envoie {maId,maName,grund} SANS
//      fahrzeugId — vérifié exhaustivement en source. Confirmé à l'écran deux
//      fois. » → `ecran_manquant: true`.
//
//  ET LE ROUGE ÉTAIT JUSTE. Le registre K036 promet : « `fahrzeugAnfrage-
//  Stellen({…, fahrzeugId})` optionnel (+ `kennzeichen` figé à la création) ;
//  un id inconnu du parc est ignoré, pas refusé ». Tout cela EXISTE dans
//  `repository.js` et se mesure ici (bloc ①). Mais un champ que personne ne
//  remplit jamais n'est pas une promesse tenue : `frage()` — la boîte de la
//  maison — ne sait porter qu'UN texte libre, jamais une liste. Le seul geste
//  d'homme qui ouvrait cette porte partait donc TOUJOURS sans véhicule, et la
//  cascade de S46 (« 1 offene Fahrzeug-Anfrage » au tableau d'impact, fermée
//  avec « Fahrzeug entfernt ») ne pouvait JAMAIS se déclencher en vrai : elle
//  n'était vraie qu'au banc, sur des demandes fabriquées par les tests.
//
//  LE GESTE DE CETTE PASSE : la boîte n'est plus un `frage()`. Elle est rendue
//  dans `MaFahrzeugPanel` avec SON select — le véhicule d'abord, le motif
//  ensuite — et sa valeur descend jusqu'à la porte sous le nom `fahrzeugId`.
//  Le vide reste le défaut : on n'accroche pas la demande d'un homme à une
//  voiture qu'il n'a pas nommée (`""` → `null`, mesuré au bloc ①).
//
//  RIEN N'A ÉTÉ TOUCHÉ DANS `repository.js` : la porte était bonne. On répare
//  à la porte d'abord — ici il n'y avait rien à y réparer, et ce banc le PROUVE
//  avant de regarder l'écran, au lieu de l'affirmer.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";

const ETAT = {
  fahrzeuge: [
    { id: "FZ-412", kennzeichen: "P-FZ-HAN-JS-412", typ: "auto", name: "P-VW Crafter", status: "werkstatt" },
    { id: "FZ-88", kennzeichen: "P-FZ-HAN-JS-88", typ: "auto", name: "P-Ersatzwagen", status: "verfuegbar" },
  ],
  protokolle: [], dokumente: [], ereignisse: [], zuordnungen: [], kfzKosten: [],
  versicherungen: [], einstellungen: {}, fuehrerscheine: {}, fahrzeugAnfragen: [],
};

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
  await sSet(FUHRPARK_KEY, JSON.parse(JSON.stringify(ETAT)));
});

// ------------------------------------------------------------
//  ① LA PORTE — elle tenait déjà, et on le mesure AVANT de toucher l'écran.
// ------------------------------------------------------------
describe("K036 · ① la porte savait déjà nommer la voiture — ce n'est pas elle qui manquait", () => {
  it("① le `fahrzeugId` que l'écran envoie est reçu, et le Kennzeichen se fige à la création", async () => {
    const a = await fuhrparkRepository.fahrzeugAnfrageStellen({
      maId: "P-KETTE-MA2", maName: "P-Kette Zwei", grund: "Ersatz für den Crafter", fahrzeugId: "FZ-412" });
    expect(a.fahrzeugId).toBe("FZ-412");
    expect(a.kennzeichen, "figé : la demande se relit même après la mort du véhicule")
      .toBe("P-FZ-HAN-JS-412");
    expect(a.status).toBe("offen");
  });

  it("② LE CAS DU SELECT LAISSÉ VIDE : `\"\"` devient `null`, jamais un lien mort", async () => {
    // C'est EXACTEMENT ce que l'écran envoie quand l'homme ne choisit rien :
    // `anfrage.fahrzeugId || null`. La demande générale ne change pas d'un
    // cheveu — c'est la garantie que ce geste n'abîme pas l'existant.
    const vide = await fuhrparkRepository.fahrzeugAnfrageStellen({
      maId: "P-KETTE-MA2", maName: "P-Kette Zwei", grund: "Brauche ein Auto für Montag",
      fahrzeugId: null });   // = ce que `anfrage.fahrzeugId || null` rend pour un select vide (P1, 10.09 : expression constante interdite par eslint)
    expect(vide.fahrzeugId).toBe(null);
    expect(vide.kennzeichen).toBe(null);
  });

  it("③ un id inconnu du parc est ignoré, pas refusé — le cri de l'homme ne se perd pas", async () => {
    const a = await fuhrparkRepository.fahrzeugAnfrageStellen({
      maId: "P-KETTE-MA2", maName: "P-Kette Zwei", grund: "Irgendein Auto", fahrzeugId: "FZ-GIBTS-NICHT" });
    expect(a.fahrzeugId, "aucun lien mort").toBe(null);
    expect((await fuhrparkRepository.uebersicht()).fahrzeugAnfragen,
      "mais la demande est bel et bien enregistrée").toHaveLength(1);
  });

  it("④ le motif reste Pflicht à la porte — le bouton grisé de l'écran ne fait que le redire", async () => {
    await expect(fuhrparkRepository.fahrzeugAnfrageStellen({
      maId: "P-KETTE-MA2", maName: "P-Kette Zwei", grund: "   ", fahrzeugId: "FZ-412" }))
      .rejects.toThrow("Grund ist Pflicht");
  });

  it("⑤ le véhicule visé se relit au Verlauf — la ligne que la cascade lira plus tard", async () => {
    await fuhrparkRepository.fahrzeugAnfrageStellen({
      maId: "P-KETTE-MA2", maName: "P-Kette Zwei", grund: "Ersatz für den Crafter", fahrzeugId: "FZ-412" });
    const zeile = (await verlaufListe()).find((l) => l.aktion === "fahrzeug_anfrage_gestellt");
    expect(zeile.details.fahrzeugId).toBe("FZ-412");
    expect(zeile.details.kennzeichen).toBe("P-FZ-HAN-JS-412");
  });
});

// ------------------------------------------------------------
//  ② L'ÉCRAN — la cellule que le mesureur a lue vide deux fois.
//
//  La fenêtre de lecture est BORNÉE PAR LE LANGAGE, jamais par un nombre de
//  signes : la leçon de S46 (une fenêtre `slice(i, i+3200)` est passée à 508
//  signes d'un rouge muet quand le code a grossi). Une clause de SANTÉ vérifie
//  d'abord que la fenêtre est bien le composant — sinon ce banc pourrait
//  rendre vert en lisant le vide.
// ------------------------------------------------------------
const QUELLE = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const ANFANG = QUELLE.indexOf("function MaFahrzeugPanel(");
const REST = ANFANG < 0 ? "" : QUELLE.slice(ANFANG + 24);
const ENDE = REST.search(/\r?\nfunction /);
const PANEL = ANFANG < 0 || ENDE < 0 ? "" : QUELLE.slice(ANFANG, ANFANG + 24 + ENDE);
// La BOÎTE elle-même : de son ouverture conditionnelle au sheet qui la suit.
const BOX_A = PANEL.indexOf("{anfrage&&<div className=\"modal-bg\"");
const BOX_B = PANEL.indexOf("{sheetFz&&<FahrzeugProtokollSheet");
const BOX = BOX_A < 0 || BOX_B < 0 || BOX_B < BOX_A ? "" : PANEL.slice(BOX_A, BOX_B);

// ------------------------------------------------------------
//  LES DEUX AUTRES ENDROITS OÙ CE PANNEAU NOMME UNE VOITURE — et le MODÈLE
//  qui dit quels champs existent. (Bloc ③, plus bas.)
//
//  La BOÎTE DE LA PANNE : de l'ouverture de `panneMelden` à la réponse qu'on
//  attend. Bornée par le LANGAGE du fichier, jamais par un nombre de signes.
const PANNE_A = PANEL.indexOf("const panneMelden=");
const PANNE_B = PANNE_A < 0 ? -1 : PANEL.indexOf("if(!a.ok)return;", PANNE_A);
const PANNE = PANNE_A < 0 || PANNE_B < 0 ? "" : PANEL.slice(PANNE_A, PANNE_B);
//  La CARTE de « MEIN FAHRZEUG » : le titre que l'homme lit AVANT de cliquer.
const KARTE_A = PANEL.indexOf("className=\"kf-item-t\"");
const KARTE_B = KARTE_A < 0 ? -1 : PANEL.indexOf("</b>", KARTE_A);
const KARTE = KARTE_A < 0 || KARTE_B < 0 ? "" : PANEL.slice(KARTE_A, KARTE_B);
//  LE MODÈLE DU VÉHICULE, LU DANS LA PORTE — pas recopié ici. `felder` est
//  l'objet que `speichern(fahrzeug)` écrit : il EST la liste des champs qu'une
//  voiture possède. Un banc qui recopierait cette liste à la main vieillirait
//  en silence ; celui-ci la relit à chaque passage.
//
//  LE FICHIER PORTE TROIS `const felder = {` — le véhicule (`speichern`),
//  l'Ereignis, et la ligne de coûts. On ne prend donc PAS « le premier » :
//  on vise la seule ligne qui normalise une plaque — `kennzeichen:
//  kennzeichenNorm(` est unique dans tout le fichier — puis on remonte à
//  l'ouverture de SON objet. La clause ⓪ redit la même chose par l'effet.
const PORTE = readFileSync(new URL("../repository.js", import.meta.url), "utf8");
const FELDER_ANKER = PORTE.indexOf("kennzeichen: kennzeichenNorm(");
const FELDER_A = FELDER_ANKER < 0 ? -1 : PORTE.lastIndexOf("const felder = {", FELDER_ANKER);
const FELDER_B = FELDER_A < 0 ? -1 : PORTE.indexOf("\n    };", FELDER_A);
const FELDER_SRC = FELDER_A < 0 || FELDER_B < 0 ? "" : PORTE.slice(FELDER_A, FELDER_B);
const MODELL_FELDER = new Set(
  [...FELDER_SRC.matchAll(/^ {6}([a-zA-Z][A-Za-z0-9]*)\s*:/gm)].map((m) => m[1]));
/** LE CODE SEUL, SANS LES COMMENTAIRES. Un commentaire qui NOMME le champ
 *  fautif (« cette ligne lisait `fz.modell` ») est une bonne explication et
 *  ne rend rien à l'écran : le compter comme un usage ferait rougir ce banc
 *  pour la prose qui le justifie. Aucun `//` ne vit dans une chaîne de cette
 *  fenêtre — la borne est vérifiée par la clause de santé ⓪ du bloc ③. */
const ohneKommentare = (s) => s.replace(/^[ \t]*\/\/.*$/gm, "");
/** Les champs du véhicule qu'une fenêtre de source nomme : `fz.x`, `meins.x`. */
const genannteFelder = (fenster, ...traeger) => {
  const code = ohneKommentare(fenster);
  const raus = new Set();
  for (const t of traeger)
    for (const m of code.matchAll(new RegExp(`\\b${t}\\.([a-zA-Z][A-Za-z0-9]*)`, "g")))
      raus.add(m[1]);
  return raus;
};

describe("K036 · ② l'écran — la boîte « Fahrzeug anfragen » porte enfin son select", () => {
  it("⓪ SANTÉ DE L'INSTRUMENT : la fenêtre lue EST le composant, et la boîte EST dedans", () => {
    expect(ANFANG, "MaFahrzeugPanel introuvable — la fenêtre serait vide").toBeGreaterThan(0);
    expect(ENDE, "la borne de fin (prochaine fonction de tête) est introuvable").toBeGreaterThan(0);
    expect(PANEL).toContain("MEIN FAHRZEUG");
    expect(PANEL).toContain("Fahrzeug anfragen");
    expect(PANEL.length, "une fenêtre qui déborderait sur tout le fichier ne prouverait rien")
      .toBeLessThan(20000);
    expect(BOX.length, "la boîte doit être un bloc réel, pas une chaîne vide").toBeGreaterThan(400);
  });

  it("① LE CŒUR DU ROUGE : un `<select>` de véhicules vit DANS la boîte", () => {
    // 08.10.2026 · Wortlaut 459 : le <select> natif est devenu la liste maison
    // <JosanWahl>, meme id, memes options ; l'une ou l'autre balise compte.
    expect(BOX, "c'est la cellule que le mesureur a lue vide deux fois").toMatch(/<(?:select|JosanWahl) id="ma-anfrage-fz"/);
    expect(BOX).toContain("id=\"ma-anfrage-fz\"");
    expect(BOX, "et il est nourri par le parc, pas par une liste écrite en dur")
      .toContain("(fp.fahrzeuge||[])");
    expect(BOX, "chaque voiture porte sa plaque").toContain("f.kennzeichen");
  });

  it("② le choix DESCEND jusqu'à la porte sous le nom `fahrzeugId` — sinon le select serait un décor", () => {
    expect(PANEL).toContain("fp.fahrzeugAnfrageStellen({maId:me?.id,maName:me?.name,grund:g,");
    expect(PANEL).toContain("fahrzeugId:anfrage.fahrzeugId||null");
    expect(BOX, "et le select écrit bien CE champ-là")
      .toContain("setAnfrage(a=>a&&{...a,fahrzeugId:e.target.value})");
  });

  it("③ le vide est le DÉFAUT et la PREMIÈRE option — on n'accroche personne à une voiture non nommée", () => {
    expect(PANEL, "l'état neuf de la boîte part sans véhicule")
      .toContain("setAnfrage({fahrzeugId:\"\",grund:\"\",busy:false})");
    expect(BOX).toContain("<option value=\"\">");
    expect(BOX.indexOf("<option value=\"\">"), "et elle vient AVANT les voitures")
      .toBeLessThan(BOX.indexOf(".map(f=><option"));
  });

  it("④ le motif reste obligatoire À L'ÉCRAN aussi — le bouton refuse de partir sans lui", () => {
    expect(BOX).toContain("Wofür brauchst du ein Fahrzeug? (Zeitraum, Baustelle, Grund — Pflicht)");
    expect(BOX).toContain("disabled={anfrage.busy||!anfrage.grund.trim()}");
    expect(PANEL, "et la fonction d'envoi ne part pas non plus sur un motif blanc")
      .toContain("if(!g)return;");
  });

  it("⑤ LA PREUVE PAR L'ABSENCE : la demande de véhicule ne passe PLUS par `frage()`", () => {
    // `frage()` ne sait pas porter de liste : tant que la demande passait par
    // elle, le select était structurellement impossible. Il n'en reste qu'UN
    // dans ce composant — celui de « Panne melden », qui n'a rien à choisir.
    const restants = PANEL.split("await frage({").length - 1;
    expect(restants, "un seul `frage()` doit subsister dans le panneau").toBe(1);
    expect(PANEL.slice(PANEL.indexOf("await frage({")), "et c'est celui de la panne")
      .toContain("Panne melden");
    expect(BOX, "la boîte de la demande, elle, n'en contient aucun").not.toContain("frage({");
  });

  it("⑥ la boîte ne se referme pas sous les doigts pendant l'envoi (S46 : pas de bouton mort non plus)", () => {
    expect(PANEL).toContain("const anfrageSchliessen=()=>setAnfrage(a=>(a&&a.busy?a:null));");
    expect(BOX, "le fond ne ferme qu'en passant par cette porte").toContain("&&anfrageSchliessen()");
    expect(BOX, "et l'envoi dit qu'il travaille").toContain("Wird gesendet");
  });
});

// ------------------------------------------------------------
//  ③ L'AUTRE BOÎTE DU MÊME PANNEAU — « Panne melden » — NOMME-T-ELLE LA
//     VOITURE ENTIÈRE ?
//
//  POURQUOI CE BLOC EXISTE, ET POURQUOI ICI. Le bloc ② ci-dessus compte les
//  `frage()` restants du panneau et se contente de vérifier que le dernier est
//  « celui de la panne ». Cette assertion-là passe à l'identique quel que soit
//  le champ sur lequel la boîte bâtit son titre — `name`, `modell`, ou
//  n'importe quel nom inventé. Elle a donc laissé vivre, sans un mot, un
//  défaut réel : la boîte lisait `fz.modell`, un champ qui n'existe NULLE PART
//  dans le modèle du véhicule. Le ternaire rendait toujours la chaîne vide,
//  EN SILENCE — la carte annonçait « 🚗 BE-FP1 A · BE-FP1 Prüfwagen » et la
//  boîte de la panne ne montrait que « BE-FP1 A ». C'est le garde-fou qui
//  cache le manque, et AUCUN banc du dépôt ne lisait cette expression :
//  `grep -rn 'fz\.modell|fz\.name|fz\.kennzeichen'` sur tous les `*.test.js`
//  et `*.test.jsx` ne rendait RIEN.
//
//  UN CORRECTIF SANS BANC QUI TOMBE N'EST PAS TENU. Ces trois mesures tombent
//  toutes les trois si l'expression repart sur un champ fantôme — c'est la
//  seule façon d'écrire ici qu'un banc vert prouve le fait.
//
//  ET ELLES NE RECOPIENT RIEN. Le SOLL n'est pas écrit dans ce fichier : il
//  est LU dans la porte (`felder`, l'objet que `fahrzeugAnlegen` écrit) et
//  sur la carte du panneau (le titre que l'homme lit avant de cliquer). Un
//  banc qui recopierait la liste des champs vieillirait en silence le jour où
//  le modèle bouge ; celui-ci suit le modèle.
// ------------------------------------------------------------
describe("K036 · ③ « Panne melden » — la boîte nomme la voiture que la carte annonce", () => {
  it("⓪ SANTÉ DE L'INSTRUMENT : les trois fenêtres sont réelles, et le modèle a bien été lu", () => {
    expect(PANNE_A, "`const panneMelden=` introuvable dans le panneau").toBeGreaterThan(-1);
    expect(PANNE_B, "la borne de fin (`if(!a.ok)return;`) est introuvable").toBeGreaterThan(-1);
    expect(PANNE, "la boîte de la panne DOIT être dans cette fenêtre").toContain("await frage({");
    expect(PANNE).toContain("Panne melden");
    expect(PANNE.length, "une fenêtre qui déborderait ne prouverait rien").toBeLessThan(3000);
    expect(KARTE, "la carte « MEIN FAHRZEUG » porte le pictogramme de la voiture").toContain("🚗");
    expect(FELDER_ANKER, "`kennzeichen: kennzeichenNorm(` introuvable dans fuhrpark/repository.js")
      .toBeGreaterThan(-1);
    expect(FELDER_A, "l'ouverture de l'objet `felder` du véhicule est introuvable").toBeGreaterThan(-1);
    expect(MODELL_FELDER.size, "le modèle du véhicule n'a pas été lu").toBeGreaterThan(5);
    // LA PREUVE QUE C'EST LE BON DES TROIS `felder` : celui de l'Ereignis
    // porte `fahrzeugId/typ/datum`, celui des coûts `art/bezeichnung` — seul
    // celui du véhicule porte ces deux-là, et il ne porte pas ceux-là.
    expect([...MODELL_FELDER], "et il porte bien les deux champs dont il est question ici")
      .toEqual(expect.arrayContaining(["kennzeichen", "name"]));
    expect([...MODELL_FELDER], "la fenêtre a glissé sur l'Ereignis ou sur la ligne de coûts")
      .not.toEqual(expect.arrayContaining(["datum"]));
    // La borne de `ohneKommentare` : aucun `//` ne vit dans une chaîne de ces
    // deux fenêtres, sinon le retrait des commentaires mangerait du code.
    for (const [nom, f] of [["PANNE", PANNE], ["KARTE", KARTE]])
      expect(ohneKommentare(f).replace(/\s+/g, " ").length,
        `${nom} : du code aurait été pris pour un commentaire`).toBeGreaterThan(40);
  });

  it("① LE DÉFAUT QUE LE BLOC ② NE VOYAIT PAS : la boîte ne nomme QUE des champs qui existent", () => {
    const genannt = genannteFelder(PANNE, "fz");
    expect(genannt.size, "la boîte doit bien nommer la voiture par au moins un champ")
      .toBeGreaterThan(0);
    for (const champ of genannt)
      expect(MODELL_FELDER, `« fz.${champ} » n'existe pas dans le modèle du véhicule `
        + `(fuhrpark/repository.js#felder : ${[...MODELL_FELDER].join(", ")}). Un champ absent rend `
        + "`undefined` : le ternaire qui le teste laisse une chaîne vide, sans un mot — "
        + "exactement ce que faisait `fz.modell`").toContain(champ);
  });

  it("② elle nomme la voiture EXACTEMENT comme la carte que l'homme vient de lire", () => {
    // La carte : `🚗 {meins.kennzeichen}{meins.name?` · ${meins.name}`:""}`.
    // La boîte doit dire la même voiture — sinon l'homme confirme une
    // réparation sur un objet qui n'a plus le nom qu'il avait sous les yeux.
    const surLaCarte = genannteFelder(KARTE, "meins");
    const dansLaBoite = genannteFelder(PANNE, "fz");
    expect([...dansLaBoite].sort(),
      `la carte nomme la voiture par { ${[...surLaCarte].sort().join(", ")} } et la boîte de la `
      + `panne par { ${[...dansLaBoite].sort().join(", ")} } : les deux écrans doivent nommer le `
      + "même objet de la même façon").toEqual([...surLaCarte].sort());
  });

  it("③ et elle les assemble comme la maison assemble un nom de voiture : `kennzeichen · name`", () => {
    // `fuhrpark/repository.js#meldeZuordnung` : `${fahrzeug.kennzeichen}${fahrzeug.name ? " · " +
    // fahrzeug.name : ""}`. Le point médian est du CODE, pas de la langue :
    // la recette d'écran (`be/fuhrpark-4.mjs`) coupe la carte dessus.
    expect(PORTE, "la façon dont la maison nomme une voiture a changé — ce banc doit la suivre")
      .toContain("${fahrzeug.kennzeichen}${fahrzeug.name ? \" · \" + fahrzeug.name : \"\"}");
    expect(ohneKommentare(PANNE).replace(/\s+/g, ""),
      "la boîte doit bâtir son titre sur la plaque PUIS le nom, séparés par le point médian")
      .toContain("`${fz.kennzeichen||\"\"}${fz.name?\"·\"+fz.name:\"\"}`");
  });
});
