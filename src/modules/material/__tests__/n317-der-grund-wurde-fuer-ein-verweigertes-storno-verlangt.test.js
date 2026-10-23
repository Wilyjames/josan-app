// ============================================================
//  n°317 — LE MOTIF ÉTAIT EXIGÉ POUR UN GESTE QUE LA PORTE ALLAIT REFUSER.
//
//  D'OÙ ÇA VIENT : la file `RETEST-QUEUE` l.178 (`P3`), ouverte pendant le
//  n°314 et laissée non tranchée. Depuis le n°314 la boîte du `↩ Storno`
//  d'une ligne dont TOUT est rentré annonce honnêtement « SH2 Scheibe ·
//  **0/4** · T10-BAU-CONFIRM » — le nombre dit vrai. Mais le bouton existait
//  encore, la boîte s'ouvrait encore, le motif restait `Pflicht`, et le refus
//  tombait APRÈS : « Nichts mehr draußen — bereits zurückgebucht »
//  (`repository.js` l. ~584).
//
//  MESURÉ À L'ÉCRAN LE 21.08, PROFIL Administrator, chunk `index-DFwMJiC4.js` :
//  le Journal portait **39** boutons `↩ Storno`. La section « RÜCKGABEN
//  OFFEN (2) » du même écran — qui liste EXACTEMENT les couples
//  (article, chantier) dont `artikelStand().jeBaustelle` est positif —
//  n'en nommait que **deux** : `P-TEST40-Kegel/T12-C` (3 draußen) et
//  `P-TEST40-Kegel/T12-A` (1 draußen), soit **18** boutons vivants.
//  Les **21** autres étaient morts : `SH2 Scheibe` sur `P-TEST13-BAU` (5),
//  `T10-BAU-CONFIRM` (4) et `T11-BAU-NACHTRAG` (1), `P-TEST40-Kegel` sur
//  `T12-B` (7), `T6-BAU-AUSFALL` (3) et `T8-BAU-KASKADE` (1).
//  **54 % des boutons de cet écran demandaient une phrase pour rien.**
//
//  CE N'EST PAS UNE PERTE, ET C'EST POUR CELA QUE C'EST `P3` : rien n'est
//  écrit, rien n'est booké, le refus est motivé. C'est du temps volé, et un
//  refus qui arrive trop tard pour servir à quelque chose.
//
//  FAMILLE (i) — UNE PORTE DE TROP, PRISE DANS L'AUTRE SENS : la règle est
//  juste et la porte la tient ; ce qui manque, c'est de la LIRE à l'endroit
//  où l'utilisateur paie encore quelque chose (sa phrase). Le fait est connu
//  AVANT la question — `rueck` est calculé deux lignes plus haut, à la
//  seconde du clic.
//
//  LE SOLL N'EST PAS RECOPIÉ DE L'IMPLÉMENTATION CORRIGÉE. Il vient :
//   · de la règle que ce FICHIER s'était DÉJÀ donnée au n°261, mot pour mot :
//     « le refus « rien à storner » vient AVANT la question : on ne fait pas
//     taper un motif pour un geste qui ne se produira pas » (Storno de
//     POSITION, `MaterialVerfolgung.jsx` l. ~305) ;
//   · de la porte elle-même, qui EST l'autorité : l'écran doit refuser
//     EXACTEMENT là où elle refuse — pas plus tôt (on masquerait un geste
//     légitime), pas plus tard (on ferait taper un motif pour rien). Ce
//     banc ne compare donc pas le code à lui-même : il APPELLE la vraie
//     porte sur chaque pièce du décor et exige l'ACCORD des deux verdicts ;
//   · de la décision de campagne du 09.08 « un refus exige son motif » —
//     d'où un toast qui dit POURQUOI, et non un bouton qui disparaît.
//
//  POURQUOI PAS LE BOUTON MASQUÉ (branche (b) de la l.178, celle du n°311).
//  Trois raisons mesurées, aucune esthétique :
//   ① `rueck` lit le stand de la POSITION : il remonte dès qu'une autre
//      Ausgabe repart sur le même chantier. Un prédicat de rendu est vieux
//      d'un rendu — ce fichier l'écrit déjà noir sur blanc pour le
//      Fehlschlag (« relu À LA SECONDE DU CLIC, pas au rendu ») ;
//   ② masquer d'un coup 21 boutons sur 39 est exactement ce que le n°311 a
//      appris à ne pas faire sans avoir mesuré qui les portait ;
//   ③ un bouton absent n'apprend rien ; le mot de la porte, lui, dit que le
//      matériel est DÉJÀ rentré — ce qui est l'information utile.
//
//  BALAYAGE DE FAMILLE — le motif structurel est « une boîte à motif
//  OBLIGATOIRE ouverte sans condition devant une porte qui refuse sur un
//  PLAFOND de quantité ». Recensé dans tout `src/` (28 boîtes `pflicht:true`),
//  quatre portent un plafond, toutes dans ce module :
//   ① `MaterialVerfolgung.jsx` Storno de LIGNE    → plafond
//      `Math.min(menge, artikelStand().jeBaustelle)`             DÉFAUT
//   ② `MaterialVerfolgung.jsx` Fehlschlag         → plafond
//      `uebergabeUnterwegsMenge`                                 DÉFAUT
//      (le bouton est masqué au rendu depuis le n°311, mais la valeur relue
//       au clic peut être tombée à zéro entre-temps : même forme, fenêtre
//       plus étroite. Corrigé dans le même commit.)
//   ③ `MaterialVerfolgung.jsx` Storno de POSITION → DÉJÀ CORRECT (n°261)
//   ④ `journalLoeschen` / `journalLeeren`         → HORS FAMILLE, vérifié :
//      `bewegungLoeschen` (repository l. ~301) ne refuse JAMAIS, il n'a pas
//      de plafond. Une boîte dont la porte ne refuse pas n'a rien à anticiper.
//
//  TROIS ÉTAGES :
//   UNIT   — la règle par la surface exportée de `material/logic.js` : quel
//            plafond, pour quel geste, et sur quel décor il vaut zéro. Plus
//            le RECENSEMENT de l'écran, refait au calcul : « RÜCKGABEN
//            OFFEN » et les boutons vivants sont la MÊME liste.
//   ÉCRAN  — la source porte le refus AVANT la boîte, dans les deux gestes,
//            et n'a PAS masqué les boutons.
//   KETTE  — les VRAIES portes du repository, dans les deux sens :
//            · le verdict de l'écran et celui de la porte sont ÉGAUX sur
//              chaque pièce du décor (c'est l'assertion centrale) ;
//            · AMONT le vrai geste du comptoir (`bewegungBuchen`) fait
//              basculer le verdict, dans un sens comme dans l'autre, sans
//              qu'aucune ligne d'écran soit retouchée ;
//            · le geste légitime, lui, passe encore et booke.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, expect, it, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import {
  artikelStand, mengeZahl, normName, uebergabeUnterwegsMenge, uebergabeNochUnterwegs,
  offeneRueckgaben,
} from "../logic.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";
import { _resetDemo as resetNotifications } from "../../notifications/repository.js";
import I18N_AUTO from "../../../i18n.auto.js";

