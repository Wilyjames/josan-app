// ============================================================
//  n°290 — L'HORLOGE DATAIT UNE MARCHANDISE QUI N'ÉTAIT PLUS LÀ.
//
//  MESURÉ EN PRODUCTION le 20.08.2026 (chunk `index-B2n9kXbV.js`, profil
//  Geschäftsführung), en jouant le TEST 61 — UMBUCHUNG A → B.
//
//  ① Umbuchung de 2 « P-TEST40-Kegel » de T12-C vers T12-A, destinataire
//     T4-MA-STORNO, bookée à **20.08.2026, 07:35** (deux écritures, un
//     seul `transferId`, journal 56 → 58).
//  ② La liste des retours ouverts affiche alors :
//         « 📦 P-TEST40-Kegel · 🚧 T12-A · **2 draußen · seit 14.08.2026** »
//     et la carte du Mitarbeiter :
//         « NOCH BEI MIR … 2 · 🚧 T12-A · 🕒 **seit 14.08.2026, 08:48** ».
//  ③ Or le 14.08 à 08:48, T12-A avait reçu **4** pièces — et ces quatre-là
//     ont QUITTÉ T12-A le 14.08 à **09:04** (« Transfer T12-A → T12-B —
//     TEST 42 »). Il n'y avait plus rien sur T12-A du 14.08 09:04 au
//     20.08 07:35. La phrase à l'écran attribue donc six jours de
//     détention à un homme et à un chantier qui ne détenaient rien.
//
//  LA CAUSE — famille (ii), UNE VALEUR QUE PERSONNE NE RELIT.
//  `offeneRueckgaben` (logic.js) répondait `seit: ausg[0]` : la plus
//  ancienne sortie JAMAIS faite sur ce couple article × Baustelle, sans
//  jamais demander si cette sortie était encore dehors. `menge`, lui,
//  vient de `artikelStand` — le solde d'AUJOURD'HUI. Deux populations,
//  une seule phrase. `meinMaterial` portait la même faute (`b.ts <
//  seit[k]`, le minimum sur toutes les remises du porteur, y compris
//  celles qu'il a déjà rendues).
//
//  CE N'EST PAS COSMÉTIQUE. Cette date est la CLÉ DE TRI de la liste des
//  retours ouverts (`offeneRueckgaben`, tri final) : une position née ce
//  matin passe devant les vraiment vieilles. Et c'est elle que CINQ écrans
//  montrent avant d'écrire « Bei Nichtrückgabe direkt den letzten Träger
//  anschreiben » : `MaterialVerfolgung`, `MaterialMaBereich`,
//  `BaustellenPostfach`, et deux lectures du monolithe `legacy/App.jsx`.
//
//  LE SOLL N'EST PAS TIRÉ DU CODE CORRIGÉ :
//   · Wortlaut 137 (le propriétaire) : « il doit pouvoir suivre tt ces materiel en
//     temps reel … stock restant au Lager mis à jour à chaque mouvement » —
//     un suivi TEMPS RÉEL décrit ce qui est, pas ce qui fut ;
//   · la phrase de l'écran elle-même : « <menge> draußen · seit <date> » —
//     la date qualifie la quantité posée à côté d'elle, pas une autre ;
//   · et la doctrine DÉJÀ écrite dans ce module pour les porteurs
//     (`traegerAnteile`, n°265) : « on sert les porteurs les PLUS
//     RÉCEMMENT servis d'abord : ce sont eux qui ont déposé ce qui est
//     dehors maintenant ». La même règle, appliquée aux dates.
//
//  DEUX ÉTAGES :
//   UNIT  — la règle du module par sa surface exportée.
//   KETTE — les VRAIS modules voisins, dans les deux sens :
//           · AMONT `materialRepository.transferBuchen` (le magasin réel,
//             seule l'E/S est en mémoire) → `offeneRueckgaben` /
//             `meinMaterial` ;
//           · AVAL  la valeur produite → ses CINQ consommateurs d'écran et
//             la clé de tri qu'ils reçoivent.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { materialRepository } from "../repository.js";
import { seitFuerMenge, offeneRueckgaben, meinMaterial, artikelStand } from "../logic.js";

