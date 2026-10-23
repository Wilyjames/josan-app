// ============================================================
//  05.09.2026 · KONF2 (2ᵉ passage) — S43, repariert[7] : LA CLOCHE QUE
//  PERSONNE NE REPOSE.
//
//  CE QUE L'ÉCRAN A DIT, ET QUI EST VRAI (S43.confirm.json, 22 h 12,
//  Administrator, panneau `.nbell-panel` lu en entier) : ONZE avis, aucun
//  matériel, sur un plancher franchi depuis 21 h 21 — `P-ART-ROTLICHT`
//  Gesamt 3 · Draußen 0 · Defekt 3 ⇒ Verfügbar 0, Mindestbestand 2. Le
//  mesureur avait raison de refuser le vert et raison d'écrire « cause non
//  établie » : rien, nulle part, ne disait comment cet avis-là peut revenir.
//
//  LA CAUSE, ÉTABLIE ICI. Cette famille de cloches n'avait qu'UN émetteur —
//  LE GESTE (`meldeNiedrigenBestand`) — et une sentinelle qui ne savait que la
//  RETIRER (`MaterialWaechter`, n°268 : « la sentinelle porte leur SORTIE »).
//  Trois trous, mesurés un par un ci-dessous :
//   ① le fait peut naître SANS mouvement (on relève le Mindestbestand) et les
//     deux portes d'article jugeaient encore sur le PATRIMOINE — 12 ≥ 6, donc
//     silence, pendant que la table s'allume en rouge sur le disponible 4 ;
//   ② à Verfügbar 0 l'alarme est INATTEIGNABLE : l'Ausgabe est refusée à la
//     porte, et sans rien dehors il n'y a plus ni Verlust ni Schaden à passer.
//     Le seul état où l'alerte compte est le seul où aucun geste ne peut la
//     poser. C'est EXACTEMENT le sol qu'a lu le mesureur ;
//   ③ la sentinelle repassait devant ce fait à chaque rendu sans jamais le
//     dire.
//
//  LA RÉPARATION, À LA PORTE D'ABORD : les deux portes d'article lisent le
//  disponible (`artikelStand().imLager`, la règle du module), et la sentinelle
//  POSE la famille qu'elle balaie — même main pour l'émission et la survie,
//  comme `rueckgabeFaellig` (MaterialWaechter l.97-98). Le `sollIds` du
//  balayage n'est plus une seconde liste : ce sont les ids de ce qu'on vient
//  d'écrire.
//
//  ⚠ UN BANC QUI NE PEUT PAS ÉCHOUER NE PROUVE RIEN : ① et ① bis tombent tous
//  les deux si l'on remet `meldeNiedrigenBestand(neu)` dans sa forme d'avant
//  (vérifié par retour temporaire du code, puis restauration à l'identique).
//
//  À BLANC, AU BANC : aucun navigateur, aucune sonde, aucun serveur.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { materialRepository } from "../repository.js";
import { artikelStand } from "../logic.js";
import { BESTAND_NIEDRIG_PRAEFIX, bestandNiedrigNotifikationen }
  from "../../notifications/ereignisse.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

const CHEF = "P-KETTE-S43-RITTER";
const MANN = "P-KETTE-S43-KOWALSKI";
const BAUSTELLE = "P-KETTE-S43-BAHNHOF-NORD";
const RECHT = { rolle: "material" };
const WAECHTER = readFileSync(new URL("../components/MaterialWaechter.jsx", import.meta.url), "utf8");

let glocken = [];

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: CHEF, rolle: "Material" });
  glocken = [];
  vi.spyOn(notificationsRepository, "sende").mockImplementation(async (n) => {
    glocken.push(n); return n;
  });
});
afterEach(() => vi.restoreAllMocks());

/** LE SOL DE ① : 12 au patrimoine, 8 dehors ⇒ 4 disponibles, AUCUN seuil
 *  encore fixé (mindest 0). Rien n'a sonné, et rien ne devait sonner. */
