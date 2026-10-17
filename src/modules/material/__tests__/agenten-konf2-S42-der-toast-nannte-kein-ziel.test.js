// ============================================================
//  06.09.2026 · S42 — SECONDE CONFIRMATION (correcteur, au banc)
//  « LA FEUILLE DIT OÙ. LE TOAST, LUI, NE DISAIT RIEN. »
//
//  CE QUE LE MESUREUR A RENDU (2026-09-05-KONF2/S42.confirm.json, voie4,
//  22h12, ROUGE) — et il a bien mesuré :
//   · la SUBSTANCE de repariert[1]/[2] est VRAIE à l'écran, lue deux fois
//     et indépendamment (fiche Artikel : « … (strittig zurück auf
//     P-S41-BAHNHOF-NORD, nicht ins Lager) » ; PROTOKOLL > Verlauf) ;
//   · mais DEUX des trois phrases d'écran que repariert[1] promet — le
//     `title` du bouton « ⚠ Nicht angekommen » et la feuille AVANT saisie —
//     lisaient encore, mot pour mot, l'ancienne formule du comptoir.
//
//  LA CAUSE EST ÉTABLIE, PAS SUPPOSÉE, ET ELLE N'EST PAS DANS LE CODE :
//  `dist/` est daté du 05.09 19:22:48 ; les quatre fichiers du module
//  Material sont datés de 21:38 à 21:50. Le navigateur du mesureur servait
//  un build ANTÉRIEUR à la correction. Le correcteur ne compile pas et ne
//  sert pas — il MESURE LA MÊME PROMESSE AU BANC, phrase par phrase, sur la
//  source servie telle qu'elle est aujourd'hui : c'est ①②③ ci-dessous.
//
//  ET EN LA MESURANT, UN TROU RESTAIT — SUR L'ÉCRAN QUE repariert[1] NOMME.
//  La vague de 21h50 a corrigé, sur le téléphone (`MaterialMaBereich`), la
//  FEUILLE du refus complet. Elle n'a pas touché les deux TOASTS qui
//  CONFIRMENT le geste, et qui sont la dernière chose que l'homme lit une
//  fois la boîte fermée :
//    · « Ablehnung dokumentiert — Material geht zurück » — geht zurück OÙ ?
//    · « Teilannahme dokumentiert — der Rest geht zurück ✓ » — et celui-là
//      est PIRE : la Teilannahme n'ouvre AUCUNE feuille, ce toast est donc
//      LA SEULE phrase que l'homme lise jamais sur le sort du reliquat.
//  Pour un transfert, ce reliquat ne « revient » nulle part : il reste EN
//  LITIGE sur la Baustelle source, au nom de celui qui l'y portait. Même
//  défaut, même famille, même remède que le toast déjà corrigé côté Dispo.
//
//  AUCUNE CLEF NEUVE : la phrase se compose de « Ablehnen »,
//  « Teilannahme bestätigen », « Ausgabe in Prüfung » — toutes trois déjà
//  traduites dans les cinq langues, ce que ⑧ mesure au lieu de le promettre
//  (`src/i18n.auto.js` n'appartient pas au correcteur).
//
//  TROIS ÉTAGES : SOURCE (l'écran lu tel qu'il est écrit — le dépôt n'a ni
//  jsdom ni testing-library), I18N, KETTE (les VRAIES portes : ce que la
//  phrase annonce et ce que la porte écrit portent LE MÊME NOM).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { koerperAb } from "../../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";
import { _resetDemo as resetNotifications } from "../../notifications/repository.js";
import { artikelStand, transferQuelle } from "../logic.js";
import auto from "../../../i18n.auto.js";

const DISPO = readFileSync(
  new URL("../components/MaterialVerfolgung.jsx", import.meta.url), "utf8");
const TELEFON = readFileSync(
  new URL("../components/MaterialMaBereich.jsx", import.meta.url), "utf8");

const ID = "p-s42k2b-weste";
const A = "P-S41-BAHNHOF-NORD";
const B = "P-S41-BRUECKE-SUED";
const KOWALSKI = "Tomasz Kowalski";
const YILMAZ = "Emre Yılmaz";
const SPRACHEN = ["fr", "en", "tr", "pl", "ro"];

/** L'ancienne formule, verbatim, telle que le mesureur l'a lue le 05.09 à
 *  22h12 sur le build de 19h22. Elle doit RESTER dans le fichier — elle est
 *  vraie pour une sortie DU LAGER (Bloc 21) — mais jamais sans garde. */
const ALTE_VERSPRECHEN = {
  title: "Ausgabe als fehlgeschlagen melden — das Material kehrt ins Lager zurück, die Buchung bleibt sichtbar und markiert",
  blatt: "Das Material wird ins Lager zurückgebucht. Die Ausgabe bleibt stehen, als fehlgeschlagen markiert.",
  toast: "Fehlschlag gebucht — Material zurück im Lager ✓",
};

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