const VERFOLGUNG = readFileSync(new URL("../components/MaterialVerfolgung.jsx", import.meta.url), "utf8");
const MA_BEREICH = readFileSync(new URL("../components/MaterialMaBereich.jsx", import.meta.url), "utf8");
const POSTFACH = readFileSync(new URL("../../dateien/components/BaustellenPostfach.jsx", import.meta.url), "utf8");
const LOGIC = readFileSync(new URL("../logic.js", import.meta.url), "utf8");

const KEGEL = { id: "8437e1c3-1789-4b3f-974c-2f37c4dafd86", name: "P-TEST40-Kegel", bestand: 10, kategorie: "sonstiges" };
const MA = "T4-MA-STORNO";

/** La production du 20.08, rejouée écriture par écriture.
 *  14.08 08:48 — 4 pièces sortent vers T12-A pour MA
 *  14.08 09:04 — transfert T12-A → T12-B : les 4 quittent T12-A
 *  20.08 07:35 — transfert T12-C → T12-A : 2 pièces arrivent pour MA   */
const ALT = "2026-08-14T08:48:00.000Z";
const WEG = "2026-08-14T09:04:00.000Z";
const NEU = "2026-08-20T07:35:00.000Z";
const PROD = [
  { id: "b1", artikelId: KEGEL.id, typ: "ausgabe", baustelle: "T12-A", menge: 4, empfaenger: MA, ts: ALT },
  { id: "b2", artikelId: KEGEL.id, typ: "rueckgabe", baustelle: "T12-A", menge: 4, wer: "lager", quelle: "transfer", ts: WEG },
  { id: "b3", artikelId: KEGEL.id, typ: "ausgabe", baustelle: "T12-B", menge: 4, empfaenger: MA, ts: WEG },
  { id: "b4", artikelId: KEGEL.id, typ: "rueckgabe", baustelle: "T12-B", menge: 4, wer: "lager", ts: "2026-08-14T11:00:00.000Z" },
  { id: "b5", artikelId: KEGEL.id, typ: "ausgabe", baustelle: "T12-A", menge: 2, empfaenger: MA, ts: NEU },
];

