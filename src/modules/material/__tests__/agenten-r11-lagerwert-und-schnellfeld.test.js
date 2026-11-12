// ============================================================
//  R11 · MESURE — L'ARGENT DORMANT DU LAGER ET LA PORTE DISCRÈTE.
//
//  CE QUI L'A FAIT NAÎTRE. Deux phrases écrites dans le module lui-même,
//  et une rubrique du dossier.
//
//  ① `lagerInventar` porte, en tête de fonction, la promesse du 09.08 :
//     « cette fonction recalculait `verfuegbar` de son coté — bestand -
//       draussen — au lieu de lire `imLager` d'`artikelStand`. Deux
//       calculs paralleles pour la meme notion […] On prend desormais le
//       stand complet, une seule fois, et on s'y tient. »
//     Le corps prend bien le stand — puis REFAIT la soustraction :
//       `const verfuegbar = Math.round((bestand - d - defekt) * 100) / 100;`
//     `artikelStand`, lui, borne : `Math.max(0, bestand - draussen - defekt)`.
//     Les deux ne diffèrent QUE sous zéro — et c'est exactement là que le
//     comptoir et le tableau doivent dire le même nombre (A11, IV
//     « Intégrité : le comptoir, le journal et l'inventaire disent le même
//     nombre après chaque geste »).
//
//  ② `inventarFeld` — la porte discrète de la table, celle que le n°158 a
//     déjà forcée à laisser une trace — écrit :
//       `const wertNum = feld === "mindest" ? zahl(wert) : (zahl(wert) ?? 0);`
//     avec `zahl = (v) => (v == null || String(v) === "" ? null : +v)`.
//     `??` ne rattrape pas `NaN`. Et le seul garde-fou qui suit est
//     `if (wertNum != null && wertNum < 0)` — une comparaison que `NaN`
//     passe toujours. `inventarArtikelFehler`, le juge du formulaire,
//     n'est jamais consulté sur ce chemin.
//
//  CE QUI EST MESURÉ ICI : ce que le comptoir accepte d'écrire, et ce que
//  le tableau du Lager en dit ensuite. Rien n'est supposé : chaque geste
//  passe par `materialRepository` sur le backend mémoire (le chemin de la
//  recette), et chaque nombre est relu sur l'état réellement stocké.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";
import { _resetDemo as resetNotifications } from "../../notifications/repository.js";
import { artikelStand, lagerInventar, inventarRadar, inventarKennzahlen, inventarArtikelFehler } from "../logic.js";

const ID = "p-r11-kegel";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  resetNotifications();
  MEM[MATERIAL_KEY] = {
    inventar: [{ id: ID, name: "P-R11 Leitkegel", kategorie: "absperrung",
      einheit: "Stück", bestand: 10, mindest: 0, preis: 12 }],
    bewegungen: [], rueckgaben: [], audit: [], vorschlagEntscheidungen: {},
  };
});

/** Le semis du récit : dix cônes possédés, huit dehors sur un chantier,
 *  puis une reprise d'inventaire qui ramène le Gesamtbestand à deux
 *  (deux caisses jamais reçues, corrigées à la table). */
async function semeAchtDraussenUndInventurAufZwei() {
  await materialRepository.bewegungBuchen({
    artikelId: ID, typ: "ausgabe", baustelle: "P-R11-BAU", menge: 8,
    wer: "Lager", empfaenger: "Dorian Hellmann", empfaengerId: "dorian-hellmann",
  });
  return materialRepository.inventarFeld(ID, "bestand", "2");
}