async function zwoelfOhneSchwelle() {
  const art = await materialRepository.inventarSpeichern(
    { rolle: "material", name: "P-KETTE-S43-ROTLICHT", kategorie: "absperrung", einheit: "Stück",
      bestand: 12, mindest: 0, preis: 148.5 });
  await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe",
    menge: 8, baustelle: BAUSTELLE, wer: "Lager", empfaenger: MANN,
    empfaengerId: "p-kette-s43-kowalski", uebergabeArt: "direkt" });
  expect(glocken.filter((n) => n.typ === "material_bestand_niedrig"),
    "sol muet : sans seuil, aucun radar").toEqual([]);
  glocken = [];
  return art.id;
}

/** LE SOL DE ② : le témoin de l'écran, chiffre pour chiffre.
 *  4 achetés · 4 sortis · 3 rentrés CASSÉS · 1 perdu ⇒ Gesamt 3 · Draußen 0 ·
 *  Defekt 3 ⇒ Verfügbar 0, Mindestbestand 2 — l'état que la sonde a lu à
 *  22 h 12 dans « Bestand & Radar », et le chemin exact qui y mène. */
async function derZeugeVomBildschirm() {
  const art = await materialRepository.inventarSpeichern(
    { rolle: "material", name: "P-KETTE-S43-ROTLICHT-V2", kategorie: "absperrung", einheit: "Stück",
      bestand: 4, mindest: 2, preis: 148.5 });
  await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe",
    menge: 4, baustelle: BAUSTELLE, wer: "Lager", empfaenger: MANN,
    empfaengerId: "p-kette-s43-kowalski", uebergabeArt: "direkt" });
  await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "rueckgabe",
    menge: 3, baustelle: BAUSTELLE, wer: "Lager", zustand: "defekt",
    notiz: "Gehäuse gebrochen (P-KETTE-S43-KONF2)" });
  await materialRepository.verlustBuchen({ artikelId: art.id, art: "verlust",
    baustelle: BAUSTELLE, menge: 1, grund: "Zwischen zwei Schwellen gefallen (P-KETTE-S43-KONF2)",
    wer: CHEF, ...RECHT });
  glocken = [];
  return art.id;
}

const standVon = (bewegungen) => (a) => artikelStand(a, bewegungen).imLager;

/** La règle de survie D'AVANT, recopiée telle quelle : c'est elle qu'on
 *  compare à la nouvelle liste — deux autorités, ou une seule ? */
const alterWaechterSoll = (inventar, bewegungen) => (inventar || [])
  .filter((a) => a && a.mindest != null
    && Number(artikelStand(a, bewegungen).imLager) < Number(a.mindest))
  .map((a) => BESTAND_NIEDRIG_PRAEFIX + a.id);

