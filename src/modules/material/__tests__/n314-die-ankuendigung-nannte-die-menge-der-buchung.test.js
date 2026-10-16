// ============================================================
//  n°314 — LA BOÎTE ANNONÇAIT L'IDENTITÉ DE L'ÉCRITURE, PAS CE QUI RENTRE.
//
//  D'OÙ ÇA VIENT : la file `RETEST-QUEUE` l.174 (`P3`), ouverte pendant le
//  différentiel du n°312 et laissée non tranchée. Sur un décor où **2**
//  pièces seulement restent dehors pour une remise de **4**, le clic sur
//  `⚠ Nicht angekommen` ouvrait une boîte dont l'en-tête disait
//  « SH2 Scheibe · **4** · P-TEST13-BAU » et dont le corps disait
//  « Das Material wird ins Lager **zurückgebucht** ».
//
//  CE QUI EST EN CAUSE EST L'ANNONCE, PAS LE CALCUL. Le geste, lui, est
//  juste depuis le n°312 : il booke 2, et la ligne de journal NOMME l'écart
//  (« nur 2 von 4 noch draußen »). Le `4` est l'identité de l'Ausgabe — il
//  est exact — mais accolé à « le matériel est rebooké au Lager » il se lit
//  comme la quantité qui rentre. Un magasinier qui attend 4 pièces en
//  compte 2. Aucun matériel n'est perdu, le stock final est juste au chiffre
//  près : c'est pour cela que c'est `P3` et non `P1`.
//
//  FAMILLE (ii) — UNE VALEUR QUE PERSONNE NE LIT. Ce n'est pas la règle qui
//  manque : le nombre exact est connu AVANT le clic. Deux consommateurs le
//  lisent déjà — la porte, qui plafonne, et la carte du salarié (n°312), qui
//  affiche `2` sur ce même décor. Seule la boîte de confirmation l'ignorait.
//
//  LE SOLL N'EST PAS RECOPIÉ DE L'IMPLÉMENTATION CORRIGÉE. Il vient :
//   · de la règle que ce FICHIER s'était DÉJÀ donnée au n°261 — le Storno de
//     position calcule sa portée AVANT le geste (`stornoReichweite`) et
//     l'écrit dans la boîte, remise par remise : « LA PORTÉE SE DIT AVANT LE
//     GESTE, PAS APRÈS » ;
//   · de la doctrine du n°312 — « l'écart est NOMMÉ, jamais plafonné en
//     silence » — appliquée AVANT le geste et non seulement après ;
//   · de l'invariant MATERIAL de la campagne : ce qu'une phrase promet de
//     rendre au Lager doit être ce que le stock reçoit.
//  Rien de tout cela n'invente une règle de métier : aucune quantité, aucun
//  droit, aucun euro ne change. Seule la phrase change, pour dire vrai.
//
//  BALAYAGE DE FAMILLE — le motif structurel est « une boîte qui PROMET un
//  retour et annonce `b.menge` alors que la porte plafonne ». Trois sites :
//   ① `MaterialVerfolgung.jsx` boîte du Fehlschlag  → plafond
//      `uebergabeUnterwegsMenge`                                  DÉFAUT
//   ② `MaterialVerfolgung.jsx` boîte du Storno de ligne → plafond
//      `Math.min(menge, artikelStand().jeBaustelle)`              DÉFAUT
//   ③ `MaterialVerfolgung.jsx` boîte du Storno de POSITION → annonce déjà
//      `stornoReichweite().menge`                        DÉJÀ CORRECT (n°261)
//  Écarté après vérification : `MaterialMaBereich.jsx` affiche `draussen`
//  depuis le n°312, et `ereignisse.js` ne parle que d'un fait déjà écrit.
//
//  DEUX ÉTAGES :
//   UNIT  — la règle par la surface exportée de `material/logic.js` : le
//           nombre à annoncer, pour chacun des deux gestes, et la condition
//           exacte qui oblige à nommer l'écart.
//   KETTE — les VRAIS modules voisins, dans les DEUX sens :
//           · AVAL   les DEUX portes du repository (`fehlschlagVerbuchen`,
//             `ausgabeStornieren`) bookent EXACTEMENT le nombre annoncé ;
//           · AMONT  le vrai geste du comptoir (`bewegungBuchen`) change le
//             décor, et l'annonce suit sans qu'on la retouche ;
//           · l'écran (`MaterialVerfolgung.jsx`) lit ces mêmes autorités et
//             n'imprime plus la quantité de l'écriture d'origine.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, expect, it, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import {
  artikelStand, mengeZahl, normName, uebergabeUnterwegsMenge, uebergabeNochUnterwegs,
} from "../logic.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";
import { _resetDemo as resetNotifications } from "../../notifications/repository.js";
import I18N_AUTO from "../../../i18n.auto.js";

