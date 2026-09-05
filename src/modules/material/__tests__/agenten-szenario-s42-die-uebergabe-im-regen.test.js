// ============================================================
//  05.09.2026 · SCÉNARIO S42 — « Die Übergabe im Regen : A → B et un
//  Fehlschlag »  (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, l.1642)
//
//  CE QUE LE SCÉNARIO EXIGE, LIGNE PAR LIGNE DE SON TABLEAU D'IMPACT :
//   · Material (transfert) — « B : 4 · A : 2 in Prüfung »
//   · Material (Lager)     — « 18 avant, 18 APRÈS LE TRANSFERT »
//   · sa signature d'échec — « les 2 gilets manquants rentrent au Lager
//     (Bestand qui remonte à 20 dès le 08.09) »
//
//  CE QUI A ÉTÉ MESURÉ AVANT LA CORRECTION, sur exactement cette
//  séquence (24 au Lager, 6 dehors sur A, transfert des 6 vers B,
//  réception partielle de 4) :
//
//      apres transfert : imLager 18   · A 0 · B 6      ← juste
//      apres teilweise : imLager 20   · A 0 · B 4      ← DEUX DE TROP
//
//  LA SIGNATURE D'ÉCHEC ÉTAIT DONC LE COMPORTEMENT. Deux gilets créés
//  de rien au comptoir : perdus quelque part entre deux chantiers, et le
//  Lager en compte deux de plus qu'il n'en possède. Le radar du
//  Mindestbestand les compte, la valeur du stock les compte (2 × 18,90 €),
//  on peut les ressortir demain — et PERSONNE, en face, n'en est plus
//  comptable : l'homme de A avait été déchargé par le transfert, celui de
//  B ne les a jamais reçus.
//
//  LA CAUSE. `uebergabeBestaetigen` applique le Bloc 21 (« le refus et le
//  reliquat d'une réception partielle REVIENNENT au Lager ») à TOUTES les
//  remises. Cette règle est juste pour une sortie DU LAGER : la
//  marchandise y était encore. Un TRANSFERT part d'une Baustelle : le
//  reliquat n'était plus au comptoir, il ne peut pas y revenir.
//
//  LA CORRECTION. Le reliquat d'un transfert retourne EN LITIGE sur la
//  Baustelle SOURCE, au nom de l'homme qui l'y portait — en remise NON
//  RÉPONDUE, donc encore soldable par `fehlschlagVerbuchen` ou par une
//  Rückgabe. Écriture double, net ZÉRO sur le Lager.
//
//  MÉTHODE : aucun état fabriqué à la main. Chaque pas passe par
//  `materialRepository` sur le magasin en mémoire, et chaque nombre est
//  relu sur l'état réellement stocké par le lecteur des écrans
//  (`artikelStand`).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";
import { _resetDemo as resetNotifications } from "../../notifications/repository.js";
import { artikelStand } from "../logic.js";

const ID = "p-s42-weste";
const A = "P-S41-BAHNHOF-NORD";
const B = "P-S41-BRUECKE-SUED";
const KOWALSKI = "Tomasz Kowalski";
const YILMAZ = "Emre Yılmaz";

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
const strittigeZeile = () => bew().find((b) => b.quelle === "transfer_strittig");

/** Le terrain du 08.09 : 6 gilets sont dehors sur A au nom de Kowalski,
 *  Zeidler les transfère vers B, Yılmaz n'en reçoit que 4. */
async function derRegen({ annahme = "teilweise", mengeErhalten = 4, zustand } = {}) {
  await materialRepository.bewegungBuchen({ artikelId: ID, typ: "ausgabe", baustelle: A,
    menge: 6, wer: "Nadja Ritter", empfaenger: KOWALSKI, empfaengerId: "p-ma-kowalski",
    uebergabeArt: "direkt" });
  const t = await materialRepository.transferBuchen({ artikelId: ID, vonBaustelle: A,
    nachBaustelle: B, menge: 6, wer: "Rolf Zeidler", grund: "Verlegung Regen KW37",
    empfaenger: YILMAZ, empfaengerId: "p-ma-yilmaz", zustand: "einsatzbereit",
    empfaengerGeplant: true });
  const nachTransfer = stand();
  const neu = await materialRepository.uebergabeBestaetigen(t.aus.id, YILMAZ,
    { annahme, mengeErhalten, notiz: "2 Stück fehlen", zustand,
      maengel: zustand === "defekt" ? "Reflexstreifen gerissen" : null });
  return { t, neu, nachTransfer };
}

