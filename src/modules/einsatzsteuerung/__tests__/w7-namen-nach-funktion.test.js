// ============================================================
//  BANC W7 · LA CELLULE PROPOSE D'ABORD CEUX QUI TIENNENT LA FONCTION
//  — mais n'en retire AUCUN (Wortlaut 372, Wortlaut 259)
//
//  LE WORTLAUT, mot pour mot. Clause 372 : « les nom des mitarbeiter qui sont
//  proposer doivent etre ceux qui match avec la fonction voulu..par exemple
//  dans la planification ». Clause 259 (30.09.2026), à la question « … les
//  autres visibles mais marqués ? » : « oui mais les noms ne sont pas encore
//  classé..il va falloir une liste de tout les mitarbeiter classée avec leur
//  fonction..c est pas encore le cas ».
//
//  LES DEUX PHRASES ENSEMBLE DONNENT UNE SEULE RÈGLE, et ce banc mesure
//  exactement cette règle : les qualifiés D'ABORD, les autres MARQUÉS,
//  jamais retirés. C'est la seconde phrase qui l'exige — tant que la maison
//  n'a pas fini de classer, un filtre qui RETIRE viderait la cellule de tous
//  ceux dont on ne sait encore rien, et l'Einsatzleitung ne pourrait plus
//  planifier du tout.
//
//  CE QUE CE BANC NE PEUT PAS MESURER. La liste ouverte de `NamensWahl`
//  n'existe qu'après la mesure du rectangle du champ, et ce dépôt n'a ni
//  jsdom ni testing-library : le rendu statique ne la montre pas. La
//  conduite est donc mesurée là où elle vit — dans `wahlSchritt`, pur — et
//  la FORME de la marque dans la feuille (banc w7-funktionsliste-schirm ⑨).
//  Ce que ni l'un ni l'autre ne dit — la marque vue à l'écran — reste
//  « nicht gemessen » jusqu'à la recette au navigateur (F7).
//
//  Fixtures inventées, aucune donnée personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  fuerFunktionMarkieren, namenEintraege, namenVorschlaege, namenAufloesen,
} from "../namen.js";
import { WAHL_LEER, sichtbareVorschlaege, wahlSchritt } from "../namenKern.js";
import { funktionenTeilen } from "../../../lib/funktionen.js";

// ------------------------------------------------------------
//  LE MONDE. Il est bâti pour que le RANG et la QUALIFICATION se
//  CONTREDISENT : « Almar Bruno » répond mieux au texte « alma » (préfixe)
//  que « Nord Alma » (début de second mot) — et c'est pourtant « Nord
//  Alma » qui tient la fonction. Sans cette contradiction, le banc ne
//  dirait pas laquelle des deux règles passe devant.
// ------------------------------------------------------------
const SD = {
  mitarbeiter: [
    { id: "MA-1", name: "Nord Alma", funktionen: ["300 SAS"] },
    { id: "MA-2", name: "Almar Bruno", funktionen: ["150 SA"] },
    { id: "MA-3", name: "Alman Carla" },
    // La PAIRE écrite dans une seule case, sous ses deux formes : le code de
    // combinaison de la maison, et la barre oblique de la Dispo.
    { id: "MA-4", name: "Almo Dorin", funktionen: ["302 SAS/BAE"] },
    { id: "MA-5", name: "Almut Edda", funktionen: ["300 SAS / 250 BAE"] },
  ],
};

const noms = (liste) => liste.map((e) => e.name);
const par = (liste, name) => liste.find((e) => e.name === name);

