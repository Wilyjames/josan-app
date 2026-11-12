// ============================================================
//  W5 · LA CELLULE DU PLAN PROPOSE D'ABORD CEUX QUI TIENNENT LA FONCTION
//  DE SA LIGNE — Wortlaut 372 et 259, câblés dans App.jsx
//
//  LE WORTLAUT, mot pour mot. Clause 372 : « les nom des mitarbeiter qui sont
//  proposer doivent etre ceux qui match avec la fonction voulu..par exemple
//  dans la planification ». Clause 259 (30.09.2026) : « oui mais les noms ne
//  sont pas encore classé..il va falloir une liste de tout les mitarbeiter
//  classée avec leur fonction..c est pas encore le cas ».
//
//  CE QUE W7 AVAIT DÉJÀ FAIT, et que ce banc ne refait pas : le noyau
//  (`fuerFunktionMarkieren`, `namenEintraege`, `namenVorschlaege`) et sa
//  conduite, mesurés par w7-namen-nach-funktion.test.js. CE QUI MANQUAIT :
//  personne ne l'appelait depuis la planification. App.jsx bâtissait UNE
//  liste pour tout le Kasten, sans fonction — les deux cellules de noms
//  proposaient donc les trois cents noms de la maison dans le même ordre,
//  quelle que soit la ligne.
//
//  CE BANC MESURE DONC LE FIL, pas la règle : que les deux cellules du
//  Wochenplan demandent la liste DE LA FONCTION DE LEUR LIGNE, et que la
//  liste ainsi demandée se conduise comme la clause l'exige — qualifiés en
//  tête, autres marqués, AUCUN retiré.
//
//  CE QU'IL NE PEUT PAS MESURER. La liste ouverte de `NamensWahl` n'existe
//  qu'après la mesure du rectangle du champ, et ce dépôt n'a pas de
//  navigateur : la marque VUE à l'écran reste « nicht gemessen » jusqu'à la
//  recette (F7). Un banc n'est pas un navigateur.
//
//  Fixtures inventées (« … Muster »), aucune donnée personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { namenEintraege, namenVorschlaege } from "../namen.js";

// La racine se déduit de CE fichier, pas du dossier d'où on lance le banc :
// `process.cwd()` n'existe pas pour le lint du navigateur, et il ment dès
// qu'on joue le banc depuis un sous-dossier.
const HIER = path.dirname(fileURLToPath(import.meta.url));
const APP = fs.readFileSync(path.resolve(HIER, "..", "..", "..", "legacy", "App.jsx"), "utf8");

// ------------------------------------------------------------
//  LE MONDE. Deux hommes portent la fonction de la ligne, deux ne la
//  portent pas — et l'un des deux n'est classé NULLE PART : c'est celui-là
//  que la clause 259 interdit de retirer. Le cinquième est classé par la
//  Verwaltung seulement, jamais par sa fiche : sans la Zuordnung il
//  passerait pour « noch nicht eingeordnet ».
// ------------------------------------------------------------
const SD = {
  mitarbeiter: [
    { id: "MA-1", name: "Alma Muster", funktionen: ["300 SAS"] },
    { id: "MA-2", name: "Almar Muster", funktionen: ["150 SA"] },
    { id: "MA-3", name: "Alman Muster" },
    { id: "MA-4", name: "Almo Muster", funktionen: ["302 SAS/BE"] },
    { id: "MA-5", name: "Almut Muster" },
  ],
};
// La Zuordnung de la Verwaltung (`state:verwaltung.maFunktionen`) : le
// magasin que les Stammdaten ne portent pas.
const MA_FUNKTIONEN = { "MA-5": ["300 SAS"] };

const noms = (liste) => liste.map((e) => e.name);
const par = (liste, name) => liste.find((e) => e.name === name);