const VERFOLGUNG = readFileSync(new URL("../components/MaterialVerfolgung.jsx", import.meta.url), "utf8");

const ART = { id: "mat-n314-scheibe", name: "P-N314-Scheibe", bestand: 10,
  kategorie: "signalmittel", standort: "Lager", einheit: "Stück" };

// Le décor, calqué sur la production du 21.08 :
//   T-PART   remise `depot` de 4, 2 déjà rentrées au comptoir → 2 dehors
//   T-VOLL   remise `depot` de 3, rien rentré                 → 3 dehors
//   T-DIREKT sortie `direkt` de 4, 3 déjà rentrées            → 1 dehors
const B = {
  part_aus: { id: "b-part-aus", artikelId: ART.id, typ: "ausgabe", menge: 4,
    baustelle: "T-PART", empfaenger: "Alex Nguefack", empfaengerId: "ma-alex",
    uebergabeArt: "depot", wer: "dispo@josan", ts: "2026-08-20T08:00:00.000Z" },
  part_ret: { id: "b-part-ret", artikelId: ART.id, typ: "rueckgabe", menge: 2,
    baustelle: "T-PART", wer: "dispo@josan", zustand: "einsatzbereit",
    ts: "2026-08-20T15:00:00.000Z" },
  voll_aus: { id: "b-voll-aus", artikelId: ART.id, typ: "ausgabe", menge: 3,
    baustelle: "T-VOLL", empfaenger: "Chris Tekoh", empfaengerId: "ma-chris",
    uebergabeArt: "depot", wer: "dispo@josan", ts: "2026-08-20T09:00:00.000Z" },
  direkt_aus: { id: "b-direkt-aus", artikelId: ART.id, typ: "ausgabe", menge: 4,
    baustelle: "T-DIREKT", empfaenger: "Chris Tekoh", empfaengerId: "ma-chris",
    uebergabeArt: "direkt", wer: "dispo@josan", ts: "2026-08-20T10:00:00.000Z" },
  direkt_ret: { id: "b-direkt-ret", artikelId: ART.id, typ: "rueckgabe", menge: 3,
    baustelle: "T-DIREKT", wer: "dispo@josan", zustand: "einsatzbereit",
    ts: "2026-08-20T16:00:00.000Z" },
};
const ALLE = Object.values(B);

// ------------------------------------------------------------------
//  LA RÈGLE, ÉCRITE ICI ET NON RECOPIÉE DE L'ÉCRAN.
//  « Ce qu'une boîte promet de rendre au Lager est ce que la porte va
//    booker » — donc le nombre annoncé EST le plafond de la porte, et
//    l'écart avec l'écriture d'origine doit être nommé quand il existe.
//  Le plafond n'est pas le même pour les deux gestes : le Fehlschlag ne
//  rend que la part de CETTE remise ; le Storno de ligne rend ce que la
//  POSITION a encore dehors, borné par l'écriture (repository l. ~583).
// ------------------------------------------------------------------
const annonceFehlschlag = (bew, bewegungen) => uebergabeUnterwegsMenge(bew, bewegungen);
const annonceStorno = (bew, bewegungen) => {
  const stand = artikelStand(ART, bewegungen);
  const k = Object.keys(stand.jeBaustelle).find((x) => normName(x) === normName(bew.baustelle));
  return Math.min(mengeZahl(bew.menge), k ? stand.jeBaustelle[k] : 0);
};
// L'écart se NOMME quand il en reste une part. À ZÉRO il n'y a plus de
// « partie encore dehors » : le nombre `0/n` dit déjà tout, et une phrase
// qui parlerait d'une partie restante serait fausse (mesuré à l'écran le
// 21.08 en français : « 0/4 » + « une partie seulement est encore dehors »).
const luecke = (annonce, bew) => annonce > 0 && annonce < mengeZahl(bew.menge);