// ============================================================
//  UNIT — la règle du module par sa surface exportée
// ============================================================
describe("n290 UNIT — la date d'une position est celle de ce qui EST dehors", () => {
  it("① la production rejouée : T12-A porte 2 pièces, arrivées le 20.08 — pas le 14.08", () => {
    const stand = artikelStand(KEGEL, PROD);
    expect(stand.jeBaustelle["T12-A"], "le solde du chantier, mesuré à l'écran").toBe(2);
    const t12a = offeneRueckgaben([KEGEL], PROD, [], new Date(NEU)).find((o) => o.baustelle === "T12-A");
    expect(t12a.menge).toBe(2);
    expect(t12a.seit, "la sortie de 14.08 08:48 a quitté T12-A le 14.08 09:04").toBe(NEU);
  });

  it("② la carte du Mitarbeiter dit la même date que la liste du Lager", () => {
    const mein = meinMaterial([KEGEL], PROD, MA).find((m) => m.baustelle === "T12-A");
    expect(mein.menge, "plafonné par ce qui est réellement dehors").toBe(2);
    expect(mein.seit).toBe(NEU);
  });

  it("③ `seitFuerMenge` consomme les sorties du plus RÉCENT au plus ancien", () => {
    const ausg = PROD.filter((b) => b.typ === "ausgabe" && b.baustelle === "T12-A");
    expect(seitFuerMenge(ausg, 2), "2 dehors = la seule sortie du 20.08").toBe(NEU);
    expect(seitFuerMenge(ausg, 5), "5 dehors = il faut AUSSI celle du 14.08").toBe(ALT);
    expect(seitFuerMenge(ausg, 0), "rien dehors, rien à dater").toBe(null);
    expect(seitFuerMenge([], 3), "aucune sortie tracée").toBe(null);
  });

  it("④ NON-RÉGRESSION : une position jamais transférée garde sa VRAIE ancienneté", () => {
    const jamais = [{ id: "x", artikelId: KEGEL.id, typ: "ausgabe", baustelle: "T12-C", menge: 6, empfaenger: "Alex", ts: ALT }];
    const o = offeneRueckgaben([KEGEL], jamais, [], new Date(NEU)).find((r) => r.baustelle === "T12-C");
    expect(o.menge).toBe(6);
    expect(o.seit, "rien n'est rentré : la vieille date est la bonne").toBe(ALT);
    expect(meinMaterial([KEGEL], jamais, "Alex")[0].seit).toBe(ALT);
  });

  it("⑤ le TRI de la liste : la position neuve ne passe plus devant la vieille", () => {
    const zwei = [...PROD,
      { id: "c1", artikelId: KEGEL.id, typ: "ausgabe", baustelle: "T12-C", menge: 3, empfaenger: "Alex", ts: ALT }];
    const liste = offeneRueckgaben([KEGEL], zwei, [], new Date(NEU)).map((o) => o.baustelle);
    expect(liste, "T12-C (14.08, vraiment vieille) avant T12-A (20.08)").toEqual(["T12-C", "T12-A"]);
  });

  it("⑥ une sortie STORNIERT ne date rien : elle n'a jamais rien laissé sur place", () => {
    const ausg = [
      { artikelId: KEGEL.id, typ: "ausgabe", baustelle: "T12-A", menge: 2, ts: NEU, storniert: true },
      { artikelId: KEGEL.id, typ: "ausgabe", baustelle: "T12-A", menge: 2, ts: ALT },
    ];
    expect(seitFuerMenge(ausg, 2)).toBe(ALT);
  });

  it("⑦ moins de sorties tracées que de matériel dehors : la plus ancienne, jamais `null`", () => {
    const ausg = [{ artikelId: KEGEL.id, typ: "ausgabe", baustelle: "T12-A", menge: 1, ts: NEU }];
    expect(seitFuerMenge(ausg, 9)).toBe(NEU);
  });
});