const VERFOLGUNG = readFileSync(new URL("../components/MaterialVerfolgung.jsx", import.meta.url), "utf8");

const ART = { id: "mat-n317-kegel", name: "P-N317-Kegel", bestand: 12,
  kategorie: "signalmittel", standort: "Lager", einheit: "Stück" };

// Le décor, calqué sur le Journal de production du 21.08 — les deux natures
// mesurées y sont, et une troisième qui piège quiconque croirait que le
// plafond du Storno est « la part de CETTE remise » :
//   T-VIVANT  remise `depot` de 3, rien rentré        → 3 dehors   VIVANT
//   T-PART    remise `depot` de 4, 2 rentrées         → 2 dehors   VIVANT
//   T-LEER    sortie `direkt` de 4, 4 rentrées        → 0 dehors   MORT
//   T-PAAR    DEUX Ausgaben (2 + 2), 2 rentrées       → 2 dehors   VIVANT ×2
//             ⚠ les DEUX lignes restent vivantes : le plafond est celui de
//             la POSITION, pas de la remise. Le banc l'épingle exprès.
const B = {
  vivant_aus: { id: "b-vivant-aus", artikelId: ART.id, typ: "ausgabe", menge: 3,
    baustelle: "T-VIVANT", empfaenger: "Chris Tekoh", empfaengerId: "ma-chris",
    uebergabeArt: "depot", wer: "dispo@josan", ts: "2026-08-20T09:00:00.000Z" },
  part_aus: { id: "b-part-aus", artikelId: ART.id, typ: "ausgabe", menge: 4,
    baustelle: "T-PART", empfaenger: "Alex Nguefack", empfaengerId: "ma-alex",
    uebergabeArt: "depot", wer: "dispo@josan", ts: "2026-08-20T08:00:00.000Z" },
  part_ret: { id: "b-part-ret", artikelId: ART.id, typ: "rueckgabe", menge: 2,
    baustelle: "T-PART", wer: "dispo@josan", zustand: "einsatzbereit",
    ts: "2026-08-20T15:00:00.000Z" },
  leer_aus: { id: "b-leer-aus", artikelId: ART.id, typ: "ausgabe", menge: 4,
    baustelle: "T-LEER", empfaenger: "Dorian Hellmann", empfaengerId: "ma-dorian",
    uebergabeArt: "direkt", wer: "dispo@josan", ts: "2026-08-20T10:00:00.000Z" },
  leer_ret: { id: "b-leer-ret", artikelId: ART.id, typ: "rueckgabe", menge: 4,
    baustelle: "T-LEER", wer: "dispo@josan", zustand: "einsatzbereit",
    ts: "2026-08-20T16:00:00.000Z" },
  paar_a: { id: "b-paar-a", artikelId: ART.id, typ: "ausgabe", menge: 2,
    baustelle: "T-PAAR", empfaenger: "Azem Alija", empfaengerId: "ma-azem",
    uebergabeArt: "direkt", wer: "dispo@josan", ts: "2026-08-20T11:00:00.000Z" },
  paar_b: { id: "b-paar-b", artikelId: ART.id, typ: "ausgabe", menge: 2,
    baustelle: "T-PAAR", empfaenger: "Yasar Yaman", empfaengerId: "ma-yasar",
    uebergabeArt: "direkt", wer: "dispo@josan", ts: "2026-08-20T12:00:00.000Z" },
  paar_ret: { id: "b-paar-ret", artikelId: ART.id, typ: "rueckgabe", menge: 2,
    baustelle: "T-PAAR", wer: "dispo@josan", zustand: "einsatzbereit",
    ts: "2026-08-20T17:00:00.000Z" },
};
const ALLE = Object.values(B);
const AUSGABEN = ALLE.filter((b) => b.typ === "ausgabe");

