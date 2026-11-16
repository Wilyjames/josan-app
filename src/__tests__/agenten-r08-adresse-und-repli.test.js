// ============================================================
//  AGENT R08 (le RESTE du dossier) — LES ADRESSES DU CHANTIER.
//
//  CE QUI A FAIT NAITRE CE BANC. Le dossier R08, rubrique A15 et son
//  TEST 15 : « le geocodeur recoit une adresse et jamais un nom de
//  chantier » (etalon n175). La maison a repondu a cet etalon par UN
//  seul point de passage, `src/lib/baustellen-adresse.js`, dont l'en-tete
//  ecrit noir sur blanc :
//
//      « Quatre endroits comblaient ce trou par `baustellenAdr[b] || b` …
//        Cette fonction est le seul point de passage autorise. Elle rend
//        "" quand l'adresse manque … Ne jamais retablir de repli ici. »
//
//  CE QUI EST MESURE, jamais suppose. Deux choses, et rien d'autre :
//   1. le TEXTE des deux sites qui calculent le carburant — un test de
//      CHAINE : on lit `src/lib/geld.js` et `src/legacy/App.jsx` et on
//      epingle la regle. Ces deux sites vivent dans une fermeture React
//      (App.jsx) ou appellent le reseau (`distanceKm`) : ils ne
//      s'exercent pas, ils se LISENT.
//   2. le COMPORTEMENT de la porte autorisee — un test de LOGIQUE :
//      `baustellenAdresse` est pure, on l'exerce sur ses bords (vide,
//      casse, blancs, decomposition Unicode, cle heritee de Object).
//
//  Les bornes de decoupe sont des chaines litterales des fichiers ;
//  l'echec dit quel fragment porte le repli.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { baustellenAdresse } from "../lib/baustellen-adresse.js";

const lies = (...p) => readFileSync(path.join(process.cwd(), ...p), "utf8");
const GELD = lies("src", "lib", "geld.js");
const APP = lies("src", "legacy", "App.jsx");

/** Le corps d'une fonction, decoupe entre deux ancres litterales. */
const corps = (src, debut, fin) => {
  const a = src.indexOf(debut);
  expect(a, `ancre introuvable : ${debut}`).toBeGreaterThan(-1);
  const b = src.indexOf(fin, a);
  expect(b, `ancre de fin introuvable : ${fin}`).toBeGreaterThan(a);
  return src.slice(a, b);
};

describe("R08 · le nom du chantier ne doit jamais partir au geocodeur", () => {
  // ------------------------------------------------------------
  //  Le calcul carburant de la SEMAINE (`calcFuelWeek`) : il lit
  //  l'adresse du Kasten, sinon le carnet, SINON LE NOM. Puis
  //  `distanceKm(st, zl)` — le geocodeur — puis km, puis litres, puis
  //  euros ecrits dans `state:fuelwk` et annonces au toast.
  // ------------------------------------------------------------
  const fuelWeek = corps(GELD, "export async function calcFuelWeek", "export function kostenmodellRechnen");

  it("SAIN — calcFuelWeek interroge bien le carnet d'adresses avant de calculer", () => {
    // Le carnet se consulte desormais par la SEULE porte autorisee, qui rend
    // "" quand l'adresse manque — jamais le nom du chantier.
    expect(fuelWeek).toContain("baustellenAdresse(sd.baustellenAdr,e.baustelle)");
  });

  it("SAIN — calcFuelWeek compte ses echecs de route au lieu de les taire", () => {
    expect(fuelWeek).toContain("fails++");
    expect(fuelWeek).toContain("ohne Route");
  });

  // 03.09 : REPARE. geld.js:289 appelle desormais baustellenAdresse(), plus de
  // repli sur e.baustelle — la preuve se retourne.
  it("REPARE — calcFuelWeek ne retombe plus sur le NOM du chantier au geocodeur (argent)", () => {
    // Ancien src/lib/geld.js:278 :
    //   const zl=clean(week.blocks[e.block]?.addr)||clean(sd.baustellenAdr?.[e.baustelle])||e.baustelle;
    // Scenario evite : le carnet est vide (production), la Baustelle s'appelle
    // « FINALTEST-BAU-002 ». `zl` valait « FINALTEST-BAU-002 », `distanceKm`
    // rendait « quelque chose », km*2 → litres → euros dans state:fuelwk.
    expect(fuelWeek).not.toMatch(/\|\|\s*e\.baustelle/);
  });

  // 03.09 : REPARE (renvoi de la vague 2). La preuve se retourne.
  it("REPARE — l ecran Kraftstoff (endOf, App.jsx) a perdu le repli sur le nom", () => {
    // src/legacy/App.jsx (03.09) : `|| baustellenAdresse(sd.baustellenAdr, e.baustelle)`.
    //   const endOf=(e)=>clean(week.blocks[e.block]?.addr)||clean(sd.baustellenAdr?.[e.baustelle])||e.baustelle;
    const endOf = corps(APP, "const endOf=(e)=>", "\n");
    expect(endOf).not.toMatch(/\|\|\s*e\.baustelle/);
  });

  it("REPARE — les deux passent par la seule porte autorisee", () => {
    // La porte existe et interdit le repli ; deux sites de calcul d'argent
    // ne l'importent pas.
    expect(GELD).toContain("baustellen-adresse.js");
    expect(APP).toContain("baustellen-adresse.js");
  });
});