const invariant = (bewegungen) => {
  const st = artikelStand(ART, bewegungen);
  expect(Math.round((st.imLager + st.draussen) * 100) / 100).toBe(ART.bestand);
  return st;
};

describe("n°314 · UNIT — le nombre à annoncer est celui que la porte bookera", () => {
  it("① Fehlschlag : 2 sur une remise de 4 — jamais 4, et l'écart est à nommer", () => {
    expect(annonceFehlschlag(B.part_aus, ALLE)).toBe(2);
    expect(mengeZahl(B.part_aus.menge)).toBe(4);
    expect(luecke(annonceFehlschlag(B.part_aus, ALLE), B.part_aus)).toBe(true);
  });

  it("② CONTRE-ÉPREUVE « tout est encore dehors » — l'annonce vaut l'écriture, rien à nommer", () => {
    expect(annonceFehlschlag(B.voll_aus, ALLE)).toBe(3);
    expect(mengeZahl(B.voll_aus.menge)).toBe(3);
    expect(luecke(annonceFehlschlag(B.voll_aus, ALLE), B.voll_aus)).toBe(false);
  });

  it("③ CONTRE-ÉPREUVE « rien dehors » — le bouton n'existe plus depuis le n°311", () => {
    const rentre = [...ALLE, { id: "b-voll-ret", artikelId: ART.id, typ: "rueckgabe",
      menge: 3, baustelle: "T-VOLL", wer: "dispo@josan", ts: "2026-08-20T18:00:00.000Z" }];
    expect(annonceFehlschlag(B.voll_aus, rentre)).toBe(0);
    expect(uebergabeNochUnterwegs(B.voll_aus, rentre)).toBe(false);
  });

  it("④ Storno de ligne : le plafond est celui de la POSITION, borné par l'écriture", () => {
    // T-DIREKT : sortie de 4, 3 rentrées → 1 seule reviendra.
    expect(annonceStorno(B.direkt_aus, ALLE)).toBe(1);
    expect(luecke(annonceStorno(B.direkt_aus, ALLE), B.direkt_aus)).toBe(true);
    // T-VOLL : rien n'est rentré → l'annonce vaut l'écriture.
    expect(annonceStorno(B.voll_aus, ALLE)).toBe(3);
    expect(luecke(annonceStorno(B.voll_aus, ALLE), B.voll_aus)).toBe(false);
  });

  it("④bis À ZÉRO, le nombre suffit — aucune phrase ne parle d'une part restante", () => {
    // Une Ausgabe dont TOUT est rentré : le Storno annoncera `0/4`, et la
    // porte refusera avec son propre motif. Dire « une partie seulement est
    // encore dehors » serait faux — il n'en reste aucune.
    const vide = { ...B.direkt_aus, id: "b-vide-aus", baustelle: "T-VIDE" };
    const rentre = [...ALLE, vide, { id: "b-vide-ret", artikelId: ART.id, typ: "rueckgabe",
      menge: 4, baustelle: "T-VIDE", wer: "dispo@josan", ts: "2026-08-20T19:00:00.000Z" }];
    expect(annonceStorno(vide, rentre)).toBe(0);
    expect(luecke(annonceStorno(vide, rentre), vide)).toBe(false);
  });

  it("⑤ les deux plafonds sont DISTINCTS — un seul nombre pour les deux serait faux", () => {
    // Sur une sortie `direkt`, la part « encore en route » n'existe pas :
    // annoncer `uebergabeUnterwegsMenge` au Storno afficherait 0 alors que
    // le Storno rendra bien 1. Deux gestes, deux autorités, aucune confusion.
    expect(annonceFehlschlag(B.direkt_aus, ALLE)).toBe(0);
    expect(annonceStorno(B.direkt_aus, ALLE)).toBe(1);
  });
});