// ------------------------------------------------------------------
//  LA RÈGLE, ÉCRITE ICI ET NON RECOPIÉE DE L'ÉCRAN.
//  « On ne fait pas taper un motif pour un geste qui ne se produira pas »
//  (n°261, ce fichier). Donc : le geste est OFFERT si et seulement si la
//  porte l'accepterait ; et la porte de chaque geste a son propre plafond.
// ------------------------------------------------------------------
const plafondStorno = (bew, bewegungen) => {
  const stand = artikelStand(ART, bewegungen);
  const k = Object.keys(stand.jeBaustelle).find((x) => normName(x) === normName(bew.baustelle));
  return Math.min(mengeZahl(bew.menge), k ? stand.jeBaustelle[k] : 0);
};
const plafondFehlschlag = (bew, bewegungen) => uebergabeUnterwegsMenge(bew, bewegungen);

// Le VERDICT DE L'ÉCRAN, tel que la règle l'exige — pas tel que le code
// l'écrit : « la boîte s'ouvre » ⇔ « le plafond est strictement positif ».
const ecranOuvreStorno = (bew, bewegungen) => plafondStorno(bew, bewegungen) > 0;
const ecranOuvreFehlschlag = (bew, bewegungen) => plafondFehlschlag(bew, bewegungen) > 0;

