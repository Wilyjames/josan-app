// ============================================================
//  16.08 · TEST 9 · DÉFAUT n°168 — LE RETRAIT EMPORTAIT LA FICHE ET
//  LAISSAIT LE SALAIRE.
//
//  Joué en production. Un Mitarbeiter de test, un taux horaire posé sur la
//  fonction « 100 SI », puis la vraie boîte de l'app :
//
//      🗑 Mitarbeiter entfernen? · P-TEST9-MA
//         Zum Bestätigen dieses Wort eingeben: LÖSCHEN
//
//  La liste passe de 70 à 69, la personne disparaît de l'écran — et
//  `loehne[<son id>]` reste dans le magasin avec son taux.
//
//  Ce n'était pas un cas isolé : `app:stammdaten` portait DÉJÀ un salaire
//  orphelin appartenant à un id qu'aucun Mitarbeiter ne porte. Un retrait
//  antérieur avait laissé le sien exactement pareil.
//
//  Pourquoi c'est grave : la table des salaires se dessine en parcourant
//  les Mitarbeiter. Sans ligne, plus personne ne VOIT cette entrée, donc
//  plus personne ne peut l'effacer — mais elle repart dans chaque export
//  et chaque sauvegarde. Une donnée de paie survit à la personne.
//
//  CAUSE, famille (iii) — un déclencheur manquant. `del()` filtrait
//  `mitarbeiter` et rien n'allait voir les tables qui le référencent. La
//  bonne habitude vivait TROIS LIGNES plus haut, dans le même composant :
//  quand une adresse change, l'app invalide explicitement les distances.
//
//  RÉFÉRENCE : le Wortlaut du TEST 9 — « ce qu'un retrait emporte, et ce
//  qu'il laisse ». Les deux moitiés comptent : effacer les FAITS serait
//  aussi faux que garder les RÉGLAGES.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { mitarbeiterEntfernen, verwaisteLohnsaetze } from "../lib/stammdaten.js";
import { ttFor } from "../i18n.js";

/** Un magasin de la même FORME que celui de production. */
const magazin = () => ({
  mitarbeiter: [
    { id: "aaa1111", name: "Bleibt Eine" },
    { id: "fv4sfx5", name: "P-TEST9-MA" },
    { id: "ccc3333", name: "Bleibt Zwei" },
  ],
  loehne: {
    aaa1111: { "100 SI": 14 },
    fv4sfx5: { "100 SI": 15.5 },
    ccc3333: { std: 17 },
  },
  // indexées par FONCTION et par TYPE DE CONTRAT — jamais par personne
  funktionsZusaetze: { "150 SA": 2 },
  psa: { "100 SI": { k: ["Helm"] } },
  vertragStunden: { teilzeit_80: 80 },
  kunden: ["InfraGo"],
});