describe("S42 · le transfert lui-même ne touche pas le comptoir", () => {
  it("① 6 gilets passent de A à B sans qu'un seul rentre au Lager", async () => {
    const { nachTransfer } = await derRegen();
    // « 18 avant, 18 après le transfert » — cellule Material (Lager).
    expect(nachTransfer.imLager, "le Lager ne bouge pas d'un transfert").toBe(18);
    expect(nachTransfer.draussen).toBe(6);
    expect(nachTransfer.jeBaustelle[B], "les 6 sont arrivés sur B").toBe(6);
    expect(nachTransfer.jeBaustelle[A], "A est soldée").toBeUndefined();
  });

  it("② l'écriture d'arrivée nomme d'où elle vient ET qui remettait", async () => {
    const { t } = await derRegen();
    const aus = bew().find((b) => b.id === t.aus.id);
    expect(aus.vonBaustelle).toBe(A);
    expect(aus.absender, "l'homme qui portait la marchandise sur A").toBe(KOWALSKI);
    expect(aus.absenderId).toBe("p-ma-kowalski");
    // n°142 : la remise d'un transfert reste une remise À CONFIRMER.
    expect(aus.uebergabeArt).toBe("depot");
  });
});

describe("S42 · la réception partielle — ce qui n'est jamais arrivé ne rentre pas", () => {
  it("③ LA CELLULE DU SCÉNARIO : B : 4 · A : 2 « in Prüfung »", async () => {
    await derRegen();
    const s = stand();
    expect(s.jeBaustelle[B], "reçu et signé sur B").toBe(4);
    expect(s.jeBaustelle[A], "en litige, resté sur A").toBe(2);
  });

  it("④ LA SIGNATURE D'ÉCHEC NOMMÉE : le Lager NE remonte PAS à 20", async () => {
    await derRegen();
    // Avant la correction : 20. Deux gilets créés de rien au comptoir.
    expect(stand().imLager, "18 avant, 18 après — le comptoir n'a rien reçu").toBe(18);
    expect(stand().draussen, "les 6 sont toujours dehors, 4 sur B et 2 sur A").toBe(6);
  });

  it("⑤ le litige porte un nom : celui de l'homme qui remettait sur A", async () => {
    await derRegen();
    const z = strittigeZeile();
    expect(z, "une ligne de retour en litige existe").toBeTruthy();
    expect(z.baustelle).toBe(A);
    expect(z.menge).toBe(2);
    expect(z.empfaenger, "personne ne perd 2 gilets « en général »").toBe(KOWALSKI);
    expect(z.empfaengerId).toBe("p-ma-kowalski");
    // « in Prüfung » : non répondue, donc encore soldable.
    expect(z.uebergabeArt).toBe("depot");
    expect(z.annahme).toBeUndefined();
    expect(z.empfangBestaetigt).toBeUndefined();
  });

  it("⑥ la contre-écriture de B dit où part le reliquat — jamais en silence", async () => {
    await derRegen();
    const gegen = bew().find((b) => b.quelle === "teilannahme");
    expect(gegen.baustelle).toBe(B);
    expect(gegen.menge).toBe(2);
    expect(gegen.notiz).toContain(`strittig zurück auf ${A}`);
    expect(gegen.notiz).toContain("nicht ins Lager");
  });

  it("⑦ le Verlauf nomme le litige et son porteur", async () => {
    await derRegen();
    const zeile = state().audit.find((a) => a.aktion === "uebergabe_teilweise");
    expect(zeile.nachher.strittigAuf).toBe(A);
    expect(zeile.nachher.strittigBei).toBe(KOWALSKI);
    expect(zeile.nachher.mengeAbgelehnt).toBe(2);
    expect(zeile.nachher.mengeErhalten).toBe(4);
  });

  it("⑧ un REFUS ENTIER suit la même loi — 6 en litige sur A, Lager à 18", async () => {
    await derRegen({ annahme: "abgelehnt", mengeErhalten: 0 });
    const s = stand();
    expect(s.imLager, "un refus ne téléporte rien au comptoir").toBe(18);
    expect(s.jeBaustelle[A]).toBe(6);
    expect(s.jeBaustelle[B]).toBeUndefined();
    expect(strittigeZeile().menge).toBe(6);
  });

  it("⑨ un reliquat en litige n'est pas « defekt au Lager » — le compte reste juste", async () => {
    // Le receveur signale un défaut : l'information est gardée sur la pièce,
    // mais la marchandise n'étant pas au comptoir elle ne peut pas y être
    // comptée comme immobilisée — sinon `imLager` perdrait 2 de plus.
    await derRegen({ zustand: "defekt" });
    const s = stand();
    expect(s.defekt, "rien n'est immobilisé au comptoir : rien n'y est arrivé").toBe(0);
    expect(s.imLager).toBe(18);
    expect(strittigeZeile().zustand, "l'état signalé voyage avec la marchandise").toBe("defekt");
    const aus = bew().find((b) => b.quelle === "transfer" && b.typ === "ausgabe");
    expect(aus.empfangZustand, "et il reste lisible sur la pièce d'origine").toBe("defekt");
    expect(aus.empfangMaengel).toBe("Reflexstreifen gerissen");
  });
});