// ============================================================
describe("① la marque, et ses deux silences (Wortlaut 259)", () => {
  const marque = fuerFunktionMarkieren(namenEintraege(SD), SD, "300 SAS");

  it("celui qui tient la fonction est marqué « passt », sans phrase inutile", () => {
    const e = par(marque, "Nord Alma");
    expect(e.passt).toBe(true);
    expect(e.hinweis).toBe("");
    expect(e.hinweisGrund).toBe("");
  });

  it("celui qui tient d'AUTRES fonctions et celui que PERSONNE n'a classé ne disent pas la même chose", () => {
    // Deux gestes différents : le premier va à la planification, le second à
    // la FunktionsListe. Une phrase unique les enverrait au même endroit.
    expect(par(marque, "Almar Bruno").hinweisGrund).toBe("andere_funktion");
    expect(par(marque, "Almar Bruno").hinweis).toBe("nicht für diese Funktion eingetragen");
    expect(par(marque, "Alman Carla").hinweisGrund).toBe("nicht_eingeordnet");
    expect(par(marque, "Alman Carla").hinweis).toBe("noch nicht eingeordnet");
  });

  it("la fonction demandée VOYAGE avec la marque — elle n'est pas collée dans la phrase", () => {
    // Une phrase qui porte un code ne peut pas être une clé de traduction :
    // le code voyage à côté (K-1676).
    expect(par(marque, "Almar Bruno").hinweisFunktion).toBe("300 SAS");
    expect(par(marque, "Almar Bruno").hinweis).not.toContain("300");
  });

  it("PERSONNE n'est retiré : la liste marquée a exactement autant d'entrées", () => {
    expect(marque.length).toBe(namenEintraege(SD).length);
    expect(noms(marque).sort()).toEqual(noms(namenEintraege(SD)).sort());
  });

  it("sans fonction demandée, la liste est rendue INTACTE — `passt` reste `undefined`", () => {
    // `undefined` = personne n'a posé la question. Le confondre avec `false`
    // ferait descendre TOUTE la maison au bas de la liste le jour où un
    // appelant oublie de marquer.
    const nu = namenEintraege(SD);
    expect(nu.every((e) => e.passt === undefined)).toBe(true);
    expect(fuerFunktionMarkieren(nu, SD, "")).toBe(nu);
    expect(fuerFunktionMarkieren(nu, SD, null)).toBe(nu);
    // une fonction sans code n'est pas une question posée non plus
    expect(fuerFunktionMarkieren(nu, SD, "Kaffeekochen")).toBe(nu);
  });
});

// ============================================================
describe("② la fonction COMBINÉE compte pour ses deux moitiés", () => {
  it("« 302 SAS/BAE » est bien la paire que la maison écrit", () => {
    expect(funktionenTeilen("302 SAS/BAE")).toEqual({ funktion: "300 SAS", zweitfunktion: "250 BAE" });
  });

  it("l'homme enregistré par sa paire est qualifié pour CHACUNE de ses deux fonctions", () => {
    for (const funktion of ["300 SAS", "250 BAE"]) {
      const m = fuerFunktionMarkieren(namenEintraege(SD), SD, funktion);
      expect(par(m, "Almo Dorin").passt, `code de combinaison, ${funktion}`).toBe(true);
      expect(par(m, "Almut Edda").passt, `barre oblique de la Dispo, ${funktion}`).toBe(true);
    }
  });

  it("sans ce dépliage, un homme enregistré par sa paire passerait pour non qualifié DEUX fois", () => {
    // La démonstration à l'envers : la comparaison naïve (code brut) échoue
    // sur les deux moitiés, et c'est le défaut que ② referme.
    expect(["302 SAS/BAE"].includes("300 SAS")).toBe(false);
    expect(["302 SAS/BAE"].includes("250 BAE")).toBe(false);
  });
});