describe("S43 · KONF2 — le radar sonne aussi sans geste, et la sentinelle le repose", () => {
  it("① LE FAIT NAÎT SANS AUCUN MOUVEMENT : relever le Mindestbestand fait sonner le radar sur le DISPONIBLE, jamais sur le patrimoine", async () => {
    const artId = await zwoelfOhneSchwelle();     // 12 · dehors 8 · disponible 4
    await materialRepository.inventarFeld(artId, "mindest", 6);

    const avis = glocken.filter((n) => n.typ === "material_bestand_niedrig");
    expect(avis.length,
      "AVANT : la porte comparait 12 (patrimoine) à 6 et se taisait — la table rouge, la cloche muette").toBe(1);
    expect(avis[0].id).toBe(BESTAND_NIEDRIG_PRAEFIX + artId);
    expect(avis[0].an, "l'avis va à la Materialwirtschaft").toBe("dispo:material");
    expect(avis[0].text).toContain("Bestand 4, Mindestbestand 6");
    expect(avis[0].text, "jamais le patrimoine").not.toContain("Bestand 12");

    const u = await materialRepository.uebersicht();
    const art = u.inventar.find((a) => a.id === artId);
    expect(art.bestand, "le patrimoine n'a pas bougé d'une unité").toBe(12);
    expect(artikelStand(art, u.bewegungen).imLager).toBe(4);
  });

  it("① bis LE FORMULAIRE D'ARTICLE JUGE LE MÊME NOMBRE que la porte discrète et que les deux portes de mouvement", async () => {
    const artId = await zwoelfOhneSchwelle();
    const u0 = await materialRepository.uebersicht();
    const art0 = u0.inventar.find((a) => a.id === artId);
    await materialRepository.inventarSpeichern({ rolle: "material", ...art0, mindest: 6 });

    const avis = glocken.filter((n) => n.typ === "material_bestand_niedrig");
    expect(avis.length, "le formulaire sonne comme la table").toBe(1);
    expect(avis[0].text).toContain("Bestand 4, Mindestbestand 6");
    expect(avis[0].prioritaet, "4 disponibles : il en reste — wichtig, pas kritisch").toBe("wichtig");
  });

  it("② L'ÉTAT LU À L'ÉCRAN À 22 h 12 : plus AUCUN geste ne peut poser l'avis — seule la sentinelle le peut", async () => {
    const artId = await derZeugeVomBildschirm();
    const u = await materialRepository.uebersicht();
    const art = u.inventar.find((a) => a.id === artId);
    const stand = artikelStand(art, u.bewegungen);
    // les quatre cellules de « Bestand & Radar », telles que la sonde les a lues
    expect([stand.bestand, stand.draussen, stand.defekt, stand.imLager],
      "Gesamt 3 · Draußen 0 · Defekt 3 · Verfügbar 0 — le sol du mesureur").toEqual([3, 0, 3, 0]);
    expect(Number(art.mindest)).toBe(2);

    // (a) l'Ausgabe est refusée À LA PORTE — le geste qui sonne d'ordinaire
    await expect(materialRepository.bewegungBuchen({ artikelId: artId, typ: "ausgabe",
      menge: 1, baustelle: BAUSTELLE, wer: "Lager", empfaenger: MANN,
      empfaengerId: "p-kette-s43-kowalski", uebergabeArt: "direkt" }))
      .rejects.toThrow("Diese Menge ist nicht im Lager verfügbar");
    // (b) ni Verlust ni Schaden : il n'y a plus rien dehors
    for (const art2 of ["verlust", "schaden"]) {
      await expect(materialRepository.verlustBuchen({ artikelId: artId, art: art2,
        baustelle: BAUSTELLE, menge: 1, grund: "P-KETTE-S43-KONF2", wer: CHEF, ...RECHT }))
        .rejects.toThrow("Auf dieser Baustelle liegt nicht so viel");
    }
    expect(glocken.filter((n) => n.typ === "material_bestand_niedrig"),
      "aucun geste n'a pu passer : aucune cloche neuve, quel que soit l'état du stock").toEqual([]);

    // (c) la sentinelle, elle, SAIT le dire — et c'est la ligne que l'écran doit rendre
    const avis = bestandNiedrigNotifikationen(u.inventar, standVon(u.bewegungen));
    expect(avis.length).toBe(1);
    expect(avis[0].id).toBe(BESTAND_NIEDRIG_PRAEFIX + artId);
    expect(avis[0].an).toBe("dispo:material");
    expect(avis[0].titel, "0 disponible : le mot le plus fort").toBe("Material nicht verfügbar");
    expect(avis[0].prioritaet).toBe("kritisch");
    expect(avis[0].text).toContain("P-KETTE-S43-ROTLICHT-V2: Bestand 0, Mindestbestand 2");
  });

  it("③ UNE SEULE LISTE POUR L'ÉMISSION ET LA SURVIE : les ids posés SONT le sollIds du balayage", async () => {
    const artId = await derZeugeVomBildschirm();          // disponible 0 < 2
    const ok = await materialRepository.inventarSpeichern(
      { rolle: "material", name: "P-KETTE-S43-KEGEL", kategorie: "absperrung", einheit: "Stück",
        bestand: 20, mindest: 5, preis: 9 });             // disponible 20 ≥ 5
    const ohne = await materialRepository.inventarSpeichern(
      { rolle: "material", name: "P-KETTE-S43-OHNE-SCHWELLE", kategorie: "sonstiges", einheit: "Stück",
        bestand: 0, mindest: null, preis: 1 });           // aucun seuil : jamais d'avis
    const u = await materialRepository.uebersicht();

    const avis = bestandNiedrigNotifikationen(u.inventar, standVon(u.bewegungen));
    const soll = avis.map((n) => n.id);
    expect(soll, "un seul article sous son seuil").toEqual([BESTAND_NIEDRIG_PRAEFIX + artId]);
    expect(soll).not.toContain(BESTAND_NIEDRIG_PRAEFIX + ok.id);
    expect(soll).not.toContain(BESTAND_NIEDRIG_PRAEFIX + ohne.id);
    expect(soll, "la nouvelle liste EST l'ancienne règle de survie — les deux autorités comptaient déjà le même nombre, elles n'en font plus qu'une")
      .toEqual(alterWaechterSoll(u.inventar, u.bewegungen));
  });

  it("④ CE QUE LA SENTINELLE POSE, SON PROPRE BALAYAGE NE LE RETIRE PAS — et le retire dès que le stock est revenu", async () => {
    const artId = await derZeugeVomBildschirm();
    const u = await materialRepository.uebersicht();
    const avis = bestandNiedrigNotifikationen(u.inventar, standVon(u.bewegungen));
    await notificationsRepository.sendeAlle(avis);

    await notificationsRepository.raeumeAuf({ praefix: BESTAND_NIEDRIG_PRAEFIX,
      typen: ["material_bestand_niedrig"], sollIds: avis.map((n) => n.id) });
    // (le magasin de démo porte son propre `dn11`, sans préfixe : le balayage
    // ne juge QUE sa famille — on lit donc la nôtre.)
    const meine = async () => (await notificationsRepository
      .meldungenVomTyp(["material_bestand_niedrig"]))
      .filter((n) => String(n.id || "").startsWith(BESTAND_NIEDRIG_PRAEFIX));
    expect((await meine()).map((n) => n.id), "l'avis survit à la sentinelle qui vient de l'écrire")
      .toEqual([BESTAND_NIEDRIG_PRAEFIX + artId]);

    // le magasin est réapprovisionné : le fait cesse, la fabrique se tait, le
    // balayage retire — la sortie du n°268 est intacte.
    await materialRepository.inventarFeld(artId, "bestand", 9);
    const u2 = await materialRepository.uebersicht();
    const avis2 = bestandNiedrigNotifikationen(u2.inventar, standVon(u2.bewegungen));
    expect(avis2, "9 − 0 dehors − 3 défectueux = 6 disponibles ≥ 2 : plus rien à dire").toEqual([]);
    await notificationsRepository.raeumeAuf({ praefix: BESTAND_NIEDRIG_PRAEFIX,
      typen: ["material_bestand_niedrig"], sollIds: avis2.map((n) => n.id) });
    expect(await meine(), "un avis qui n'a plus d'objet ne reste pas").toEqual([]);
  });

  it("⑤ NI DOUBLON NI BRUIT : deux tours de sentinelle à l'identique n'écrivent rien de neuf", async () => {
    await derZeugeVomBildschirm();
    const u = await materialRepository.uebersicht();
    const avis = bestandNiedrigNotifikationen(u.inventar, standVon(u.bewegungen));
    const [a1] = await notificationsRepository.sendeAlle(avis);
    const [a2] = await notificationsRepository.sendeAlle(
      bestandNiedrigNotifikationen(u.inventar, standVon(u.bewegungen)));
    const posee = (await notificationsRepository.meldungenVomTyp(["material_bestand_niedrig"]))
      .filter((n) => String(n.id || "").startsWith(BESTAND_NIEDRIG_PRAEFIX));
    expect(posee.length, "une seule entrée, pas deux").toBe(1);
    expect(a2.created_at, "et elle garde son âge réel (la cloche doit pouvoir vieillir)")
      .toBe(a1.created_at);
  });

  it("⑥ LA SENTINELLE APPELLE LA FABRIQUE ET DÉRIVE SON SOLL DES AVIS POSÉS (l'écran ne monte que ce composant-là)", () => {
    expect(WAECHTER, "la fabrique du module Notifications, pas une seconde règle recopiée")
      .toContain("bestandNiedrigNotifikationen(mat.inventar");
    expect(WAECHTER).toContain("const bestandSoll = bestandNotifs.map((n) => n.id)");
    expect(WAECHTER, "l'émission passe par le LOT, comme la famille voisine")
      .toContain("const lot = [...notifs, ...bestandNotifs]");
    expect(WAECHTER).toContain("sollIds: bestandSoll");
  });
});
