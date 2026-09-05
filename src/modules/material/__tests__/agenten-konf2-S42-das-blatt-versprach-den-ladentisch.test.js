// ============================================================
//  05.09.2026 · S42 — PASSAGE DE CONFIRMATION (correcteur, au banc)
//  « LA FEUILLE PROMETTAIT LE COMPTOIR, LA PORTE ÉCRIVAIT LE CHANTIER »
//
//  CE QUE LE MESUREUR A RENDU (2026-09-05-KONF2/S42.confirm.json, voie4,
//  ROUGE) : les deux lignes `repariert[]` de S42.fix.json portent toutes
//  deux sur la décision voll/teilweise/abgelehnt d'une remise PARTIELLE,
//  « un geste qui se prend EXCLUSIVEMENT dans MaterialAktionSheet, côté
//  EMPLOYÉ NOMMÉ, un écran de téléphone personnel » — donc hors de portée
//  du cadre de mesure, `ecran_manquant: true`, deux fois.
//
//  CE QUE LE CORRECTEUR A TROUVÉ EN CHERCHANT LA PORTE. La conclusion
//  « exclusivement le téléphone » est FAUSSE, et c'est une bonne nouvelle
//  pour la campagne : la MÊME écriture — le reliquat qui reste EN LITIGE
//  sur la Baustelle source au lieu de rentrer au Lager — est produite par
//  une SECONDE porte, `fehlschlagVerbuchen`, dont le bouton « ⚠ Nicht
//  angekommen » vit sur l'écran DISPO (MaterialVerfolgung, onglet Journal,
//  rôle Material), visible dès qu'une remise est encore sans réponse —
//  c'est-à-dire exactement sur le sol que voie5 a LAISSÉ derrière elle
//  (6 × P-ART-WESTE transférées de A vers B, non répondues). Le chemin
//  d'écran existait ; il n'a pas été cherché de ce côté-là.
//
//  ET EN Y ALLANT, LE DÉFAUT ÉTAIT LÀ. Les portes ont appris ce matin
//  qu'un transfert ne rend rien au comptoir. LES ÉCRANS N'ONT PAS SUIVI.
//  Quatre phrases de MaterialVerfolgung.jsx promettaient encore, mot pour
//  mot, le retour au Lager :
//    ① le titre du bouton « ⚠ Nicht angekommen » ;
//    ② la feuille de confirmation qu'il ouvre (« Das Material wird ins
//       Lager zurückgebucht. ») ;
//    ③ le toast après le clic (« Fehlschlag gebucht — Material zurück im
//       Lager ✓ ») ;
//    ④ les deux feuilles de ✎ Doch abgelehnt / ✎ Teilannahme.
//  Le magasinier lit « ins Lager », attend la marchandise au comptoir :
//  elle n'y arrivera jamais, et rien à l'écran ne lui dit où elle est.
//  C'est la forme d'erreur que S42 nomme depuis le début — le compte est
//  juste, la PHRASE est fausse.
//
//  LA CORRECTION, EN DEUX TEMPS.
//   · La résolution « d'où vient cette marchandise ? » vivait DANS le
//     repository, invisible aux écrans. Elle monte dans `logic.js`
//     (`transferQuelle`, exportée) : une seule autorité, que les portes ET
//     les feuilles lisent. Le repository l'IMPORTE désormais.
//   · Les quatre phrases ne sortent plus que pour une sortie DU LAGER, où
//     elles restent vraies (Bloc 21) et ne bougent pas d'une lettre. Pour
//     un transfert, la feuille nomme la Baustelle source et l'état réel
//     (« Ausgabe in Prüfung »).
//
//  AUCUNE PHRASE NEUVE : la vérité est composée de clefs DÉJÀ traduites
//  dans les six langues. Le garde `src/__tests__/i18n.coverage.test.js`
//  exige les cinq traductions de toute clef `tt()` neuve d'un `.jsx`, et
//  `src/i18n.auto.js` n'appartient pas au correcteur. ③ le mesure.
//
//  TROIS ÉTAGES :
//   UNIT   — la nouvelle autorité, par sa surface exportée.
//   SOURCE — l'écran, lu tel qu'il est écrit : le dépôt n'a ni jsdom ni
//            testing-library (même méthode que n°303, n°297, n°301).
//   KETTE  — les VRAIES portes sur le VRAI magasin : ce que le door écrit
//            et ce que la feuille annonce sont LE MÊME NOM.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";
import { _resetDemo as resetNotifications } from "../../notifications/repository.js";
import { artikelStand, transferQuelle } from "../logic.js";
import auto from "../../../i18n.auto.js";