/** Le sol EXACT de la mesure de voie4 : 6 gilets dehors sur A au nom de
 *  Kowalski, transférés vers B pour Yılmaz, personne n'a encore répondu. */
async function derRegenBisZumTransfer() {
  await materialRepository.bewegungBuchen({ artikelId: ID, typ: "ausgabe", baustelle: A,
    menge: 6, wer: "Nadja Ritter", empfaenger: KOWALSKI, empfaengerId: "p-ma-kowalski",
    uebergabeArt: "direkt" });
  return materialRepository.transferBuchen({ artikelId: ID, vonBaustelle: A,
    nachBaustelle: B, menge: 6, wer: "Rolf Zeidler", grund: "Verlegung Regen KW37",
    empfaenger: YILMAZ, empfaengerId: "p-ma-yilmaz", zustand: "einsatzbereit",
    empfaengerGeplant: true });
}

/** Ce que le fichier écrit AUTOUR d'une phrase — la garde est sur la même
 *  expression, jamais à trois écrans de là. */
const umgebung = (src, phrase, avant = 400) => {
  const i = src.indexOf(phrase);
  expect(i, `phrase introuvable dans la source : « ${phrase.slice(0, 50)}… »`).toBeGreaterThan(-1);
  return src.slice(Math.max(0, i - avant), i);
};

// ============================================================
//  SOURCE ① — LES TROIS PHRASES DU ROUGE, RE-MESURÉES AU BANC
// ============================================================
describe("S42-K2b SOURCE · les trois phrases que le mesureur a lues anciennes", () => {
  it("① le `title` du bouton « ⚠ Nicht angekommen » demande d'abord d'où vient la marchandise", () => {
    // Lu à l'écran le 05.09 22h12 : « … das Material kehrt ins Lager zurück … ».
    // Dans la source servie aujourd'hui, cette phrase n'est plus atteignable
    // qu'après un `wohinStrittig(b)` qui a rendu "" — donc pour le Lager seul.
    expect(umgebung(DISPO, ALTE_VERSPRECHEN.title)).toContain("wohinStrittig(b)");
    expect(DISPO, "et la branche du transfert nomme la source, pas le comptoir")
      .toMatch(/title=\{wohinStrittig\(b\)/);
  });

  it("② la feuille de confirmation AVANT saisie porte la même garde", () => {
    expect(umgebung(DISPO, ALTE_VERSPRECHEN.blatt)).toContain("wohinStrittig(b)");
    expect(DISPO, "elle lit la phrase composée, pas une copie locale")
      .toMatch(/details:wohinStrittig\(b\)/);
  });

  it("③ le toast qui suit le clic nomme la vraie destination", () => {
    expect(umgebung(DISPO, ALTE_VERSPRECHEN.toast, 500))
      .toContain("transferQuelle(b, bewegungen)");
  });

  it("④ la phrase composée dit les DEUX choses que le mesureur attendait : le trajet et l'état", () => {
    const i = DISPO.indexOf("const wohinStrittig");
    expect(i).toBeGreaterThan(-1);
    const bloc = koerperAb(DISPO, i);
    expect(bloc, "⚠ Transfer: A → B").toMatch(/tt\("Transfer"\)[\s\S]{0,60}→/);
    expect(bloc, "Ausgabe in Prüfung · Quelle: A").toMatch(/tt\("Ausgabe in Prüfung"\)[\s\S]{0,40}tt\("Quelle"\)/);
    expect(bloc, "et elle se tait pour une sortie DU LAGER").toMatch(/if \(!von\) return ""/);
  });
});

// ============================================================
//  SOURCE ② — LE TROU DE CETTE PASSE : LES DEUX TOASTS DU TÉLÉPHONE
// ============================================================
describe("S42-K2b SOURCE · le téléphone — la feuille disait où, le toast ne le disait pas", () => {
  it("⑤ LE REFUS : le toast qui confirme le geste nomme la Baustelle source", () => {
    // La feuille (l.~292) était corrigée le 05.09 ; ce toast-ci ne l'était pas.
    expect(umgebung(TELEFON, "Ablehnung dokumentiert — Material geht zurück"),
      "« Material geht zurück » sort encore sans dire OÙ")
      .toContain("transferQuelle(b, bewegungen)");
    expect(TELEFON).toMatch(/tt\("Ablehnen"\)\} ✓ · \$\{tt\("Ausgabe in Prüfung"\)\}/);
  });

  it("⑥ LA TEILANNAHME : ce toast est LA SEULE phrase sur le reliquat — elle doit être vraie", () => {
    // Ce chemin n'ouvre AUCUNE feuille `frage` : rien d'autre ne parle du
    // reliquat à l'homme. Le banc le prouve plutôt que de le supposer.
    const i = TELEFON.indexOf('annahme:"teilweise"');
    expect(i, "le geste de Teilannahme existe bien sur le téléphone").toBeGreaterThan(-1);
    expect(TELEFON.slice(Math.max(0, i - 900), i),
      "si une feuille apparaissait ici, il faudrait la garder elle aussi")
      .not.toContain("await frage(");
    expect(umgebung(TELEFON, "Teilannahme dokumentiert — der Rest geht zurück ✓"),
      "« der Rest geht zurück » sort encore sans dire OÙ")
      .toContain("transferQuelle(b, bewegungen)");
    expect(TELEFON).toMatch(/tt\("Teilannahme bestätigen"\)\} ✓ · \$\{tt\("Ausgabe in Prüfung"\)\}/);
  });

  it("⑦ la feuille du refus complet garde sa garde (non-régression de la vague 21h50)", () => {
    expect(umgebung(TELEFON, 'tt("Es geht zurück ins Lager.")', 300)).toContain("wohinStrittig(b)");
  });

  it("⑧ AUCUNE CLEF NEUVE : chaque clef composée avait déjà ses cinq langues", () => {
    for (const cle of ["Ablehnen", "Teilannahme bestätigen", "Ausgabe in Prüfung",
      "Quelle", "Transfer", "Nicht angekommen"])
      for (const langue of SPRACHEN)
        expect(auto[langue], `${langue} · ${cle}`).toHaveProperty(cle);
  });
});