// ============================================================
//  KETTE — les vrais modules voisins, dans les deux sens
// ============================================================
describe("n290 KETTE AMONT — le magasin réel écrit, la règle date juste", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);              // backend kv en mémoire : SEULE l'E/S est simulée
    vi.useFakeTimers();
  });
  afterEach(() => { vi.useRealTimers(); });

  it("⑧ `transferBuchen` (le VRAI repository) → `offeneRueckgaben` dit la date du TRANSFERT", async () => {
    vi.setSystemTime(new Date(ALT));
    const artikel = await materialRepository.inventarSpeichern({ rolle: "material",
      name: "P-N290-Kegel", kategorie: "sonstiges", bestand: 10, mindest: 0 });
    await materialRepository.bewegungBuchen({ artikelId: artikel.id, typ: "ausgabe",
      baustelle: "T12-A", menge: 4, wer: "lager", empfaenger: MA, empfaengerGeplant: true });

    // …les 4 quittent T12-A le 14.08 09:04 (le transfert POSE les deux écritures)
    vi.setSystemTime(new Date(WEG));
    await materialRepository.transferBuchen({ artikelId: artikel.id, vonBaustelle: "T12-A",
      nachBaustelle: "T12-B", menge: 4, wer: "lager", grund: "P-N290 vers B",
      empfaenger: MA, empfaengerGeplant: true });

    // …et 2 autres arrivent SIX JOURS plus tard
    vi.setSystemTime(new Date("2026-08-14T10:00:00.000Z"));
    await materialRepository.bewegungBuchen({ artikelId: artikel.id, typ: "ausgabe",
      baustelle: "T12-C", menge: 2, wer: "lager", empfaenger: "Alex", empfaengerGeplant: true });
    vi.setSystemTime(new Date(NEU));
    await materialRepository.transferBuchen({ artikelId: artikel.id, vonBaustelle: "T12-C",
      nachBaustelle: "T12-A", menge: 2, wer: "lager", grund: "P-K61-20260820-001 Umbuchung",
      empfaenger: MA, empfaengerGeplant: true });

    const S = await materialRepository.uebersicht();
    const art = S.inventar.find((a) => a.id === artikel.id);
    const stand = artikelStand(art, S.bewegungen);
    expect(stand.jeBaustelle["T12-A"], "2 pièces, celles du 20.08").toBe(2);

    const o = offeneRueckgaben(S.inventar, S.bewegungen, [], new Date(NEU)).find((r) => r.baustelle === "T12-A");
    expect(o.menge).toBe(2);
    expect(o.seit, "la date du transfert, pas celle de la sortie éteinte").toBe(NEU);

    const mein = meinMaterial(S.inventar, S.bewegungen, MA).find((m) => m.baustelle === "T12-A");
    expect(mein.menge).toBe(2);
    expect(mein.seit, "le porteur lit la MÊME date que le Lager").toBe(NEU);
  });

  it("⑨ AMONT · l'invariant MATERIAL tient : le transfert ne crée ni ne perd une pièce", async () => {
    vi.setSystemTime(new Date(ALT));
    const artikel = await materialRepository.inventarSpeichern({ rolle: "material",
      name: "P-N290-Bilanz", kategorie: "sonstiges", bestand: 10, mindest: 0 });
    await materialRepository.bewegungBuchen({ artikelId: artikel.id, typ: "ausgabe",
      baustelle: "T12-C", menge: 6, wer: "lager", empfaenger: "Alex", empfaengerGeplant: true });
    const vor = artikelStand({ ...artikel }, (await materialRepository.uebersicht()).bewegungen);

    vi.setSystemTime(new Date(NEU));
    await materialRepository.transferBuchen({ artikelId: artikel.id, vonBaustelle: "T12-C",
      nachBaustelle: "T12-A", menge: 2, wer: "lager", grund: "P-N290 bilan",
      empfaenger: MA, empfaengerGeplant: true });

    const S = await materialRepository.uebersicht();
    const nach = artikelStand(S.inventar.find((a) => a.id === artikel.id), S.bewegungen);
    expect(nach.imLager, "le Lager ne bouge pas — le matériel ne rentre pas").toBe(vor.imLager);
    expect(nach.draussen, "la quantité dehors non plus").toBe(vor.draussen);
    expect(nach.jeBaustelle["T12-C"]).toBe(4);
    expect(nach.jeBaustelle["T12-A"]).toBe(2);
  });
});

describe("n290 KETTE AVAL — la valeur produite arrive telle quelle aux écrans", () => {
  it("⑩ les CINQ consommateurs lisent bien `.seit` — c'est la même valeur pour tous", () => {
    expect(VERFOLGUNG, "liste des retours ouverts").toMatch(/tt\("seit"\)\}\s*\{zeit\(o\.seit\)/);
    expect(MA_BEREICH, "carte NOCH BEI MIR du porteur").toMatch(/tt\("seit"\)\}\s*\{zeit\(m\.seit\)/);
    expect(POSTFACH, "colonne du Baustellen-Postfach").toMatch(/o\.seit\s*\?\s*dateLabel/);
    const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    expect(APP.match(/\bo\.seit\b|\bv\.seit\b/g) || [], "les deux lectures du monolithe").toHaveLength(4);
  });

  it("⑪ la clé de TRI de la liste est cette même date — le Lager voit l'ordre changer", () => {
    expect(LOGIC).toMatch(/sort\(\(x, y\) => \(y\.ueberfaellig - x\.ueberfaellig\) \|\| String\(x\.seit \|\| ""\)/);
  });

  it("⑫ AVAL · une seule autorité : les deux producteurs appellent la MÊME règle", () => {
    expect(LOGIC.match(/seitFuerMenge\(/g) || [], "définition + 2 appels").toHaveLength(3);
    expect(LOGIC, "plus une seule minute calculée à la main").not.toMatch(/b\.ts < seit\[k\]/);
  });
});
