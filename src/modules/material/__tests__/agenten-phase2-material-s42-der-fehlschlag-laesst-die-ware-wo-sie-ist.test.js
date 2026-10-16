// ============================================================
//  05.09.2026 · S42 — « Die Übergabe im Regen: A → B und ein Fehlschlag ».
//  LE FEHLSCHLAG LAISSE LA MARCHANDISE OÙ SON MOTIF LA MET.
//
//  CE QUE LE SCÉNARIO DÉCRIT : 6 gilets sortis du Lager sur A
//  (P-S41-BAHNHOF-NORD), transférés vers B (P-S41-BRUECKE-SUED), et un
//  FEHLSCHLAG. Le motif de ce geste est nommé par l'écran et par l'audit
//  ENTSCHEIDUNGEN-OHNE-RUECKWEG §3 : « Fehlschlag "nicht angekommen" —
//  posable par un AUTOMATE SEUL · aucun écran de retour · IRRÉVERSIBLE ».
//
//  CE QUI A ÉTÉ RÉPARÉ CE MATIN, ET OÙ ÇA S'EST ARRÊTÉ. La porte de la
//  RÉCEPTION (`uebergabeBestaetigen`) a appris que le reliquat d'un
//  transfert ne « revient » pas au Lager — il n'y était plus. Mesure du
//  fix du matin, verbatim : « 24 au Lager, 6 dehors sur A, transfert des 6
//  vers B, réception partielle de 4. Lu ensuite : imLager = 20. DEUX GILETS
//  CRÉÉS DE RIEN ». La porte du FEHLSCHLAG, elle, n'avait rien appris :
//  elle écrivait une `rueckgabe` pleine, c'est-à-dire un retour AU
//  COMPTOIR, pour une marchandise qui n'a jamais quitté A.
//
//  ET C'EST LA PLUS DANGEREUSE DES DEUX : c'est celle que la veille
//  automatique des 14 jours appelle SEULE, signée « System (automatisch) »
//  (`MaterialVerfolgung.jsx`). Personne ne relit ces écritures.
//
//  LE REMÈDE, MÊME FORME QUE CHEZ LA VOISINE : écriture double, net zéro
//  sur le Lager. La contre-écriture solde la position de B et DIT dans sa
//  `notiz` que rien ne rentre au comptoir ; une contre-sortie NON RÉPONDUE
//  repose la marchandise sur A, au nom de celui qui l'y portait
//  (`absender`, lu par `transferBuchen` avant la contre-écriture).
//
//  ⑦ mesure la symétrie que la correction crée : lever le Fehlschlag doit
//  défaire les DEUX écritures, sinon la marchandise serait comptée deux
//  fois — à B redevenue « unterwegs » ET à A.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { materialRepository } from "../repository.js";
import { artikelStand, meinMaterial } from "../logic.js";
import { _resetDemo } from "../../notifications/repository.js";

const LAGER = "P-S42-ARNDT";
const TRAEGER_A = "P-MA-KOWALSKI";
const EMPF_B = "P-MA-YILMAZ";
const A = "P-S41-BAHNHOF-NORD";
const B = "P-S41-BRUECKE-SUED";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: LAGER, rolle: "Material" });
});

/** Le sol du scénario : 24 au Lager, 6 sortis sur A chez Kowalski,
 *  les 6 transférés vers B. Rendu : l'écriture d'arrivée sur B. */
async function transferAB() {
  const art = await materialRepository.inventarSpeichern(
    { rolle: "material", name: "P-ART-WESTE", kategorie: "psa", einheit: "Stück",
      bestand: 24, mindest: 5, preis: 18.9 });
  await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe",
    menge: 6, baustelle: A, wer: LAGER, empfaenger: TRAEGER_A,
    empfaengerId: "p-ma-kowalski", uebergabeArt: "direkt" });
  await materialRepository.transferBuchen({ artikelId: art.id, vonBaustelle: A,
    nachBaustelle: B, menge: 6, wer: LAGER, grund: "Regen — Arbeit auf B verlegt",
    empfaenger: EMPF_B, empfaengerId: "p-ma-yilmaz" });
  const u = await materialRepository.uebersicht();
  const aus = u.bewegungen.find((b) => b.typ === "ausgabe" && b.quelle === "transfer");
  return { artId: art.id, aus };
}
const lage = async (artId) => {
  const u = await materialRepository.uebersicht();
  const art = u.inventar.find((a) => a.id === artId);
  return { u, art, stand: artikelStand(art, u.bewegungen) };
};