// Le VERDICT DE LA PORTE, mesuré en l'APPELANT — jamais relu dans son code.
// Le motif passé est volontairement NON VIDE : on veut savoir si la porte
// refuse pour le PLAFOND, c'est-à-dire pour une raison que l'écran connaît
// déjà avant de poser sa question.
const porteAccepteStorno = async (id) => {
  try { await materialRepository.ausgabeStornieren(id, "banc@josan", "P-N317 banc", { rolle: "material" }); return true; }
  catch (e) { return e.message; }
};
const porteAccepteFehlschlag = async (id) => {
  try { await materialRepository.fehlschlagVerbuchen(id, "banc@josan", "P-N317 banc"); return true; }
  catch (e) { return e.message; }
};

const invariant = (bewegungen) => {
  const st = artikelStand(ART, bewegungen);
  expect(Math.round((st.imLager + st.draussen) * 100) / 100).toBe(ART.bestand);
  return st;
};

const decor = () => ({ inventar: [{ ...ART }], bewegungen: ALLE.map((b) => ({ ...b })),
  rueckgaben: [], vorschlagEntscheidungen: {}, audit: [] });

describe("n°317 · UNIT — quel geste est offert, et sur quel plafond", () => {
  it("① le sol du décor : 7 dehors sur trois chantiers, T-LEER n'y est plus", () => {
    const st = artikelStand(ART, ALLE);
    expect(st.jeBaustelle).toEqual({ "T-VIVANT": 3, "T-PART": 2, "T-PAAR": 2 });
    expect(st.draussen).toBe(7);
    // `jeBaustelle` n'accueille QUE le positif (`logic.js` l. ~699) : un
    // chantier soldé disparaît de la carte. C'est ce qui rend le
    // recensement d'écran possible sans rien calculer à la main.
    expect(Object.keys(st.jeBaustelle)).not.toContain("T-LEER");
  });

  it("② LE DÉFAUT : sur T-LEER le plafond du Storno vaut ZÉRO — la boîte ne doit pas s'ouvrir", () => {
    expect(plafondStorno(B.leer_aus, ALLE)).toBe(0);
    expect(mengeZahl(B.leer_aus.menge)).toBe(4);   // l'écriture dit 4, la boîte annonçait « 0/4 »
    expect(ecranOuvreStorno(B.leer_aus, ALLE)).toBe(false);
  });

  it("③ CONTRE-ÉPREUVE — sur T-VIVANT et T-PART le geste reste OFFERT", () => {
    expect(plafondStorno(B.vivant_aus, ALLE)).toBe(3);
    expect(plafondStorno(B.part_aus, ALLE)).toBe(2);
    expect(ecranOuvreStorno(B.vivant_aus, ALLE)).toBe(true);
    expect(ecranOuvreStorno(B.part_aus, ALLE)).toBe(true);
  });

  it("④ LE PIÈGE NOMMÉ : le plafond est celui de la POSITION, pas de la remise", () => {
    // `b-paar-a` a été intégralement compensée par le retour de 2 — pourtant
    // le Storno lui reste offert, parce que `b-paar-b` tient encore 2 pièces
    // dehors sur le MÊME chantier. Ce n'est pas un oubli du garde : c'est
    // exactement ce que la porte fera (`Math.min(menge, draussen)` sur le
    // stand du chantier). Le banc l'épingle pour que personne ne « corrige »
    // plus tard le garde vers une part par remise sans changer la porte.
    expect(plafondStorno(B.paar_a, ALLE)).toBe(2);
    expect(plafondStorno(B.paar_b, ALLE)).toBe(2);
    expect(ecranOuvreStorno(B.paar_a, ALLE)).toBe(true);
  });

  it("⑤ le Fehlschlag a son PROPRE plafond — deux gestes, deux autorités", () => {
    // Une sortie `direkt` n'a jamais rien « en route » : le Fehlschlag est
    // fermé sur T-PAAR alors que le Storno y est ouvert.
    expect(plafondFehlschlag(B.paar_b, ALLE)).toBe(0);
    expect(plafondStorno(B.paar_b, ALLE)).toBe(2);
    // Et l'inverse existe aussi : sur T-PART la remise tient encore 2.
    expect(plafondFehlschlag(B.part_aus, ALLE)).toBe(2);
    expect(uebergabeNochUnterwegs(B.part_aus, ALLE)).toBe(true);
  });

  it("⑥ LE RECENSEMENT DE L'ÉCRAN, REFAIT : « RÜCKGABEN OFFEN » = les boutons vivants", () => {
    // C'est la mesure du 21.08 rejouée au banc. La section « RÜCKGABEN
    // OFFEN » de cet écran liste `offeneRueckgaben`, qui itère le MÊME
    // `jeBaustelle` que le plafond du Storno. Donc : une ligne du Journal
    // porte un Storno vivant SI ET SEULEMENT SI son couple
    // (article, chantier) figure dans cette section. C'est ce qui a permis
    // de compter 18 vivants sur 39 sans ouvrir 39 boîtes.
    const offen = offeneRueckgaben([ART], ALLE, [], new Date("2026-08-21T12:00:00.000Z"), []);
    const couplesOffen = new Set(offen.map((o) => `${o.artikelId}|${normName(o.baustelle)}`));
    expect(couplesOffen.size).toBe(3);
    for (const a of AUSGABEN) {
      const dansLaSection = couplesOffen.has(`${a.artikelId}|${normName(a.baustelle)}`);
      expect([a.id, dansLaSection]).toEqual([a.id, ecranOuvreStorno(a, ALLE)]);
    }
    // 4 Ausgaben, 1 morte : la proportion mesurée en production (21/39) a la
    // même cause, pas la même échelle.
    expect(AUSGABEN.filter((a) => !ecranOuvreStorno(a, ALLE)).map((a) => a.id)).toEqual(["b-leer-aus"]);
  });
});