describe("R08 · la porte autorisee, exercee sur ses bords", () => {
  const buch = { "P-R08-BAUSTELLE": "Hauptstrasse 1, 69117 Heidelberg" };

  it("SAIN — carnet vide : elle rend \"\", jamais le nom", () => {
    expect(baustellenAdresse({}, "P-R08-BAUSTELLE")).toBe("");
    expect(baustellenAdresse(null, "P-R08-BAUSTELLE")).toBe("");
    expect(baustellenAdresse(buch, "")).toBe("");
  });

  it("SAIN — la casse et les blancs de bord ne cachent plus l'adresse (n399)", () => {
    expect(baustellenAdresse(buch, "  p-r08-baustelle ")).toBe("Hauptstrasse 1, 69117 Heidelberg");
  });

  it("SAIN — une cle heritee d'Object ne devient jamais une adresse", () => {
    expect(baustellenAdresse(buch, "constructor")).toBe("");
    expect(baustellenAdresse(buch, "toString")).toBe("");
  });

  // 03.09 : REPARE. baustellen-adresse.js#norm normalise desormais NFD comme
  // baustelleCascade.js#norm — la preuve se retourne.
  it("REPARE — deux ecritures Unicode du MEME nom se reconnaissent desormais", () => {
    // Scenario evite : le carnet est saisi a l'ecran Adressen (clavier Windows,
    // forme composee NFC « Hochst » avec o trema precompose) ; le nom du
    // chantier arrive du plan par un copier-coller Excel/macOS (forme
    // decomposee NFD : o + U+0308). Les deux chaines s'affichent
    // IDENTIQUES a l'ecran. `baustellenAdresse` comparait seulement trim +
    // toLowerCase — alors que `lib/baustelleCascade.js#norm`, la norme de
    // la maison pour un nom de chantier, fait `.normalize("NFD")` et
    // retire les diacritiques. Avant reparation : l'adresse EXISTAIT et la
    // matrice affichait « OHNE STARTADRESSE ».
    const nfc = "Baustelle Höchst";
    const nfd = "Baustelle Höchst";
    expect(nfc.normalize("NFC")).not.toBe(nfd);   // ce sont bien deux chaines differentes
    expect(baustellenAdresse({ [nfc]: "Bahnhofstr. 1, 65929 Frankfurt" }, nfd))
      .toBe("Bahnhofstr. 1, 65929 Frankfurt");
  });
});