// ============================================================
describe("③ la Zuordnung de la Verwaltung est lue AUSSI (une seule autorité)", () => {
  it("un homme classé par la Verwaltung est qualifié, même si sa fiche est muette", () => {
    const m = fuerFunktionMarkieren(namenEintraege(SD, { maFunktionen: { "MA-3": ["300 SAS"] } }),
      SD, "300 SAS", { "MA-3": ["300 SAS"] });
    expect(par(m, "Alman Carla").passt).toBe(true);
  });

  it("la Zuordnung COUVRE la fiche : celui qu'elle déclasse n'est plus qualifié", () => {
    const zu = { "MA-1": ["150 SA"] };
    const m = fuerFunktionMarkieren(namenEintraege(SD, { maFunktionen: zu }), SD, "300 SAS", zu);
    expect(par(m, "Nord Alma").passt).toBe(false);
    expect(par(m, "Nord Alma").hinweisGrund).toBe("andere_funktion");
  });

  it("sans elle, seule la fiche parle — c'est MOINS, jamais faux", () => {
    const m = fuerFunktionMarkieren(namenEintraege(SD), SD, "300 SAS");
    expect(par(m, "Alman Carla").passt).toBe(false);
    expect(par(m, "Nord Alma").passt).toBe(true);
  });
});

// ============================================================
describe("④ l'ordre — les qualifiés d'abord, même quand le texte dit l'inverse (Wortlaut 372)", () => {
  it("sans fonction demandée, c'est le RANG du texte qui classe", () => {
    // « Almar Bruno » et « Alman Carla » commencent par « alma » ; « Nord
    // Alma » ne l'a qu'en second mot. Les deux préfixes passent donc devant,
    // départagés entre eux par le nom plié (« alman » avant « almar »).
    expect(noms(namenVorschlaege(SD, "alma"))).toEqual(
      ["Alman Carla", "Almar Bruno", "Nord Alma"]);
  });

  it("avec la fonction, le QUALIFIÉ passe devant — le rang ne départage plus qu'entre égaux", () => {
    const r = namenVorschlaege(SD, "alma", { funktion: "300 SAS" });
    expect(r[0].name, "le mieux classé par le texte est passé devant le qualifié").toBe("Nord Alma");
    expect(r[0].passt).toBe(true);
    // et derrière lui, les non qualifiés gardent leur propre ordre de rang
    const dahinter = r.filter((e) => e.passt === false);
    expect(noms(dahinter)).toEqual(["Alman Carla", "Almar Bruno"]);
  });

  it("AUCUN nom n'est retiré : les non qualifiés sont tous encore là, et cliquables", () => {
    const ohne = namenVorschlaege(SD, "alm");
    const mit = namenVorschlaege(SD, "alm", { funktion: "300 SAS", max: 99 });
    expect(mit.length).toBe(namenVorschlaege(SD, "alm", { max: 99 }).length);
    expect(noms(mit).sort()).toEqual(noms(ohne.length >= 5 ? ohne : namenVorschlaege(SD, "alm", { max: 99 })).sort());
    expect(mit.every((e) => e.wert && e.maId)).toBe(true);
  });

  it("une fonction que PERSONNE ne tient ne vide pas la cellule — elle marque tout le monde", () => {
    const r = namenVorschlaege(SD, "alm", { funktion: "425 HFE", max: 99 });
    expect(r.length).toBe(namenVorschlaege(SD, "alm", { max: 99 }).length);
    expect(r.every((e) => e.passt === false)).toBe(true);
    expect(r.every((e) => e.hinweis)).toBe(true);
  });

  it("`max` coupe la liste APRÈS le classement : un qualifié n'est jamais coupé par un autre", () => {
    const r = namenVorschlaege(SD, "alm", { funktion: "300 SAS", max: 2 });
    expect(r.length).toBe(2);
    expect(r.every((e) => e.passt === true)).toBe(true);
  });

  it("le texte vide ne propose toujours rien : marquer n'ouvre pas la liste", () => {
    expect(namenVorschlaege(SD, "", { funktion: "300 SAS" })).toEqual([]);
    expect(namenVorschlaege(SD, "   ", { funktion: "300 SAS" })).toEqual([]);
  });
});