describe("n°317 · ÉCRAN — le refus est écrit AVANT la boîte, et le bouton reste", () => {
  it("⑦ le Storno de ligne refuse avant `frage`, avec le mot de la porte", () => {
    const i = VERFOLGUNG.indexOf('const rueck=Math.min(gesamt, k?stand.jeBaustelle[k]:0);');
    // 04.09.2026 (règle 1 de Wilfrid : « avant un acte, on demande si la
    // personne est sûre ») — le titre de cette boîte était « Grund des
    // Stornos? », qui réclamait un motif sans jamais POSER de question
    // (audit A2-34). Il demande maintenant la confirmation et nomme l'acte.
    // Ce que le n°317 garde est inchangé : le refus vient AVANT la boîte.
    const j = VERFOLGUNG.indexOf('titel:tt("Diese Ausgabe wirklich stornieren?")');
    expect(i).toBeGreaterThan(-1);
    expect(j).toBeGreaterThan(i);
    const entreDeux = VERFOLGUNG.slice(i, j);
    expect(entreDeux).toContain('if(!(rueck>0))return');
    expect(entreDeux).toContain('tt("Nichts mehr draußen — bereits zurückgebucht")');
  });

  it("⑧ le Fehlschlag aussi — même forme, même ordre (balayage de famille)", () => {
    const i = VERFOLGUNG.indexOf('const draussen=uebergabeUnterwegsMenge(b, bewegungen);');
    const j = VERFOLGUNG.indexOf('titel:tt("Warum ist die Ausgabe nicht angekommen?")');
    expect(i).toBeGreaterThan(-1);
    expect(j).toBeGreaterThan(i);
    const entreDeux = VERFOLGUNG.slice(i, j);
    expect(entreDeux).toContain('if(!(draussen>0))return');
    expect(entreDeux).toContain('tt("Das Material dieser Übergabe ist bereits zurück im Lager — nichts zurückzubuchen")');
  });

  it("⑨ AUCUN BOUTON N'A ÉTÉ MASQUÉ — la condition de rendu du Storno n'a pas bougé", () => {
    // La branche (b) de la l.178 a été écartée : si elle avait été prise, on
    // trouverait `rueck`/`stand` dans la condition de rendu. La condition
    // reste celle des droits et de l'état de la ligne — rien de quantitatif.
    expect(VERFOLGUNG).toContain('{(admin || darfStorno) && b.typ === "ausgabe" && !b.storniert &&');
    expect(VERFOLGUNG).not.toMatch(/\(admin \|\| darfStorno\) && b\.typ === "ausgabe" && !b\.storniert && [^\n]*jeBaustelle/);
    // Et le Fehlschlag garde le masque que le n°311 lui a donné : le garde
    // neuf s'AJOUTE, il ne remplace pas.
    expect(VERFOLGUNG).toContain("{uebergabeNochUnterwegs(b, bewegungen) &&");
  });

  it("⑩ le précédent du n°261 est intact — on n'a pas déplacé la règle, on l'a étendue", () => {
    expect(VERFOLGUNG).toContain('if (!reich.ausgaben.length) return toast && toast(tt("Keine offene Ausgabe zu dieser Position."), "warn");');
    expect(VERFOLGUNG).toContain("on ne fait pas");
  });

  it("⑪ I18N — les deux phrases neuves existent dans les six langues", () => {
    const cles = ["Nichts mehr draußen — bereits zurückgebucht",
      "Das Material dieser Übergabe ist bereits zurück im Lager — nichts zurückzubuchen"];
    // `de` est la langue SOURCE : la clé EST le texte allemand.
    for (const cle of cles) {
      for (const lang of ["fr", "en", "tr", "pl", "ro"]) {
        expect([cle.slice(0, 12), lang, typeof (I18N_AUTO[lang] || {})[cle]]).toEqual([cle.slice(0, 12), lang, "string"]);
        expect([cle.slice(0, 12), lang, ((I18N_AUTO[lang] || {})[cle] || "").length > 15])
          .toEqual([cle.slice(0, 12), lang, true]);
      }
    }
  });
});