describe("R11 · le nombre que le tableau du Lager annonce", () => {
  // ---- MESURE nue : la reprise d'inventaire sous ce qui est dehors PASSE ----
  it("MESURE — le Bestand se corrige à 2 alors que 8 sont dehors, sans un mot", async () => {
    const neu = await semeAchtDraussenUndInventurAufZwei();
    expect(neu.bestand).toBe(2);
    const S = MEM[MATERIAL_KEY];
    const stand = artikelStand(neu, S.bewegungen);
    expect(stand.draussen).toBe(8);
    // Le comptoir, lui, ne descend pas sous zéro : c'est SA loi.
    expect(stand.imLager).toBe(0);
  });

  // ---- DÉFAUT ① — deux nombres pour une seule notion ----
  //  Scénario chiffré : 10 possédés → 8 sortis sur « P-R11-BAU » → reprise
  //  d'inventaire à 2. Le comptoir (`artikelStand.imLager`, l'autorité que
  //  `bewegungBuchen` interroge pour dire « Diese Menge ist nicht im Lager
  //  verfügbar ») répond 0. Le tableau « INVENTAR – LAGERBESTAND »
  //  (`lagerInventar.verfuegbar`) répondait −6. Un stock négatif n'existe pas
  //  dans un dépôt : c'est un nombre que personne ne peut lire.
  //  RÉPARÉ le 02.09.2026 — décision de le propriétaire, les 245. La réfutation
  //  invoquait un CHOIX documenté : `src/legacy/App.jsx`, colonne
  //  « Verfügbar » du tableau, peignait `a.verfuegbar<0` en ambre — le
  //  négatif était donc VOULU à l'écran. Ce choix est renversé : la table
  //  et le comptoir disent le même nombre (dossier IV, Intégrité ; A11),
  //  `lagerInventar` LIT `imLager` au lieu de refaire la soustraction, et
  //  la branche ambre de l'écran devient morte (rendue au cluster « app »).
  it("RÉPARÉ — lagerInventar dit le nombre du comptoir, jamais un négatif", async () => {
    await semeAchtDraussenUndInventurAufZwei();
    const S = MEM[MATERIAL_KEY];
    const artikel = S.inventar[0];
    const zeile = lagerInventar(S.inventar, [], { bewegungen: S.bewegungen })[0];
    const stand = artikelStand(artikel, S.bewegungen);

    // Le tableau ne descend plus sous zéro — ce que disait déjà le comptoir.
    expect(zeile.verfuegbar).toBe(0);
    // Promesse de la fonction : « on prend le stand complet et on s'y tient ».
    expect(zeile.verfuegbar).toBe(stand.imLager);
    // Et ce qui est DEHORS reste dit en toutes lettres : 8, non effacés.
    expect(zeile.draussen).toBe(8);
    // Le Radar hérite du nombre borné : `fehlt` ne gonfle plus du négatif.
    const mitMindest = lagerInventar([{ ...artikel, mindest: 5 }], [],
      { bewegungen: S.bewegungen })[0];
    expect(mitMindest.unterMindest).toBe(true);
    expect(inventarRadar([mitMindest])[0].fehlt).toBe(5); // 5 − 0, plus 5 − (−6)
  });

  // ---- DÉFAUT ② — la porte discrète accepte un nombre qui n'en est pas un ----
  //  Scénario : le magasinier corrige le prix à la table et tape « 12,50 »
  //  — la virgule allemande, la seule qu'un clavier DE produise. `zahl`
  //  rend `NaN`, `??` ne le rattrape pas, `NaN < 0` est faux : la valeur
  //  est ÉCRITE. Le prix de l'article n'est plus un nombre, la valeur du
  //  stock cesse d'être calculable, et le Verlauf note « preis: NaN ».
  //  Le formulaire, lui, aurait refusé — deux portes, une seule règle.
  //  RÉPARÉ le 02.09.2026 : la porte discrète lit ses nombres avec le lecteur
  //  de la maison (`mengeZahl`) et demande son verdict au juge du formulaire
  //  (`inventarZahlFehler`). Des deux issues que ce test nommait — « ou bien
  //  12.5, ou bien un refus nommé » — la maison retient la PREMIÈRE : la
  //  virgule allemande se lit, ici comme partout ailleurs dans le module.
  it("DÉFAUT — inventarFeld écrit NaN pour un prix à virgule allemande", async () => {
    const neu = await materialRepository.inventarFeld(ID, "preis", "12,50");
    // Ce qui est stocké est un nombre — et c'est le bon.
    expect(neu.preis).toBe(12.5);
    expect(MEM[MATERIAL_KEY].inventar[0].preis).toBe(12.5);
    // Ce que la maison promet : ou bien 12.5, ou bien un refus nommé.
    expect(Number.isFinite(neu.preis)).toBe(true);
    // Et ce qui n'est pas un nombre du tout est refusé EN NOMMANT le champ.
    await expect(materialRepository.inventarFeld(ID, "preis", "zwölf"))
      .rejects.toThrow("Preis ist keine gültige Zahl");
  });

  // ---- DÉFAUT ③ — le refus du formulaire ment sur le motif ----
  //  Même saisie, autre porte : `inventarArtikelFehler` refuse bien, mais
  //  il accuse le signe. « 12,50 » n'est pas négatif — il est mal formé.
  //  Un refus doit dire POURQUOI (doctrine du 09.08, n°289) ; celui-ci
  //  envoie le magasinier chercher un moins qui n'existe pas.
  //  RÉPARÉ le 02.09.2026 (Q57, « bug franc ») : « 12,50 » n'est plus refusé
  //  du tout — il est LU 12.5, comme `mengeZahl` le lit partout ailleurs. Ce
  //  qui n'est pas un nombre reçoit un refus qui nomme le FORMAT, et le signe
  //  n'est accusé que quand il y a vraiment un moins. L'assertion de mesure
  //  (« Preis darf nicht negativ sein » pour une virgule) est remplacée par
  //  la règle retenue.
  it("DÉFAUT — « 12,50 » est refusé au motif qu'il serait négatif", () => {
    const msg = inventarArtikelFehler({ name: "P-R11 Leitkegel", preis: "12,50" });
    // La virgule allemande passe la porte : plus de refus menteur.
    expect(msg).toBe(null);
    // Ce qui n'est pas un nombre est refusé — et le motif nomme le format.
    const malformé = inventarArtikelFehler({ name: "P-R11 Leitkegel", preis: "zwölf" });
    expect(malformé).toBe("Preis ist keine gültige Zahl");
    expect(malformé).not.toMatch(/negativ/);
    // Et le signe n'est accusé que là où il y a vraiment un moins.
    expect(inventarArtikelFehler({ name: "P-R11 Leitkegel", preis: "-12,50" }))
      .toBe("Preis darf nicht negativ sein");
  });

  // ---- SAIN — ce que ces mêmes portes tiennent ----
  it("SAIN — le négatif, le champ inconnu et l'article absent sont refusés nommément", async () => {
    await expect(materialRepository.inventarFeld(ID, "bestand", "-3")).rejects.toThrow(/negativ/);
    await expect(materialRepository.inventarFeld(ID, "qrAnzahl", "5")).rejects.toThrow(/Unbekanntes Feld/);
    await expect(materialRepository.inventarFeld("nix", "preis", "1")).rejects.toThrow(/nicht gefunden/);
    expect(inventarArtikelFehler({ name: "X", bestand: -1 })).toBe("Bestand darf nicht negativ sein");
    expect(inventarArtikelFehler({ name: "X", bestand: 0, mindest: 0, preis: 0 })).toBe(null);
  });

  // ---- SAIN — la valeur du stock, tant que les nombres sont des nombres ----
  it("SAIN — wertBestand et le KPI de valeur comptent au centime", () => {
    const inv = [
      { id: "a1", name: "A", bestand: 3, preis: 12.345 },
      { id: "a2", name: "B", bestand: 0, preis: 99.99 },
    ];
    const zeilen = lagerInventar(inv, []);
    const a = zeilen.find((z) => z.id === "a1");
    expect(a.wertBestand).toBe(37.04); // 3 × 12.345 = 37.035 → arrondi 2 déc.
    expect(inventarKennzahlen(zeilen).wert).toBe(37.04);
    expect(inventarKennzahlen(zeilen).artikel).toBe(2);
    // L'inventaire vide ne casse rien (A5, le bord « inventaire vide »).
    expect(lagerInventar([], [])).toEqual([]);
    expect(inventarKennzahlen([])).toEqual({ artikel: 0, draussen: 0, unterMindest: 0, wert: 0 });
  });
});