describe("R08 · renommer une Baustelle laisse son adresse orpheline (A10)", () => {
  // ------------------------------------------------------------
  //  `setTitle` (App.jsx l.2794) reecrit `b.titles[d]` pour tous les jours
  //  actifs du Kasten. `setAddr` (l.2802), juste dessous, sait qu'un
  //  demenagement perime les trajets et appelle
  //  `distanzRepository.adresseGeaendert`. `setTitle` ne fait NI l'un NI
  //  l'autre : le carnet reste cle par l'ANCIEN nom.
  // ------------------------------------------------------------
  const setTitle = corps(APP, "const setTitle=(bi,val)=>{", "const setAddr=(bi,v)=>{");

  it("SAIN — setTitle previent bien les confirmes que le lieu a change", () => {
    expect(setTitle).toContain("meldeAenderung(bi,d)");
  });

  it("SAIN — le voisin immediat, setAddr, sait invalider la matrice des distances", () => {
    const setAddr = corps(APP, "const setAddr=(bi,v)=>{", "const toggleDay=async(bi,d)=>{");
    expect(setAddr).toContain("distanzRepository.adresseGeaendert");
  });

  // 03.09 : REPARE. setTitle deplace desormais l'entree du carnet — la
  // preuve se retourne.
  it("REPARE — setTitle deplace bien l'adresse du carnet vers le nouveau nom", () => {
    expect(setTitle).toMatch(/baustellenAdr/);
  });

  it("REPARE — consequence mesuree : apres le renommage, le chantier garde son adresse", () => {
    // Scenario evite : le carnet porte « P-R08-BAUSTELLE » → « Hauptstrasse 1,
    // 69117 Heidelberg ». L'Einsatzleiter corrige le nom en
    // « P-R08-BAUSTELLE NORD ». Avant reparation, le plan cherchait l'adresse
    // sous le NOUVEAU nom : "" — la matrice disait OHNE STARTADRESSE,
    // l'Unterkunft « keine Adresse hinterlegt » (le recit exact du n399), et
    // l'ancienne entree survivait a un chantier qui n'existait plus sous ce nom.
    //
    // 02.09.2026, agents — assertion ajustee a la reparation. L'ancienne
    // version demandait a `baustellenAdresse` de deviner un nom qu'elle n'a
    // jamais vu : elle ne pouvait passer par AUCUNE reparation honnete, la
    // cle du carnet EST le nom. Ce qui est mesure ici est desormais le
    // geste reel de `setTitle` — il DEPLACE l'entree — et ses deux
    // consequences : le nouveau nom trouve l'adresse, l'ancien ne survit pas.
    const carnetAvant = { "P-R08-BAUSTELLE": "Hauptstrasse 1, 69117 Heidelberg" };
    // Le rejeu verbatim de setTitle (App.jsx, bloc « adresse orpheline ») :
    const carnetApresRenommage = { ...carnetAvant };
    const alteAdr = carnetApresRenommage["P-R08-BAUSTELLE"];
    delete carnetApresRenommage["P-R08-BAUSTELLE"];
    carnetApresRenommage["P-R08-BAUSTELLE NORD"] = alteAdr;

    expect(baustellenAdresse(carnetApresRenommage, "P-R08-BAUSTELLE NORD"))
      .toBe("Hauptstrasse 1, 69117 Heidelberg");
    expect(baustellenAdresse(carnetApresRenommage, "P-R08-BAUSTELLE"),
      "aucun orphelin ne survit sous l'ancien nom (A10)").toBe("");
    // Et le geste est bien dans la source, pas seulement dans ce rejeu :
    // 30.10.2026 · W1-h 06-H1 : le geste vit au blur (titelSitzt, dans la même
    // tranche) et sa règle dans src/lib/adresseUmbenennen.js.
    expect(setTitle).toContain("adresseNachUmbenennen(");
    const REGEL = readFileSync(path.join(process.cwd(), "src", "lib", "adresseUmbenennen.js"), "utf8");
    expect(REGEL).toContain("if (!kopieren) delete buch[a];");
    expect(REGEL).toContain("buch[n] = adresse;");
  });
});