// ============================================================
describe("① le fil : les deux cellules de noms demandent la liste DE LEUR FONCTION", () => {
  it("la mémo par fonction existe, et elle est bâtie sur `namenEintraege`", () => {
    expect(APP, "App.jsx n'a plus de porte `maEintraegeFuer`").toMatch(/const\s+maEintraegeFuer\s*=\s*useMemo\(/);
    expect(APP).toMatch(/namenEintraege\(data\.stammdaten,\s*\{\s*funktion:\s*f\s*,\s*maFunktionen:\s*vw\.maFunktionen\s*\}\)/);
  });

  it("« gemeldet als » et « abgerechnet als » passent la fonction de LA LIGNE", () => {
    // `pd` est la cellule du jour de la ligne : `pd.funktion` est la fonction
    // que cette ligne demande. Deux cellules, deux appels, la même fonction.
    const appels = APP.match(/eintraege=\{maEintraegeFuer\(pd\.funktion\)\}/g) || [];
    expect(appels.length, "les deux cellules de noms du Wochenplan").toBe(2);
    // 13.10.2026 · K16 : la DISTANCE entre l'ancre et le prop ne prouve rien.
    //  Ces deux lignes exigeaient `maEintraegeFuer(pd.funktion)` à moins de 120
    //  caractères de l'ancre. Le jour où ces deux cellules ont reçu l'identité
    //  qui dit QUELLE cellule elles sont (`kennung`, posée pour les gestes du
    //  Drehbuch qui ne pouvaient en désigner aucune), la fenêtre a été dépassée
    //  et le banc a rougi pour une distance, pas pour son sujet. Il lit donc la
    //  BALISE du composant, d'un `<NamensWahl` à son `/>`, et y cherche le prop.
    for (const col of ["k2-gemeldet", "k2-abgerechnet"]) {
      const i = APP.indexOf(`anker="${col}"`);
      expect(i, `la colonne ${col} a disparu`).toBeGreaterThan(0);
      const debut = APP.lastIndexOf("<NamensWahl", i);
      const balise = APP.slice(debut, APP.indexOf("/>", i) + 2);
      expect(balise, `${col} ne reçoit plus la fonction de SA ligne`)
        .toContain("eintraege={maEintraegeFuer(pd.funktion)}");
    }
  });

  it("AUCUNE cellule ne reçoit plus la liste aveugle d'avant", () => {
    // `maEintraege` (sans fonction) était la liste unique du Kasten. Si elle
    // revient sur une cellule, la clause 372 est défaite en silence.
    expect(APP).not.toMatch(/eintraege=\{maEintraege\}/);
  });

  it("la mémo se refait quand la Zuordnung de la Verwaltung change", () => {
    // Un homme classé par la Verwaltung après coup doit remonter en tête
    // sans recharger l'app : si `vw.maFunktionen` n'est pas dans les
    // dépendances, la marque reste celle d'avant.
    const bloc = APP.slice(APP.indexOf("const maEintraegeFuer"), APP.indexOf("const kundenEintraege"));
    expect(bloc).toMatch(/\},\s*\[data\.stammdaten,\s*vw\.maFunktionen\]\)/);
  });
});

// ============================================================
describe("② la conduite de la liste ainsi demandée (Wortlaut 372 + 259)", () => {
  const liste = namenEintraege(SD, { funktion: "300 SAS", maFunktionen: MA_FUNKTIONEN });

  it("personne n'est retiré — les cinq sont là", () => {
    // C'est la seconde phrase de le propriétaire qui l'exige : tant que la maison
    // n'a pas fini de classer, un filtre qui RETIRE viderait la cellule.
    expect(noms(liste).sort()).toEqual(
      ["Alma Muster", "Alman Muster", "Almar Muster", "Almo Muster", "Almut Muster"]);
  });

  it("qui tient la fonction passe devant, les autres suivent MARQUÉS", () => {
    const v = namenVorschlaege(SD, "alm", { funktion: "300 SAS", maFunktionen: MA_FUNKTIONEN, max: 99 });
    expect(v.length, "aucune proposition perdue").toBe(5);
    const tete = v.slice(0, 3).map((e) => e.name).sort();
    expect(tete).toEqual(["Alma Muster", "Almo Muster", "Almut Muster"]);
    for (const e of v.slice(3)) expect(e.passt, e.name).toBe(false);
  });

  it("la paire écrite dans une seule case compte pour ses DEUX moitiés", () => {
    // « 302 SAS/BE » : sans le dépliage, Almo passerait pour non qualifié
    // dans chacune de ses deux fonctions.
    expect(par(liste, "Almo Muster").passt).toBe(true);
    const be = namenEintraege(SD, { funktion: "250 BE", maFunktionen: MA_FUNKTIONEN });
    expect(par(be, "Almo Muster").passt).toBe(true);
  });

  it("la Zuordnung de la Verwaltung compte autant que la fiche", () => {
    expect(par(liste, "Almut Muster").passt).toBe(true);
    // Sans elle : MOINS, jamais faux — mais le silence se dit, il ne se
    // montre pas comme un fait.
    const ohne = namenEintraege(SD, { funktion: "300 SAS" });
    expect(par(ohne, "Almut Muster").passt).toBe(false);
    expect(par(ohne, "Almut Muster").hinweisGrund).toBe("nicht_eingeordnet");
  });

  it("une ligne SANS fonction ne marque personne — on ne répond pas à une question non posée", () => {
    const nue = namenEintraege(SD, { funktion: "", maFunktionen: MA_FUNKTIONEN });
    for (const e of nue) expect(e.passt, e.name).toBeUndefined();
  });
});