// ============================================================
describe("⑤ marquer n'est pas refuser — la résolution ne change pas d'un iota", () => {
  it("un nom NON qualifié se résout exactement comme avant", () => {
    expect(namenAufloesen(SD, "Alman Carla")).toEqual({
      eindeutig: { wert: "Alman Carla", name: "Alman Carla", maId: "MA-3" } });
  });

  it("la porte du plan garde son mot : ce fichier ne juge AUCUN droit", async () => {
    // `darfEingeplantWerden` et le verrou du mois restent où ils sont,
    // appelés au moment de la POSE. Le banc le mesure sur la source plutôt
    // que de le supposer : aucune de ces deux autorités n'entre ici.
    const fs = await import("node:fs");
    const src = fs.readFileSync(new URL("../namen.js", import.meta.url), "utf8");
    // Les IMPORTS, et non la prose : le fichier NOMME ces deux autorités
    // dans son commentaire pour dire où elles restent. Compter le mot
    // compterait le commentaire qui énonce la règle.
    const imports = src.split("\n").filter((l) => /^\s*import\b/.test(l)).join("\n");
    for (const autorite of ["darfEingeplantWerden", "monatsTor", "darfSchreiben", "torWache"]) {
      expect(imports, `${autorite} ne doit pas entrer dans namen.js`).not.toContain(autorite);
    }
    // et rien n'APPELLE ces autorités non plus (au-delà de les nommer)
    expect(src).not.toMatch(/darfEingeplantWerden\s*\(/);
    expect(src).not.toMatch(/darfSchreiben\s*\(/);
  });
});

// ============================================================
describe("⑥ la conduite du champ : la liste s'ouvre avec les marques, dans l'ordre", () => {
  const ctx = (funktion) => ({
    eintraege: namenEintraege(SD, { funktion }), max: 8, allesZeigen: false,
  });

  it("la frappe ouvre la liste, et ce qu'elle montre est déjà classé et marqué", () => {
    const c = ctx("300 SAS");
    const { zustand } = wahlSchritt(WAHL_LEER, { art: "tippen", text: "alma" }, c);
    expect(zustand.offen).toBe(true);
    const sichtbar = sichtbareVorschlaege(zustand, c);
    expect(sichtbar[0].name).toBe("Nord Alma");
    expect(sichtbar[0].passt).toBe(true);
    expect(sichtbar.some((e) => e.passt === false && e.hinweis)).toBe(true);
  });

  it("la flèche atteint AUSSI les marqués : ils restent au clavier, pas seulement à l'œil", () => {
    const c = ctx("300 SAS");
    let z = wahlSchritt(WAHL_LEER, { art: "tippen", text: "alma" }, c).zustand;
    const n = sichtbareVorschlaege(z, c).length;
    expect(n).toBeGreaterThan(1);
    for (let i = 0; i < n - 1; i++) z = wahlSchritt(z, { art: "taste", taste: "ArrowDown" }, c).zustand;
    const dernier = sichtbareVorschlaege(z, c)[z.markiert];
    expect(dernier.passt).toBe(false);
    // et le choisir POSE bien ce nom-là : marquer n'a rien désarmé
    const { wirkung } = wahlSchritt(z, { art: "waehlen", index: z.markiert }, c);
    expect(wirkung.art).toBeTruthy();
  });

  it("le composant rend la marque, son motif et sa RAISON — ancre et attribut de raison", async () => {
    // La liste ouverte n'existe qu'après la mesure du rectangle : le rendu
    // statique ne la montre pas (« un banc n'est pas un navigateur »). Ce qui
    // se mesure ici, c'est que le composant ÉCRIT bien la marque, avec sa
    // raison lisible par la recette.
    const fs = await import("node:fs");
    const src = fs.readFileSync(new URL("../components/NamensWahl.jsx", import.meta.url), "utf8");
    expect(src).toContain("nwahl-marke");
    expect(src).toContain("${anker}-marke");
    expect(src).toContain('data-grund={e.hinweisGrund');
    expect(src, "la marque doit passer par tt()").toContain("tt(e.hinweis");
    expect(src, "un marqué ne doit jamais être rendu inerte")
      .not.toMatch(/passt === false[^\n]*disabled/);
  });
});