const SCHIRM = readFileSync(
  new URL("../components/MaterialVerfolgung.jsx", import.meta.url), "utf8");
const TELEFON = readFileSync(
  new URL("../components/MaterialMaBereich.jsx", import.meta.url), "utf8");
const REPO = readFileSync(new URL("../repository.js", import.meta.url), "utf8");

const ID = "p-s42k2-weste";
const A = "P-S41-BAHNHOF-NORD";
const B = "P-S41-BRUECKE-SUED";
const KOWALSKI = "Tomasz Kowalski";
const YILMAZ = "Emre Yılmaz";
const SPRACHEN = ["fr", "en", "tr", "pl", "ro"];

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  resetNotifications();
  MEM[MATERIAL_KEY] = {
    inventar: [{ id: ID, name: "P-ART-WESTE", kategorie: "psa", einheit: "Stück",
      bestand: 24, mindest: 10, preis: 18.9, qrAnzahl: 0 }],
    bewegungen: [], rueckgaben: [], audit: [], vorschlagEntscheidungen: {},
  };
});

const state = () => MEM[MATERIAL_KEY];
const art = () => state().inventar.find((a) => a.id === ID);
const bew = () => state().bewegungen;
const stand = () => artikelStand(art(), bew());
const zeile = (id) => bew().find((b) => b.id === id);
const strittigeZeile = () => bew().find((b) => b.quelle === "transfer_strittig");

/** Le sol que voie5 a laissé : 6 gilets dehors sur A au nom de Kowalski,
 *  transférés vers B pour Yılmaz — et personne n'a encore répondu. */
async function derRegenBisZumTransfer() {
  await materialRepository.bewegungBuchen({ artikelId: ID, typ: "ausgabe", baustelle: A,
    menge: 6, wer: "Nadja Ritter", empfaenger: KOWALSKI, empfaengerId: "p-ma-kowalski",
    uebergabeArt: "direkt" });
  return materialRepository.transferBuchen({ artikelId: ID, vonBaustelle: A,
    nachBaustelle: B, menge: 6, wer: "Rolf Zeidler", grund: "Verlegung Regen KW37",
    empfaenger: YILMAZ, empfaengerId: "p-ma-yilmaz", zustand: "einsatzbereit",
    empfaengerGeplant: true });
}

// ============================================================
//  UNIT — une seule autorité, et elle sait se taire
// ============================================================
describe("S42-K2 UNIT · « d'où vient cette marchandise ? » a une réponse, une seule", () => {
  it("① une sortie DU LAGER ne nomme aucune source — la phrase « ins Lager » reste vraie", () => {
    expect(transferQuelle({ typ: "ausgabe", quelle: "ausgabe", baustelle: A }, [])).toBe("");
    expect(transferQuelle(null, [])).toBe("");
    expect(transferQuelle(undefined)).toBe("");
  });

  it("② un transfert nomme sa Baustelle source par le champ que la porte a posé", () => {
    expect(transferQuelle({ quelle: "transfer", vonBaustelle: A, baustelle: B }, [])).toBe(A);
  });

  it("③ un transfert D'AVANT la correction la retrouve par sa contre-écriture jumelle", () => {
    // Les lignes déjà en base n'ont pas de `vonBaustelle` : la source se lit
    // sur la Rückgabe du MÊME `transferId`. Aucune ligne inventée.
    const alt = { quelle: "transfer", transferId: "t-alt", baustelle: B };
    const jumelle = { quelle: "transfer", transferId: "t-alt", typ: "rueckgabe", baustelle: A };
    expect(transferQuelle(alt, [jumelle])).toBe(A);
    expect(transferQuelle(alt, []), "sans jumelle on n'invente pas de source").toBe("");
  });
});

