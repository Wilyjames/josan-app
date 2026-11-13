// ============================================================
//  LAUF 4 · K16 · L'ANCRE DU STATUT DE TRAJET, POSÉE ET LIÉE À SON
//  ÉNUMÉRATION (renfort conversion, 13.10.2026).
//
//  CE QUI L'A FAIT ÉCRIRE. 78 gestes du Drehbuch (`anwesenheit.fahrtStatusMelden`)
//  étaient écartés de l'écran au motif, mesuré dans le code : « écrite par un
//  setter d'état brut sans data-anker ; aucun pas ne peut s'y poser sans en
//  inventer un ». Le bouton du Mitarbeiter existait pourtant : il n'avait pas
//  de prise. Les ancres sont posées dans `src/legacy/App.jsx` (les trois boutons du statut de
//  trajet) ; ce banc les garde.
//
//  CE QU'IL LIT, NOMMÉ EN ENTIER : `src/legacy/App.jsx` et
//  `src/modules/einsatzsteuerung/components/NamensWahl.jsx`. Un titre qui
//  abrège un chemin ne fait jamais rougir, donc rien ne le signale, et il
//  coûte une vérification à chaque lecteur ; celui-ci abrégeait le chemin en
//  ne nommant que le fichier, et il est corrigé le 13.10 sur signalement de la
//  coordination. La forme abrégée n'est PAS recopiée ici : un instrument qui
//  cherche l'abréviation la retrouverait dans son propre acte de réparation.
//
//  IL LIT LA SOURCE, et il le dit : la maison n'a pas de DOM au banc (ni jsdom
//  ni happy-dom dans les dépendances), et la fonction `MA` de `src/legacy/App.jsx` ne se rend
//  pas sans la moitié de l'état de l'app. Ce qui se mesure ici est donc ce que
//  l'écran ÉMET dans sa source, pas sa géométrie : les trois ancres, leur forme,
//  l'attribut d'identité à côté, et le lien à l'énumération du code.
//
//  LA RÈGLE QU'IL TIENT, et c'est pour elle qu'il existe : une ancre est
//  STABLE (pas de texte traduit, pas de chiffre, pas de valeur de donnée) et
//  DISTINCTIVE (deux objets de la même liste ne portent pas la même prise).
//  Le statut est une énumération du code : il entre dans l'ancre. La Schicht
//  est une donnée : elle reste dans `data-schicht`, et le joueur vise les deux
//  ensemble, ce que `selektorVon` accepte déjà comme sélecteur.
// ============================================================
import { describe, expect, it } from "vitest";
import { bisElementende } from "../_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { FAHRT_STATUS } from "../../modules/zeitbefund/einbindung.js";
import { quelle } from "../_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const APP = quelle();

