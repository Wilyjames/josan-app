//  16.10.2026, Proprietaire : « quand scrolle le formulaire sur le mobile ca
//  beugue et casse tt le css » (compte Mitarbeiter mit Sakra-Funktion).
//
//  LA MALADIE. La Zeiterfassung est ecrite comme un ECRAN : tete collante
//  (.schirm-kopf, z-20), filtres collants (.ze-filter, z-4), pied collant
//  avec zone sure (.aktionen-unten sous 430 px), historique collant
//  (.ze-historie). La mappe du Sakra ENCASTRE cet ecran dans une carte au
//  milieu de la page Mitarbeiter (data-anker ma-sakra-zeit). Une piece
//  collante dans une carte se colle au defileur de TOUTE la page : au
//  defilement, tete et filtres peignaient par-dessus les cartes voisines,
//  le pied posait sa bande sur la carte suivante. Meme maladie que le
//  Kompass (.kp .aktionen-unten), meme remede : dans l'encastrement, ces
//  pieces redeviennent ordinaires.
//
//  CE QUE CE BANC TIENT (des proprietes, pas une copie du fichier) :
//  ① la carte existe dans App.jsx et le montage sicht="sakra" vit apres elle ;
//  ② la regle de l'encastrement existe, met position:static, et couvre
//     TOUTES les classes que la regle opaque du 16.10 rend collantes-opaques
//     (si une surface entre dans l'une, elle doit entrer dans l'autre) ;
//  ③ elle vit APRES la regle opaque : a egalite de poids, c'est l'ordre qui
//     decide, et le fond de la carte doit gagner dans l'encastrement.

import { test, expect } from "vitest";
import { readFileSync } from "node:fs";
import { quelle } from "./_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const STYLES = readFileSync(new URL("../styles.js", import.meta.url), "utf8");
const APP = quelle();

//  La regle opaque du 16.10 (« une surface collante ne peut pas etre
//  transparente ») — sa liste de classes est la reference : c'est elle qui
//  nomme les surfaces collantes de l'ecran.
const OPAK = /\.maapp :is\(([^)]*)\)\{background:var\(--grund\)\}/;
//  La regle de l'encastrement, objet de ce banc.
const KARTE = /\[data-anker="ma-sakra-zeit"\] :is\(([^)]*)\)\{([^}]*)\}/;

test("la mappe du Sakra encastre la Zeiterfassung dans la carte ma-sakra-zeit", () => {
  const karte = APP.indexOf('data-anker="ma-sakra-zeit"');
  const montage = APP.indexOf('sicht="sakra"');
  expect(karte).toBeGreaterThan(-1);
  expect(montage).toBeGreaterThan(karte);
});

test("dans l'encastrement, les pieces collantes de l'ecran redeviennent ordinaires", () => {
  const m = STYLES.match(KARTE);
  expect(m).not.toBeNull();
  const corps = m[2];
  expect(corps).toContain("position:static");
  expect(corps).toContain("z-index:auto");
  //  ② Toute classe que la regle opaque nomme est aussi dans l'encastrement :
  //  les deux listes decrivent la meme famille (les surfaces collantes), et
  //  une surface ajoutee a l'une sans l'autre referait le bug dans la carte.
  const o = STYLES.match(OPAK);
  expect(o).not.toBeNull();
  const kClasses = m[1].split(",").map((s) => s.trim());
  for (const cls of o[1].split(",").map((s) => s.trim())) {
    expect(kClasses).toContain(cls);
  }
});

test("la regle de l'encastrement parle apres la regle opaque (l'ordre decide a egalite de poids)", () => {
  const iOpak = STYLES.search(OPAK);
  const iKarte = STYLES.search(KARTE);
  expect(iOpak).toBeGreaterThan(-1);
  expect(iKarte).toBeGreaterThan(iOpak);
});