// ============================================================
//  KETTE — la phrase annonce, la porte écrit : LE MÊME NOM
// ============================================================
describe("S42-K2b KETTE · ce que le toast annonce et ce que la porte écrit", () => {
  it("⑨ TEILANNAHME d'un transfert : le toast aurait nommé A, et la porte a écrit A", async () => {
    const t = await derRegenBisZumTransfer();
    const ausgabe = zeile(t.aus.id);
    // Ce que le toast affiche, calculé exactement comme l'écran le calcule.
    const angekuendigt = transferQuelle(ausgabe, bew());
    expect(angekuendigt, "le toast nomme la Baustelle source").toBe(A);
    expect(stand().imLager, "18 avant la réponse").toBe(18);

    await materialRepository.uebergabeBestaetigen(t.aus.id, YILMAZ,
      { annahme: "teilweise", mengeErhalten: 4, notiz: "2 Stück fehlen im Regen" });

    // « der Rest geht zurück » aurait envoyé le magasinier au comptoir.
    expect(stand().imLager, "le comptoir ne reçoit rien — il n'avait rien envoyé").toBe(18);
    const strittig = strittigeZeile();
    expect(strittig.baustelle, "le litige est posé là où le toast l'annonçait").toBe(angekuendigt);
    expect(strittig.menge, "et pour le reliquat exact : 6 − 4").toBe(2);
    expect(strittig.empfaenger, "au nom de l'homme qui la portait sur A").toBe(KOWALSKI);
    expect(stand().jeBaustelle[A], "2 en litige sur A").toBe(2);
    expect(stand().jeBaustelle[B], "4 vraiment reçues sur B").toBe(4);
  });

  it("⑩ REFUS COMPLET d'un transfert : même nom des deux côtés, 6 pièces", async () => {
    const t = await derRegenBisZumTransfer();
    const angekuendigt = transferQuelle(zeile(t.aus.id), bew());
    await materialRepository.uebergabeBestaetigen(t.aus.id, YILMAZ,
      { annahme: "abgelehnt", notiz: "Karton im Regen aufgeweicht" });
    expect(stand().imLager, "« Material geht zurück » aurait menti de 6 pièces").toBe(18);
    expect(strittigeZeile().baustelle).toBe(angekuendigt);
    expect(stand().jeBaustelle[A]).toBe(6);
    expect(stand().jeBaustelle[B], "B est soldée").toBeUndefined();
    // Le Verlauf porte le même nom que la phrase lue à l'écran.
    const spur = state().audit.find((a) => a.aktion === "uebergabe_abgelehnt");
    expect(spur.nachher.strittigAuf).toBe(angekuendigt);
    expect(spur.nachher.strittigBei).toBe(KOWALSKI);
  });

  it("⑪ NON-RÉGRESSION — une sortie DU LAGER garde ses deux anciennes phrases", async () => {
    const aus = await materialRepository.bewegungBuchen({ artikelId: ID, typ: "ausgabe",
      baustelle: A, menge: 6, wer: "Nadja Ritter", empfaenger: KOWALSKI,
      empfaengerId: "p-ma-kowalski", uebergabeArt: "depot" });
    // Aucune source à nommer : les deux toasts sortent tels qu'ils étaient.
    expect(transferQuelle(zeile(aus.id), bew())).toBe("");
    await materialRepository.uebergabeBestaetigen(aus.id, KOWALSKI,
      { annahme: "teilweise", mengeErhalten: 4, notiz: "2 zu viel bestellt" });
    expect(stand().imLager, "ici le reliquat REVIENT bel et bien au comptoir (Bloc 21)").toBe(20);
    expect(strittigeZeile(), "et aucun litige n'est inventé sur A").toBeUndefined();
  });
});