describe("K16 · l'ancre du statut de trajet du Mitarbeiter", () => {
  it("témoin : la source est bien lue, et elle porte encore les boutons du statut", () => {
    expect(APP.length, "src/legacy/App.jsx n'a pas été lu").toBeGreaterThan(100000);
    expect(APP.includes('className="anw-btns"'), "les boutons du statut de trajet ont disparu").toBe(true);
  });

  it("l'ancre est posée, et elle est construite depuis le statut (jamais écrite à la main)", () => {
    expect(APP.includes('data-anker={"ma-anwesenheit-"+s}'),
      "l'ancre du statut de trajet n'est plus posée sur le bouton").toBe(true);
    // Écrite en dur, elle se désaccorderait de l'énumération au premier statut ajouté.
    for (const st of FAHRT_STATUS) {
      expect(APP.includes(`data-anker="ma-anwesenheit-${st}"`),
        `l'ancre de « ${st} » est écrite en dur : elle doit venir du statut`).toBe(false);
    }
  });

  it("l'identité de la Schicht est à CÔTÉ de l'ancre, pas dedans", () => {
    expect(APP.includes("data-schicht={e.id}"),
      "sans l'identité de la Schicht, l'ancre est la même sur chaque Schicht du jour").toBe(true);
    // La donnée ne doit jamais entrer dans l'ancre elle-même.
    expect(/data-anker=\{"ma-anwesenheit-"\+s\+/.test(APP),
      "une valeur de donnée a été concaténée dans l'ancre").toBe(false);
  });

  it("les trois statuts de l'écran sont EXACTEMENT ceux de l'énumération du code", () => {
    // Le bloc des boutons nomme ses statuts ; s'il en ajoutait un que
    // `FAHRT_STATUS` ne connaît pas, l'ancre existerait pour un statut que la
    // porte refuse, et le geste se jouerait dans le vide.
    // On part de la POSE de l'ancre et on remonte : une fenêtre aveugle depuis
    // le début du bloc tomberait dans le commentaire qui l'explique.
    const i = APP.indexOf('data-anker={"ma-anwesenheit-"+s}');
    expect(i, "la pose de l'ancre est introuvable").toBeGreaterThan(0);
    const bloc = APP.slice(Math.max(0, i - 600), i);
    const vus = [...bloc.matchAll(/\["([a-zäöüß]+)","[^"]*"\]/g)].map((m) => m[1]);
    expect(vus.length, "aucun statut lu dans le bloc : la lecture a cessé de marcher").toBeGreaterThan(0);
    expect([...vus].sort()).toEqual([...FAHRT_STATUS].sort());
  });

  it("et l'ancre ne porte ni mot traduit ni chiffre", () => {
    for (const st of FAHRT_STATUS) {
      const a = "ma-anwesenheit-" + st;
      expect(/[0-9]/.test(a), `${a} porte un chiffre`).toBe(false);
      expect(APP.includes(`tt("${a}")`), `${a} passe par le dictionnaire`).toBe(false);
    }
  });
});

// ============================================================
//  LA MÊME RÈGLE, SUR LA GRILLE DU WOCHENPLAN (paquet 2).
//  Le choix de fonction d'une cellule ne portait AUCUNE prise, et ses deux
//  colonnes de noms voisines réutilisent la même ancre sur chaque ligne de la
//  semaine : trente gestes du Drehbuch étaient écartés pour cela.
// ============================================================
describe("K16 · la prise du choix de fonction dans la grille du Wochenplan", () => {
  it("témoin : la grille est bien celle-là (ses deux colonnes de noms sont encore là)", () => {
    expect(APP.includes('anker="k2-gemeldet"')).toBe(true);
    expect(APP.includes('anker="k2-abgerechnet"')).toBe(true);
  });

  it("l'ancre du choix de fonction est posée, stable, sans indice ni mot traduit", () => {
    expect(APP.includes('data-anker="k2-funktion"'),
      "le choix de fonction n'a plus de prise : aucun pas ne peut s'y poser").toBe(true);
    expect(/data-anker=\{"k2-funktion-"\+/.test(APP),
      "un indice a été concaténé dans l'ancre : elle ne serait plus stable").toBe(false);
    expect(APP.includes('tt("k2-funktion")'), "l'ancre passe par le dictionnaire").toBe(false);
  });

  it("et ce qui DISTINGUE la cellule vit à côté, en attributs de donnée", () => {
    // Sans eux, l'ancre serait la même sur chaque ligne, chaque jour et chaque
    // Kasten : le premier élément visible viserait une autre cellule.
    const i = APP.indexOf('data-anker="k2-funktion"');
    expect(i).toBeGreaterThan(0);
    const balise = bisElementende(APP, i);
    // JOUR + CHAMP + LIGNE est le schéma exigé pour la grille, et les trois
    // premiers attributs le portent. L'homme et le chantier ne suffisent PAS :
    // deux lignes VIDES du même Kasten, le même jour, n'ont ni l'un ni l'autre,
    // et poser une Schicht commence précisément sur une ligne vide.
    for (const attr of ["data-tag={dd}", "data-kasten={bi}", "data-zeile={pi}", "data-ma={", "data-baustelle={"]) {
      expect(balise.includes(attr), `${attr} manque à côté de l'ancre du choix de fonction`).toBe(true);
    }
  });
});

describe("K16 · les deux colonnes de noms de la grille savent dire QUELLE cellule", () => {
  it("chacune porte sa kennung, et l'ancre reste stable", () => {
    // L'ancre « k2-gemeldet » / « k2-abgerechnet » ne change pas : c'est la
    // kennung qui distingue, à côté. Mélanger les deux (une ancre indicée)
    // rendrait toute recette d'écran illisible au premier réordonnancement.
    for (const col of ["gemeldet", "abgerechnet"]) {
      const i = APP.indexOf(`anker="k2-${col}"`);
      expect(i, `la colonne ${col} a disparu`).toBeGreaterThan(0);
      const balise = bisElementende(APP, i);
      expect(balise.includes("kennung={{"), `la colonne ${col} ne dit pas quelle cellule elle est`).toBe(true);
      for (const attr of ['"data-tag"', '"data-kasten"', '"data-zeile"', '"data-ma"', '"data-baustelle"']) {
        expect(balise.includes(attr), `${attr} manque à la colonne ${col}`).toBe(true);
      }
    }
  });

  it("deux lignes VIDES du même Kasten se distinguent encore : la ligne est dans l'identité", () => {
    // Le défaut que cet essai garde : l'homme et le chantier ne distinguent pas
    // deux lignes vides du même Kasten le même jour, et c'est là que commence le
    // geste « poser une Schicht ». Seule la paire Kasten + ligne les sépare.
    for (const col of ["gemeldet", "abgerechnet"]) {
      const i = APP.indexOf(`anker="k2-${col}"`);
      const balise = bisElementende(APP, i);
      expect(/"data-kasten":\s*bi/.test(balise), `la colonne ${col} ne dit pas son Kasten`).toBe(true);
      expect(/"data-zeile":\s*pi/.test(balise), `la colonne ${col} ne dit pas sa ligne`).toBe(true);
    }
    const f = APP.indexOf('data-anker="k2-funktion"');
    const bf = bisElementende(APP, f);
    expect(bf.includes("data-kasten={bi}") && bf.includes("data-zeile={pi}"),
      "le choix de fonction ne dit pas sa cellule").toBe(true);
  });

  it("et le composant partagé pose cette kennung À CÔTÉ de son ancre, jamais dedans", () => {
    const nw = fs.readFileSync(path.resolve(process.cwd(), "src/modules/einsatzsteuerung/components/NamensWahl.jsx"), "utf8");
    expect(nw.includes("kennung = null"), "NamensWahl n'accepte plus de kennung").toBe(true);
    expect(nw.includes("data-anker={anker} {...(kennung || {})}"),
      "la kennung ne se pose plus à côté de l'ancre du conteneur").toBe(true);
    // Une kennung absente ne doit rien changer pour les autres appelantes.
    expect(nw.includes("{...(kennung || {})}"), "une kennung absente casserait les autres écrans").toBe(true);
  });
});

// ============================================================
//  LA MÊME RÈGLE, SUR LES CARTES DE KRAFTSTOFF (paquet 3, 13.10).
//  Ici l'ancre EXISTAIT déjà, et c'est le cas le plus traître : elle est la
//  même chaîne sur chaque carte d'une liste qui en montre plusieurs à la
//  fois, si bien que le premier élément visible n'est pas celui du geste.
//  Une prise qui désigne la mauvaise carte est pire qu'une prise absente.
// ============================================================
describe("K16 · les cartes de Kraftstoff disent QUELLE demande et QUEL justificatif", () => {
  const ANFRAGEN = fs.readFileSync(path.resolve(process.cwd(), "src/modules/kraftstoff/components/LeitstandAnfragen.jsx"), "utf8");
  const BELEGE = fs.readFileSync(path.resolve(process.cwd(), "src/modules/kraftstoff/components/LeitstandBelege.jsx"), "utf8");

  it("témoin : les deux écrans sont bien ceux-là, avec leurs boutons de décision", () => {
    expect(ANFRAGEN.includes('data-anker="kraftstoff.anfrage"'), "la carte d'une demande a disparu").toBe(true);
    expect(BELEGE.includes('data-anker="kraftstoff.beleg-uebernehmen"'), "le bouton du justificatif a disparu").toBe(true);
  });

  it("la carte d'une demande porte son identité, celle que la porte emploie", () => {
    const i = ANFRAGEN.indexOf('data-anker="kraftstoff.anfrage"');
    expect(i).toBeGreaterThan(0);
    const balise = bisElementende(ANFRAGEN, i);
    expect(balise.includes("data-anfrage={a.id}"),
      "sans l'identité, le premier élément visible viserait une autre demande").toBe(true);
    // L'identité ne doit pas entrer dans l'ancre elle-même.
    expect(/data-anker=\{"kraftstoff\.anfrage-"\s*\+/.test(ANFRAGEN), "l'identité est passée dans l'ancre").toBe(false);
  });

  it("la carte d'un justificatif porte la sienne, et son ancre de carte", () => {
    expect(BELEGE.includes('data-anker="kraftstoff.beleg-pruefung"'), "la carte de prüfung n'a pas d'ancre").toBe(true);
    const i = BELEGE.indexOf('data-anker="kraftstoff.beleg-pruefung"');
    const balise = bisElementende(BELEGE, i);
    expect(balise.includes("data-beleg={b && b.id}"), "la carte ne dit pas quel justificatif elle est").toBe(true);
  });

  it("et l'identité est celle des PORTES, pas une invention de l'écran", () => {
    // Si l'écran nommait autrement que la porte, le geste ne saurait pas quoi écrire.
    expect(ANFRAGEN.includes("anfrageId: a.id"), "la porte des demandes n'emploie plus anfrageId: a.id").toBe(true);
    expect(BELEGE.includes("belegId: b.id"), "la porte des justificatifs n'emploie plus belegId: b.id").toBe(true);
  });
});