describe("n°168 · UNIT — ce qu'un retrait emporte", () => {
  it("① le défaut d'origine, REJOUÉ : filtrer la seule liste laisse le salaire", () => {
    const sd = magazin();
    const alt = { ...sd, mitarbeiter: sd.mitarbeiter.filter((_, x) => x !== 1) };
    expect(alt.mitarbeiter).toHaveLength(2);
    expect(alt.loehne.fv4sfx5, "sans cette preuve, le banc ne mesurerait rien").toBeTruthy();
    expect(verwaisteLohnsaetze(alt)).toEqual(["fv4sfx5"]);
  });

  it("② le retrait d'aujourd'hui emporte le taux horaire de la personne", () => {
    const neu = mitarbeiterEntfernen(magazin(), 1);
    expect(neu.mitarbeiter.map((m) => m.name)).toEqual(["Bleibt Eine", "Bleibt Zwei"]);
    expect(neu.loehne).not.toHaveProperty("fv4sfx5");
    expect(verwaisteLohnsaetze(neu), "plus aucun salaire sans porteur").toEqual([]);
  });

  it("③ et il ne touche à RIEN de ce qui appartient aux autres", () => {
    const neu = mitarbeiterEntfernen(magazin(), 1);
    expect(neu.loehne.aaa1111).toEqual({ "100 SI": 14 });
    expect(neu.loehne.ccc3333).toEqual({ std: 17 });
  });

  it("④ ni aux tables indexées par FONCTION ou par CONTRAT — vérifiées une par une", () => {
    const sd = magazin();
    const neu = mitarbeiterEntfernen(sd, 1);
    expect(neu.funktionsZusaetze).toEqual(sd.funktionsZusaetze);
    expect(neu.psa).toEqual(sd.psa);
    expect(neu.vertragStunden).toEqual(sd.vertragStunden);
    expect(neu.kunden).toEqual(sd.kunden);
  });

  it("⑤ il ne modifie pas le magasin qu'on lui donne", () => {
    const sd = magazin();
    mitarbeiterEntfernen(sd, 1);
    expect(sd.mitarbeiter).toHaveLength(3);
    expect(sd.loehne.fv4sfx5).toBeTruthy();
  });

  it("⑥ un index qui ne désigne personne ne détruit rien", () => {
    const sd = magazin();
    for (const i of [-1, 3, 99, undefined, null])
      expect(mitarbeiterEntfernen(sd, i)).toBe(sd);
  });

  it("⑦ une personne sans taux enregistré se retire sans bruit", () => {
    const sd = magazin();
    delete sd.loehne.fv4sfx5;
    const neu = mitarbeiterEntfernen(sd, 1);
    expect(neu.mitarbeiter).toHaveLength(2);
    expect(Object.keys(neu.loehne)).toEqual(["aaa1111", "ccc3333"]);
  });

  it("⑧ et le magasin de production SAIT dire ce qu'il traîne déjà", () => {
    // mesuré à l'écran le 16.08 : une entrée orpheline, héritée d'un retrait
    // antérieur. La fonction la nomme au lieu de la laisser invisible.
    const alt = { mitarbeiter: [{ id: "aaa1111", name: "Bleibt" }], loehne: { aaa1111: {}, "22zxqsj": { std: 18 } } };
    expect(verwaisteLohnsaetze(alt)).toEqual(["22zxqsj"]);
    expect(verwaisteLohnsaetze({})).toEqual([]);
    expect(verwaisteLohnsaetze()).toEqual([]);
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : l'écran de Stammdaten, la règle, et la phrase que lit
//  la personne qui supprime.
//  Sens 1 (écran -> règle) : le vrai App.jsx doit APPELER la règle, sinon
//    elle est juste et sans effet — la 3ᵉ forme de défaut de cette campagne.
//  Sens 2 (règle -> écran) : ce que la règle emporte doit être exactement
//    ce que la boîte ANNONCE, dans les six langues.
// ------------------------------------------------------------
// ⚠ OUTIL — mesuré ici même : sur App.jsx, retirer les commentaires de BLOC
// (`/* … */`) avale du CODE. Un `/*` ouvert quelque part se referme sur un
// `*/` bien plus loin et emporte tout ce qui est entre les deux : l'ancre
// « Mitarbeiter entfernen? » passait de l'index 588467 à INTROUVABLE. On ne
// retire donc ici que les commentaires de LIGNE — ce qui suffit à la règle
// « documenter ne doit jamais casser un banc ».
const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8")
  .replace(/^\s*\/\/.*$/gm, "");
// n°430 (adopte le 02.09) — LA PHRASE A GRANDI, ET SON HISTOIRE RESTE ICI.
//  Le correctif « l'efface ne laisse pas d'orphelins » archive desormais les
//  documents du partant au lieu de les abandonner. La boite le DIT : sans
//  cette mention, l'ecran promettait deux moities alors que le depart en
//  emportait une troisieme en silence. Ce banc SUIT la phrase, il ne la fige
//  pas — ce qu'il garde, c'est qu'elle annonce ce qui part ET ce qui reste,
//  dans les six langues. Les deux etats anterieurs sont gardes en refus plus
//  bas : une phrase ne retombe pas en arriere sans qu'on le voie.
const SATZ = "Der Eintrag, sein Stundenlohn und seine Dokumente verschwinden (Dokumente werden archiviert, im Verlauf nachlesbar). Geleistete Schichten, Nachweise und der Verlauf bleiben.";

/** App.jsx porte PLUSIEURS `const del=async(i)=>` (règles de Zuschlag, etc.).
 *  On désigne le nôtre par son CONTENU — « Mitarbeiter entfernen? » — jamais
 *  par sa position : la première version de ce banc a mesuré la suppression
 *  d'une règle de Zuschlag en croyant tenir celle d'un salarié. */
function maDel() {
  const anker = APP.indexOf('Mitarbeiter entfernen?');
  expect(anker, "la boîte « Mitarbeiter entfernen? » doit exister").toBeGreaterThan(-1);
  const start = APP.lastIndexOf("const del=async", anker);
  const ende = APP.indexOf("};", anker);
  expect(start, "le retrait doit vivre dans un `del`").toBeGreaterThan(-1);
  return APP.slice(start, ende + 2);
}

describe("n°168 · KETTE — l'écran appelle la règle, et dit ce qu'elle fait", () => {
  it("⑨ le retrait de l'écran passe par la règle, plus par un filtre à la main", () => {
    expect(APP).toMatch(/import \{ mitarbeiterEntfernen \} from "\.\.\/lib\/stammdaten\.js"/);
    const del = maDel();
    // 09.09.2026, agents — L'ÉCRITURE EST PASSÉE AU CAS-SÉRIEL. `del` ne
    // pose plus `setStammdaten(mitarbeiterEntfernen(sd,i))` : il ouvre
    // `mitarbeiterSchreiben(frisch=>…)` (CAS-serial, voir
    // src/lib/letzteSchreibfolge.js et `sSeriell` dans src/supabase.js) et
    // c'est SON callback qui retrouve l'index sur le magasin FRAIS
    // (`fi=(frisch.mitarbeiter||[]).findIndex(...)`) avant d'appeler la
    // même règle pure. Le fait mesuré ne change pas — le retrait passe par
    // `mitarbeiterEntfernen`, jamais par un filtre à la main — seule la
    // façon d'écrire le résultat a changé.
    expect(del, "le retrait doit appeler la règle").toMatch(/mitarbeiterSchreiben\(frisch=>\{[\s\S]*?return mitarbeiterEntfernen\(frisch,fi,stichtag\);/);
    expect(del, "le filtre à la main était le défaut").not.toMatch(/mitarbeiter:sd\.mitarbeiter\.filter/);
  });

  it("⑩ la boîte garde son mot à taper — un retrait ne se signe pas d'un clic", () => {
    const del = maDel();
    expect(del).toMatch(/wort:tt\("LÖSCHEN"\)/);
    expect(del, "la boîte doit nommer la personne").toMatch(/text:m&&m\.name/);
  });

  it("⑪ et elle annonce les DEUX moitiés : ce qui part, ce qui reste", () => {
    const del = maDel();
    expect(del).toContain(SATZ);
    // la 2e phrase taisait le sort des documents (n°430)
    expect(del).not.toMatch(/Der Eintrag und sein Stundenlohn verschwinden./);
    // la 1re ne parlait que des Stammdaten
    expect(del).not.toMatch(/Der Eintrag verschwindet aus den Stammdaten\./);
  });

  it("⑫ la phrase existe dans les cinq autres langues — I6", () => {
    for (const lang of ["fr", "en", "tr", "pl", "ro"]) {
      const t = ttFor(lang, SATZ);
      expect(t, `${lang} : phrase non traduite`).not.toBe(SATZ);
      expect(t.length, `${lang} : traduction vide`).toBeGreaterThan(20);
      expect(t, `${lang} : reste de l'allemand`).not.toMatch(/ß|Stundenlohn|Nachweise/);
    }
  });
});