describe("n°314 · KETTE — les portes bookent EXACTEMENT ce qui a été annoncé", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
    resetNotifications();
    MEM[MATERIAL_KEY] = { inventar: [{ ...ART }], bewegungen: ALLE.map((b) => ({ ...b })),
      rueckgaben: [], vorschlagEntscheidungen: {}, audit: [] };
  });

  it("⑥ le sol : 6 dehors (2 + 3 + 1), 4 au Lager", () => {
    const st = invariant(MEM[MATERIAL_KEY].bewegungen);
    expect(st.draussen).toBe(6);
    expect(st.imLager).toBe(4);
    expect(st.jeBaustelle).toEqual({ "T-PART": 2, "T-VOLL": 3, "T-DIREKT": 1 });
  });

  it("⑦ AVAL porte 1 — le Fehlschlag booke le nombre ANNONCÉ (2), pas l'écriture (4)", async () => {
    const bewAvant = MEM[MATERIAL_KEY].bewegungen;
    const annonce = annonceFehlschlag(bewAvant.find((b) => b.id === "b-part-aus"), bewAvant);
    expect(annonce).toBe(2);
    await materialRepository.fehlschlagVerbuchen("b-part-aus", "dispo@josan", "Nie angekommen");
    const bew = MEM[MATERIAL_KEY].bewegungen;
    const rueck = bew.find((b) => b.fehlschlagVon === "b-part-aus");
    expect(rueck.menge).toBe(annonce);
    // et l'écart annoncé AVANT est le même que celui nommé APRÈS (n°312).
    expect(rueck.notiz).toMatch(/nur 2 von 4 noch draußen/);
    const st = invariant(bew);
    expect(st.imLager).toBe(6);
    expect(st.draussen).toBe(4);
  });

  it("⑧ AVAL porte 1, contre-épreuve — tout dehors : annonce = écriture = booking, sans écart", async () => {
    const bewAvant = MEM[MATERIAL_KEY].bewegungen;
    const annonce = annonceFehlschlag(bewAvant.find((b) => b.id === "b-voll-aus"), bewAvant);
    expect(annonce).toBe(3);
    await materialRepository.fehlschlagVerbuchen("b-voll-aus", "dispo@josan", "Nie angekommen");
    const bew = MEM[MATERIAL_KEY].bewegungen;
    const rueck = bew.find((b) => b.fehlschlagVon === "b-voll-aus");
    expect(rueck.menge).toBe(annonce);
    expect(rueck.notiz).toBe("Ausgabe fehlgeschlagen — Nie angekommen");
    expect(rueck.notiz).not.toMatch(/noch draußen/);
    invariant(bew);
  });

  it("⑨ AVAL porte 2 — le Storno de ligne booke lui aussi le nombre ANNONCÉ (1), pas 4", async () => {
    const bewAvant = MEM[MATERIAL_KEY].bewegungen;
    const annonce = annonceStorno(bewAvant.find((b) => b.id === "b-direkt-aus"), bewAvant);
    expect(annonce).toBe(1);
    const r = await materialRepository.ausgabeStornieren("b-direkt-aus", "dispo@josan", "Baustelle storniert", { rolle: "material" });
    expect(r.rueck.menge).toBe(annonce);
    const st = invariant(MEM[MATERIAL_KEY].bewegungen);
    expect(st.jeBaustelle["T-DIREKT"]).toBeUndefined();
    expect(st.imLager).toBe(5);
  });

  it("⑩ AVAL porte 2, contre-épreuve — rien rentré : annonce = écriture = booking", async () => {
    const bewAvant = MEM[MATERIAL_KEY].bewegungen;
    const annonce = annonceStorno(bewAvant.find((b) => b.id === "b-voll-aus"), bewAvant);
    expect(annonce).toBe(3);
    const r = await materialRepository.ausgabeStornieren("b-voll-aus", "dispo@josan", "Baustelle storniert", { rolle: "material" });
    expect(r.rueck.menge).toBe(annonce);
    invariant(MEM[MATERIAL_KEY].bewegungen);
  });

  it("⑪ AMONT — le VRAI geste du comptoir change le décor, et l'annonce suit toute seule", async () => {
    // « Rückgabe erfassen » au Lager : 1 pièce de T-VOLL rentre. L'annonce
    // passe de 3 à 2 sans qu'aucun code d'écran ne soit retouché…
    await materialRepository.bewegungBuchen({ artikelId: ART.id, typ: "rueckgabe",
      baustelle: "T-VOLL", menge: 1, wer: "dispo@josan", zustand: "einsatzbereit" });
    let bew = MEM[MATERIAL_KEY].bewegungen;
    const annonce = annonceFehlschlag(bew.find((b) => b.id === "b-voll-aus"), bew);
    expect(annonce).toBe(2);
    expect(luecke(annonce, B.voll_aus)).toBe(true);   // 2 sur 3 : l'écart apparaît
    // … et la porte booke ce nombre-là.
    await materialRepository.fehlschlagVerbuchen("b-voll-aus", "dispo@josan", "Rest nie angekommen");
    bew = MEM[MATERIAL_KEY].bewegungen;
    expect(bew.find((b) => b.fehlschlagVon === "b-voll-aus").menge).toBe(annonce);
    expect(invariant(bew).draussen).toBe(3);   // 2 sur T-PART + 1 sur T-DIREKT
  });

  it("⑫ NO-REENTRY — rejouer le geste ne rend rien de plus (idempotence métier)", async () => {
    await materialRepository.fehlschlagVerbuchen("b-part-aus", "dispo@josan", "Nie angekommen");
    const apres = artikelStand(ART, MEM[MATERIAL_KEY].bewegungen);
    await materialRepository.fehlschlagVerbuchen("b-part-aus", "dispo@josan", "Nie angekommen");
    expect(artikelStand(ART, MEM[MATERIAL_KEY].bewegungen)).toEqual(apres);
    expect(MEM[MATERIAL_KEY].bewegungen.filter((b) => b.fehlschlagVon === "b-part-aus")).toHaveLength(1);
  });

  it("⑬ ÉCRAN — les deux boîtes lisent les autorités, et n'impriment plus l'écriture d'origine", () => {
    // Le motif structurel du défaut : « · ${b.menge…} · » dans une boîte qui
    // promet un retour. Il ne doit plus rester AUCUNE occurrence.
    expect(VERFOLGUNG).not.toContain("· ${b.menge||\"\"} ·");
    // ① la boîte du Fehlschlag lit la part de la remise…
    expect(VERFOLGUNG).toContain("uebergabeUnterwegsMenge(b, bewegungen)");
    // ② … et celle du Storno de ligne recalcule le plafond de la porte,
    //    avec le MÊME calcul que `repository.js#ausgabeStornieren`.
    expect(VERFOLGUNG).toMatch(/Math\.min\(gesamt, k\?stand\.jeBaustelle\[k\]:0\)/);
    expect(VERFOLGUNG).toMatch(/artikelStand\(artById\.get\(b\.artikelId\), bewegungen\)/);
    // ⚠ la phrase de l'écart ne sort JAMAIS à zéro — dans les deux boîtes.
    expect(VERFOLGUNG).toContain("draussen>0&&draussen<gesamt?");
    expect(VERFOLGUNG).toContain("rueck>0&&rueck<gesamt?");
    // …sans casser le n°148 : les DEUX boîtes nomment toujours leur article
    // par la même expression littérale que ce banc-là surveille.
    expect((VERFOLGUNG.match(/text:`\$\{\(artById\.get\(b\.artikelId\)\|\|\{\}\)\.name\|\|b\.artikelId\}/g) || []))
      .toHaveLength(2);
    // ③ le Storno de POSITION n'a pas été touché — il annonçait déjà juste.
    expect(VERFOLGUNG).toContain("const offenJetzt = reich.menge;");
    expect(VERFOLGUNG).toContain("text: `${o.name} · ${offenJetzt} ${einheit} · ${o.baustelle}`");
  });

  it("⑭ I18N — la phrase neuve existe dans les six langues", () => {
    const cle = "Nur ein Teil ist noch draußen — nur diese Menge kehrt ins Lager zurück.";
    // `de` est la langue SOURCE : la clé EST le texte allemand.
    for (const lang of ["fr", "en", "tr", "pl", "ro"]) {
      expect([lang, typeof (I18N_AUTO[lang] || {})[cle]]).toEqual([lang, "string"]);
      expect([lang, ((I18N_AUTO[lang] || {})[cle] || "").length > 20]).toEqual([lang, true]);
    }
  });
});