// ============================================================
//  SOURCE — l'écran, lu tel qu'il est écrit
// ============================================================
describe("S42-K2 SOURCE · les quatre phrases ne promettent plus le comptoir à un transfert", () => {
  it("④ l'écran LIT l'autorité du module, il ne la recalcule pas", () => {
    expect(SCHIRM, "MaterialVerfolgung importe transferQuelle de logic.js")
      .toMatch(/transferQuelle[\s\S]{0,400}from "\.\.\/logic\.js"/);
    expect(SCHIRM, "et la compose dans une seule phrase de vérité").toContain("const wohinStrittig");
    // La ligne composée nomme la source ET l'état réel de la marchandise.
    expect(SCHIRM).toMatch(/wohinStrittig[\s\S]{0,600}Ausgabe in Prüfung/);
  });

  it("⑤ LES QUATRE PROMESSES SONT GARDÉES — plus une seule inconditionnelle", () => {
    const promesses = [
      // ① le titre du bouton « ⚠ Nicht angekommen »
      "Ausgabe als fehlgeschlagen melden — das Material kehrt ins Lager zurück, die Buchung bleibt sichtbar und markiert",
      // ② la feuille de confirmation du Fehlschlag
      "Das Material wird ins Lager zurückgebucht. Die Ausgabe bleibt stehen, als fehlgeschlagen markiert.",
      // ④a la feuille ✎ Teilannahme
      "Wie viel wurde wirklich angenommen? Der Rest kehrt ins Lager zurück.",
      // ④b la feuille ✎ Doch abgelehnt
      "Die Übergabe gilt als abgelehnt — das Material kehrt ins Lager zurück.",
    ];
    for (const p of promesses) {
      const i = SCHIRM.indexOf(p);
      expect(i, `la phrase du Lager doit rester pour une sortie DU LAGER : ${p}`)
        .toBeGreaterThan(-1);
      // 400 caractères en amont : la garde est SUR la même expression.
      expect(SCHIRM.slice(Math.max(0, i - 400), i),
        `« ${p.slice(0, 40)}… » sort encore sans avoir demandé d'où vient la marchandise`)
        .toContain("wohinStrittig");
    }
  });

  it("⑥ ③ le toast qui suit le clic nomme la vraie destination", () => {
    const i = SCHIRM.indexOf("Fehlschlag gebucht — Material zurück im Lager ✓");
    expect(i, "le toast du Lager reste — pour une sortie DU LAGER").toBeGreaterThan(-1);
    expect(SCHIRM.slice(Math.max(0, i - 500), i), "le toast sort encore sans condition")
      .toContain("transferQuelle(b, bewegungen)");
  });

  it("⑦ le repository ne fabrique plus SA copie de la réponse", () => {
    expect(REPO, "deux fabricants d'une même réponse divergent toujours")
      .not.toMatch(/function transferQuelle\s*\(/);
    expect(REPO, "il l'importe de logic.js, comme l'écran")
      .toMatch(/transferQuelle[\s\S]{0,120}from "\.\/logic\.js"/);
    // Les deux portes de ce matin la LISENT toujours.
    expect(REPO.match(/transferQuelle\(/g) || [], "les deux portes du 05.09 l'appellent")
      .toHaveLength(2);
  });

  it("⑧ AUCUNE PHRASE NEUVE : chaque clef composée a déjà ses cinq langues", () => {
    // Le correcteur n'écrit pas dans src/i18n.auto.js. La vérité est donc
    // composée de clefs qui existaient AVANT — le banc le prouve, langue par
    // langue, plutôt que de le promettre.
    for (const cle of ["Transfer", "Ausgabe in Prüfung", "Quelle", "Nicht angekommen"]) {
      expect(SCHIRM, `la clef ${cle} est bien celle que l'écran compose`).toContain(`tt("${cle}")`);
      for (const langue of SPRACHEN)
        expect(auto[langue], `${langue} · ${cle}`).toHaveProperty(cle);
    }
  });

  it("⑨ LE TÉLÉPHONE DE L'EMPLOYÉ AUSSI — « Es geht zurück ins Lager. » est gardée", () => {
    // C'est LA feuille de repariert[1] : celle que Yılmaz voit à la seconde
    // où il refuse. Elle nommait le comptoir à un homme dont la marchandise
    // n'y était plus depuis le transfert.
    const i = TELEFON.indexOf('tt("Es geht zurück ins Lager.")');
    expect(i, "la phrase du Lager reste — pour une sortie DU LAGER").toBeGreaterThan(-1);
    expect(TELEFON.slice(Math.max(0, i - 300), i),
      "le refus promet encore le comptoir sans demander d'où vient la marchandise")
      .toContain("wohinStrittig(b)");
    expect(TELEFON, "et il lit la MÊME autorité que la porte et que l'écran Dispo")
      .toMatch(/transferQuelle[\s\S]{0,400}from "\.\.\/logic\.js"/);
    for (const cle of ["Transfer", "Ausgabe in Prüfung", "Quelle"]) {
      expect(TELEFON).toContain(`tt("${cle}")`);
      for (const langue of SPRACHEN) expect(auto[langue], `${langue} · ${cle}`).toHaveProperty(cle);
    }
  });
});

// ============================================================
//  KETTE — la porte écrit, la feuille annonce : LE MÊME NOM
// ============================================================
describe("S42-K2 KETTE · ce que la porte écrit et ce que la feuille annonce", () => {
  it("⑩ LE REFUS COMPLET (téléphone) : « Es geht zurück ins Lager » aurait menti de 6 pièces",
    async () => {
      const t = await derRegenBisZumTransfer();
      const ausgabe = zeile(t.aus.id);
      // Ce que la feuille du refus affiche à Yılmaz, à la seconde du geste.
      expect(transferQuelle(ausgabe, bew()), "elle nomme A, pas le comptoir").toBe(A);
      await materialRepository.uebergabeBestaetigen(t.aus.id, YILMAZ,
        { annahme: "abgelehnt", notiz: "Karton im Regen aufgeweicht" });
      const s = stand();
      expect(s.imLager, "le comptoir n'a rien reçu — il n'avait rien envoyé").toBe(18);
      expect(s.jeBaustelle[A], "les 6 restent en litige sur A").toBe(6);
      expect(s.jeBaustelle[B], "B est soldée").toBeUndefined();
      expect(strittigeZeile().empfaenger, "au nom de celui qui les portait").toBe(KOWALSKI);
    });

  it("⑪ FEHLSCHLAG D'UN TRANSFERT : le Lager ne bouge pas, A porte le litige", async () => {
    const t = await derRegenBisZumTransfer();
    expect(stand().imLager, "18 avant le Fehlschlag").toBe(18);
    await materialRepository.fehlschlagVerbuchen(t.aus.id, "Rolf Zeidler",
      "im Regen im Container geblieben, Container verschlossen");
    const s = stand();
    // La cellule que le magasinier aurait lue au comptoir : RIEN n'y arrive.
    expect(s.imLager, "« Material zurück im Lager » aurait été un mensonge de 6 pièces").toBe(18);
    expect(s.jeBaustelle[A], "les 6 sont restées sur A, en litige").toBe(6);
    expect(s.jeBaustelle[B], "B est soldée — rien n'y est jamais arrivé").toBeUndefined();
  });

  it("⑫ LA MÊME AUTORITÉ DES DEUX CÔTÉS : la feuille aurait nommé A, et la porte a écrit A",
    async () => {
      const t = await derRegenBisZumTransfer();
      const ausgabe = zeile(t.aus.id);
      // Ce que la FEUILLE aurait affiché, à la seconde d'avant le clic.
      const angekuendigt = transferQuelle(ausgabe, bew());
      expect(angekuendigt, "l'écran nomme la Baustelle source").toBe(A);
      await materialRepository.fehlschlagVerbuchen(t.aus.id, "Rolf Zeidler", "Container verschlossen");
      // Ce que la PORTE a écrit, une fois le clic passé.
      const strittig = strittigeZeile();
      expect(strittig.baustelle, "le litige est posé là où la feuille l'annonçait")
        .toBe(angekuendigt);
      expect(strittig.empfaenger, "au nom de l'homme qui la portait sur A").toBe(KOWALSKI);
      expect(strittig.uebergabeArt, "encore soldable — remise NON répondue").toBe("depot");
      const spur = state().audit.find((a) => a.aktion === "ausgabe_fehlgeschlagen");
      expect(spur.nachher.strittigAuf, "et le Verlauf porte le même nom").toBe(angekuendigt);
      expect(spur.nachher.strittigBei).toBe(KOWALSKI);
      // La contre-écriture DIT que le comptoir n'y est pour rien.
      const gegen = bew().find((b) => b.quelle === "fehlschlag");
      expect(gegen.notiz).toContain(`strittig zurück auf ${A}`);
      expect(gegen.notiz).toContain("nicht ins Lager");
    });

  it("⑬ ✎ TEILANNAHME depuis l'écran Dispo : le reliquat reste sur A, pas au comptoir", async () => {
    const t = await derRegenBisZumTransfer();
    // La réponse de l'employé (téléphone), puis la CORRECTION que le Dispo
    // pose depuis SON écran, sous SON nom — la feuille dont ⑤ garde la phrase.
    await materialRepository.uebergabeBestaetigen(t.aus.id, YILMAZ,
      { annahme: "teilweise", mengeErhalten: 4, notiz: "2 Stück fehlen" });
    expect(stand().imLager, "après la remise partielle, le comptoir n'a rien reçu").toBe(18);
    await materialRepository.annahmeKorrigieren(t.aus.id,
      { annahme: "teilweise", mengeErhalten: 3, grund: "Zählfehler bei der Annahme" },
      "Nadja Ritter", { rolle: "material" });
    const s = stand();
    expect(s.imLager, "« Der Rest kehrt ins Lager zurück » aurait été faux ici aussi").toBe(18);
    expect(s.jeBaustelle[B], "B garde ce qu'il a vraiment reçu").toBe(3);
    expect(s.jeBaustelle[A], "le reliquat corrigé reste en litige sur A").toBe(3);
  });

  it("⑭ NON-RÉGRESSION — une sortie DU LAGER garde le Bloc 21 et sa phrase", async () => {
    const aus = await materialRepository.bewegungBuchen({ artikelId: ID, typ: "ausgabe",
      baustelle: A, menge: 6, wer: "Nadja Ritter", empfaenger: KOWALSKI,
      empfaengerId: "p-ma-kowalski", uebergabeArt: "depot" });
    expect(transferQuelle(zeile(aus.id), bew()),
      "aucune source à nommer : la marchandise vient bien du comptoir").toBe("");
    expect(stand().imLager).toBe(18);
    await materialRepository.fehlschlagVerbuchen(aus.id, "Nadja Ritter", "nie abgeholt");
    expect(stand().imLager, "elle n'a jamais quitté le comptoir — elle y revient").toBe(24);
    expect(strittigeZeile(), "et aucun litige n'est inventé sur A").toBeUndefined();
  });
});