describe("n°317 · KETTE — l'écran et la VRAIE porte rendent le même verdict", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
    resetNotifications();
    MEM[MATERIAL_KEY] = decor();
  });

  it("⑫ L'ASSERTION CENTRALE — sur CHAQUE Ausgabe du décor, écran et porte s'accordent", async () => {
    // Une pièce à la fois, chacune sur un décor NEUF : la porte écrit quand
    // elle accepte, et une acceptation changerait le verdict des suivantes.
    for (const a of AUSGABEN) {
      MEM[MATERIAL_KEY] = decor();
      const bewegungen = MEM[MATERIAL_KEY].bewegungen;
      const attendu = ecranOuvreStorno(bewegungen.find((b) => b.id === a.id), bewegungen);
      const verdict = await porteAccepteStorno(a.id);
      expect([a.id, verdict === true]).toEqual([a.id, attendu]);
      if (verdict !== true) expect([a.id, verdict]).toEqual([a.id, "Nichts mehr draußen — bereits zurückgebucht"]);
    }
  });

  it("⑬ LE MOT EST LE MÊME DES DEUX CÔTÉS — l'écran ne paraphrase pas la porte", async () => {
    MEM[MATERIAL_KEY] = decor();
    const refus = await porteAccepteStorno("b-leer-aus");
    // Ce que la porte dit, l'écran le dit maintenant AVANT la question :
    // le banc lit la chaîne dans la source, pas une variable partagée —
    // une seule règle, deux lecteurs, et la preuve qu'ils citent le même mot.
    expect(refus).toBe("Nichts mehr draußen — bereits zurückgebucht");
    expect(VERFOLGUNG).toContain(`tt("${refus}")`);
  });

  it("⑭ le Fehlschlag : même accord, avec son propre mot", async () => {
    MEM[MATERIAL_KEY] = decor();
    const bewegungen = MEM[MATERIAL_KEY].bewegungen;
    // `b-paar-b` est une sortie `direkt` : rien « en route », l'écran ferme.
    expect(ecranOuvreFehlschlag(bewegungen.find((b) => b.id === "b-paar-b"), bewegungen)).toBe(false);
    const refus = await porteAccepteFehlschlag("b-paar-b");
    expect(refus).toBe("Das Material dieser Übergabe ist bereits zurück im Lager — nichts zurückzubuchen");
    expect(VERFOLGUNG).toContain(`tt("${refus}")`);
    // …et la contre-épreuve : sur T-PART la remise tient encore 2, ça passe.
    MEM[MATERIAL_KEY] = decor();
    const bew2 = MEM[MATERIAL_KEY].bewegungen;
    expect(ecranOuvreFehlschlag(bew2.find((b) => b.id === "b-part-aus"), bew2)).toBe(true);
    expect(await porteAccepteFehlschlag("b-part-aus")).toBe(true);
    expect(MEM[MATERIAL_KEY].bewegungen.find((b) => b.fehlschlagVon === "b-part-aus").menge).toBe(2);
  });

  it("⑮ LE GESTE LÉGITIME PASSE ENCORE, ET BOOKE — le garde n'a rien fermé de vivant", async () => {
    const st0 = invariant(MEM[MATERIAL_KEY].bewegungen);
    expect(st0.imLager).toBe(5);
    const r = await materialRepository.ausgabeStornieren("b-vivant-aus", "banc@josan", "Baustelle storniert", { rolle: "material" });
    expect(r.rueck.menge).toBe(3);
    const st1 = invariant(MEM[MATERIAL_KEY].bewegungen);
    expect(st1.imLager).toBe(8);
    expect(st1.jeBaustelle["T-VIVANT"]).toBeUndefined();
    // La ligne reste lisible et marquée — le Storno documente, il n'efface pas.
    expect(MEM[MATERIAL_KEY].bewegungen.find((b) => b.id === "b-vivant-aus").storniert).toBe(true);
  });

  it("⑯ AMONT — le vrai geste du comptoir fait BASCULER le verdict, dans les deux sens", async () => {
    // (a) vivant → mort : les 3 dernières pièces de T-VIVANT rentrent par
    //     « Rückgabe erfassen ». L'écran ferme, la porte refuse, et personne
    //     n'a retouché une ligne d'écran.
    await materialRepository.bewegungBuchen({ artikelId: ART.id, typ: "rueckgabe",
      baustelle: "T-VIVANT", menge: 3, wer: "dispo@josan", zustand: "einsatzbereit" });
    let bew = MEM[MATERIAL_KEY].bewegungen;
    expect(ecranOuvreStorno(bew.find((b) => b.id === "b-vivant-aus"), bew)).toBe(false);
    expect(await porteAccepteStorno("b-vivant-aus")).toBe("Nichts mehr draußen — bereits zurückgebucht");

    // (b) mort → vivant : une NOUVELLE sortie repart sur T-LEER. Le Storno de
    //     l'ANCIENNE ligne redevient offert — c'est le plafond de la POSITION,
    //     et c'est précisément pourquoi masquer le bouton au rendu serait faux.
    MEM[MATERIAL_KEY] = decor();
    bew = MEM[MATERIAL_KEY].bewegungen;
    expect(ecranOuvreStorno(bew.find((b) => b.id === "b-leer-aus"), bew)).toBe(false);
    await materialRepository.bewegungBuchen({ artikelId: ART.id, typ: "ausgabe",
      baustelle: "T-LEER", menge: 2, empfaenger: "Azem Alija", empfaengerId: "ma-azem",
      uebergabeArt: "direkt", wer: "dispo@josan", zustand: "einsatzbereit" });
    bew = MEM[MATERIAL_KEY].bewegungen;
    expect(ecranOuvreStorno(bew.find((b) => b.id === "b-leer-aus"), bew)).toBe(true);
    expect(await porteAccepteStorno("b-leer-aus")).toBe(true);
    invariant(MEM[MATERIAL_KEY].bewegungen);
  });

  it("⑰ NO-REENTRY — le refus ne laisse AUCUNE trace, même répété", async () => {
    const avant = JSON.stringify(MEM[MATERIAL_KEY]);
    for (let n = 0; n < 3; n += 1) {
      expect(await porteAccepteStorno("b-leer-aus")).toBe("Nichts mehr draußen — bereits zurückgebucht");
    }
    // Ni mouvement, ni audit, ni ligne marquée : un refus n'écrit rien.
    expect(JSON.stringify(MEM[MATERIAL_KEY])).toBe(avant);
    invariant(MEM[MATERIAL_KEY].bewegungen);
  });

  it("⑱ MATERIAL — le sol est rendu : stock0 + entrées − sorties + retours = stock1", () => {
    // Aucun geste n'a abouti dans ce cas : le décor doit valoir son sol au
    // centime près, et la somme Lager + dehors rester l'inventaire.
    const st = invariant(MEM[MATERIAL_KEY].bewegungen);
    expect(st.imLager).toBe(5);
    expect(st.draussen).toBe(7);
  });
});