describe("S42 · le 09.09 — Kowalski déclare le Fehlschlag sur la ligne en litige", () => {
  it("⑩ la ligne en litige est bien celle qu'un Fehlschlag peut solder", async () => {
    await derRegen();
    const z = strittigeZeile();
    const nach = await materialRepository.fehlschlagVerbuchen(z.id, KOWALSKI,
      "im Regen im Container geblieben, Container verschlossen");
    expect(nach.fehlgeschlagen).toBe(true);
    expect(nach.fehlgeschlagenGrund).toBe("im Regen im Container geblieben, Container verschlossen");
    expect(nach.fehlgeschlagenVon).toBe(KOWALSKI);
    // Cellule « Material (Fehlschlag) » : la ligne porte l'état AVEC son motif.
    const j = state().audit.find((a) => a.aktion === "ausgabe_fehlgeschlagen");
    expect(j.nachher.status).toBe("Ausgabe fehlgeschlagen");
    expect(j.grund).toContain("Container verschlossen");
  });

  it("⑪ sans motif, la porte reste fermée ET dit pourquoi", async () => {
    await derRegen();
    const z = strittigeZeile();
    await expect(materialRepository.fehlschlagVerbuchen(z.id, KOWALSKI, "  "))
      .rejects.toThrow("Der Grund des Fehlschlags ist Pflicht");
    // Et rien n'a bougé : un refus n'écrit pas.
    expect(stand().jeBaustelle[A]).toBe(2);
    expect(stand().imLager).toBe(18);
  });
});

describe("S42 · corriger la réponse ne laisse pas de litige fantôme", () => {
  it("⑫ la correction déplace le litige au lieu d'en empiler un second", async () => {
    const { t } = await derRegen();
    await materialRepository.annahmeKorrigieren(t.aus.id,
      { annahme: "teilweise", mengeErhalten: 5, grund: "eine Weste war unter der Plane" },
      "Nadja Ritter", { rolle: "material", schreibRechte: {} });
    const strittige = bew().filter((b) => b.quelle === "transfer_strittig");
    expect(strittige.length, "un seul litige, jamais deux").toBe(1);
    expect(strittige[0].menge).toBe(1);
    const s = stand();
    expect(s.jeBaustelle[A]).toBe(1);
    expect(s.jeBaustelle[B]).toBe(5);
    expect(s.imLager, "toujours rien au comptoir").toBe(18);
  });

  it("⑬ un litige DÉJÀ soldé par un autre ne se dément pas en silence", async () => {
    const { t } = await derRegen();
    await materialRepository.fehlschlagVerbuchen(strittigeZeile().id, KOWALSKI,
      "im Regen im Container geblieben");
    await expect(materialRepository.annahmeKorrigieren(t.aus.id,
      { annahme: "teilweise", mengeErhalten: 5, grund: "Nachzählung" },
      "Nadja Ritter", { rolle: "material", schreibRechte: {} }))
      .rejects.toThrow("Der strittige Rücklauf auf der Quell-Baustelle wurde bereits verbucht");
  });
});

describe("S42 · ce que la correction ne devait PAS changer", () => {
  it("⑭ une sortie DU LAGER garde le Bloc 21 : le reliquat rentre au comptoir", async () => {
    // La règle corrigée est bornée au transfert. Ici la marchandise VENAIT du
    // Lager : elle y était encore, elle y revient — et le compte le dit.
    const a = await materialRepository.bewegungBuchen({ artikelId: ID, typ: "ausgabe",
      baustelle: B, menge: 6, wer: "Nadja Ritter", empfaenger: YILMAZ,
      empfaengerId: "p-ma-yilmaz", uebergabeArt: "depot" });
    expect(stand().imLager).toBe(18);
    await materialRepository.uebergabeBestaetigen(a.id, YILMAZ,
      { annahme: "teilweise", mengeErhalten: 4, notiz: "2 Stück fehlen" });
    expect(stand().imLager, "le reliquat d'une sortie de comptoir rentre au comptoir").toBe(20);
    expect(stand().jeBaustelle[B]).toBe(4);
    expect(bew().some((b) => b.quelle === "transfer_strittig"), "aucun litige : pas un transfert").toBe(false);
  });

  it("⑮ une réception ENTIÈRE de transfert n'invente aucun litige", async () => {
    await derRegen({ annahme: "voll", mengeErhalten: 6 });
    expect(bew().some((b) => b.quelle === "transfer_strittig")).toBe(false);
    const s = stand();
    expect(s.imLager).toBe(18);
    expect(s.jeBaustelle[B]).toBe(6);
    expect(s.jeBaustelle[A]).toBeUndefined();
  });
});