describe("S42 · le Fehlschlag d'un transfert ne remplit pas le Lager", () => {
  it("① le sol : 24 au patrimoine, 18 disponibles, 6 en route vers B", async () => {
    const { artId, aus } = await transferAB();
    const { art, stand } = await lage(artId);
    expect(art.bestand).toBe(24);
    expect(stand.imLager, "24 − 6 dehors").toBe(18);
    expect(stand.jeBaustelle[A] || 0, "A est soldée par la contre-écriture").toBe(0);
    expect(stand.jeBaustelle[B]).toBe(6);
    expect(aus.vonBaustelle, "le chemin du retour est écrit sur l'arrivée").toBe(A);
    expect(aus.absender, "et le nom de celui qui la portait sur A").toBe(TRAEGER_A);
  });

  it("② LE ROUGE : « nicht angekommen » ne fait PAS remonter le Lager", async () => {
    const { artId, aus } = await transferAB();
    await materialRepository.fehlschlagVerbuchen(aus.id, "System (automatisch)",
      "Nicht angekommen — Fahrer hat B nie erreicht");
    const { art, stand } = await lage(artId);
    expect(art.bestand, "le patrimoine ne bouge jamais sur ce geste").toBe(24);
    expect(stand.imLager,
      "18, comme avant : six gilets ne sont pas rentrés au comptoir par magie").toBe(18);
    expect(stand.jeBaustelle[B] || 0, "B est soldée — rien n'y est arrivé").toBe(0);
    expect(stand.jeBaustelle[A], "la marchandise est restée sur A, là où le motif la met").toBe(6);
  });

  it("③ …et elle est rendue à CELUI qui la portait, pas au comptoir", async () => {
    const { artId, aus } = await transferAB();
    await materialRepository.fehlschlagVerbuchen(aus.id, "System (automatisch)",
      "Nicht angekommen");
    const { u } = await lage(artId);
    const meins = meinMaterial(u.inventar, u.bewegungen, TRAEGER_A);
    expect(meins.map((x) => [x.baustelle, x.menge]),
      "Kowalski redevient comptable de ses six gilets").toEqual([[A, 6]]);
    expect(meinMaterial(u.inventar, u.bewegungen, EMPF_B),
      "et l'homme de B, qui n'a jamais rien reçu, ne doit rien").toEqual([]);
  });

  it("④ la contre-sortie reste OUVERTE : elle se solde encore par un geste", async () => {
    const { artId, aus } = await transferAB();
    await materialRepository.fehlschlagVerbuchen(aus.id, "System", "Nicht angekommen");
    const { u } = await lage(artId);
    const strittig = u.bewegungen.find((b) => b.quelle === "transfer_strittig");
    expect(strittig, "l'écriture existe").toBeTruthy();
    expect(strittig.baustelle).toBe(A);
    expect(strittig.empfaenger).toBe(TRAEGER_A);
    expect(strittig.uebergabeArt, "non répondue : « in Prüfung » sur A").toBe("depot");
    expect(strittig.empfangBestaetigt, "personne ne l'a encore acceptée").toBeUndefined();
    expect(strittig.notiz).toContain(A);
    expect(strittig.notiz).toContain(B);
  });

  it("⑤ la contre-écriture DIT qu'elle ne rentre pas au Lager", async () => {
    const { artId, aus } = await transferAB();
    await materialRepository.fehlschlagVerbuchen(aus.id, "System", "Nicht angekommen");
    const { u } = await lage(artId);
    const gegen = u.bewegungen.find((b) => b.quelle === "fehlschlag");
    expect(gegen.notiz, "un solde muet ferait croire à un retour au comptoir")
      .toContain(`strittig zurück auf ${A}`);
  });

  it("⑥ n°158 — le Verlauf dit OÙ la marchandise est restée", async () => {
    const { aus } = await transferAB();
    await materialRepository.fehlschlagVerbuchen(aus.id, "System", "Nicht angekommen");
    const zeile = (await verlaufListe()).find((e) => e.aktion === "ausgabe_fehlgeschlagen");
    expect(zeile.details.strittigAuf, "« ins Lager » et « strittig auf A » ne sont pas la même histoire").toBe(A);
    expect(zeile.details.strittigBei).toBe(TRAEGER_A);
  });

  it("⑦ lever le Fehlschlag défait les DEUX écritures — jamais une seule", async () => {
    const { artId, aus } = await transferAB();
    await materialRepository.fehlschlagVerbuchen(aus.id, "System", "Nicht angekommen");
    await materialRepository.fehlschlagAufheben(aus.id, LAGER,
      // BUGS-947 · S176-7 — la porte de retour demande le droit, comme son
      // frere jumeau `stornoAufheben` : le banc le lui donne.
      "Yılmaz hatte sie doch — Foto nachgereicht", { rolle: "material" });
    const { art, stand, u } = await lage(artId);
    expect(art.bestand).toBe(24);
    expect(stand.jeBaustelle[B], "la remise redevient ce qu'elle était").toBe(6);
    expect(stand.jeBaustelle[A] || 0,
      "signature d'échec : six gilets comptés à B ET à A").toBe(0);
    expect(u.bewegungen.filter((b) => b.quelle === "transfer_strittig"),
      "l'écriture en litige s'en va avec la contre-écriture").toEqual([]);
    expect(stand.imLager).toBe(18);
  });

  it("⑧ une sortie ORDINAIRE du Lager, elle, rentre bien au Lager (Bloc 21 intact)", async () => {
    const art = await materialRepository.inventarSpeichern(
      { rolle: "material", name: "P-ART-KEGEL", kategorie: "absperrung", einheit: "Stück", bestand: 10, mindest: 2 });
    const aus = await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe",
      menge: 4, baustelle: A, wer: LAGER, empfaenger: TRAEGER_A, uebergabeArt: "depot" });
    await materialRepository.fehlschlagVerbuchen(aus.id, "System", "Nicht abgeholt");
    const { stand, u } = await lage(art.id);
    expect(stand.imLager, "la marchandise n'a jamais quitté le comptoir : elle y reste").toBe(10);
    expect(stand.jeBaustelle[A] || 0).toBe(0);
    expect(u.bewegungen.filter((b) => b.quelle === "transfer_strittig"),
      "aucune écriture en litige : il n'y a pas de Baustelle source").toEqual([]);
    expect(u.bewegungen.find((b) => b.quelle === "fehlschlag").notiz)
      .not.toContain("strittig");
  });
});
