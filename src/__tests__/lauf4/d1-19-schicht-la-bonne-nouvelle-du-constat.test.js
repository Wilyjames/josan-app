// ============================================================
//  LAUF 4 · D1 · DOMAINE SCHICHT — LES TROIS DERNIÈRES CELLULES DE MA CLASSE
//  « DÉFAUT PRÉSUMÉ », ET AUCUNE N'EN EST UN.
//
//  Sur les 7 cellules que j'avais annoncées en défauts présumés, QUATRE
//  l'étaient (`abrechnungNachtragen` ×2, `abwesenheitEintragen` ×2, corrigées
//  dans `d1-18`). Voici les trois autres, mesurées :
//    · durchfuehrungRepository.setzen            AUDIT        « aucune entrée au journal »
//    · durchfuehrungRepository.setzen            NOTIFICATION « aucun avis n'est parti »
//    · durchfuehrungRepository.alleDurchgefuehrt NOTIFICATION « aucun avis n'est parti »
//
//  ① ET MA LECTURE ÉTAIT FAUSSE — C'EST LA MESURE QUI ME L'A DIT, et c'est la
//     huitième erreur de mesure que mes propres témoins m'attrapent cette
//     nuit. Je croyais la BONNE NOUVELLE muette (la famille de `belegPruefen`,
//     que j'avais corrigée hier). Non : le constat positif SONNE, depuis le
//     **05.09.2026** (`git log -S"durchfuehrung-ok"`), avec un id déterministe
//     — `schicht_erfasst`, id `durchfuehrung-ok:<tag>:<schichtKey>`, « re-
//     constater remplace, n'empile pas ».
//     **LA VRAIE CAUSE DE LA CELLULE EST À LA LIGNE DE LA GARDE :**
//     `if (status === "durchgefuehrt" && maId)` — **la cloche va à l'homme, et
//     il lui faut l'id de l'homme.** Un geste qui ne porte pas `maId` ne fait
//     sonner personne. C'est la cause M sur le DESTINATAIRE : le monde ne
//     porte pas CELUI À QUI le geste devait parler.
//
//  ② `alleDurchgefuehrt` NE SONNE PAS, ET LA MAISON A ÉCRIT POURQUOI, à la
//     ligne même : « *le geste de MASSE (`alleDurchgefuehrt`) ne passe pas par
//     ici et ne sonne donc pas : confirmer trente Schichten d'un clic
//     enverrait trente cloches que personne n'a demandées. La cloche suit le
//     geste NOMMÉ, ligne à ligne* ». Les deux moitiés du critère de M4 sont
//     réunies : la maison dit POURQUOI, et la porte sœur (`setzen`, ligne à
//     ligne) sonne — **l'asymétrie est l'objet même de la décision.**
//     Et du côté des cloches, son seul acte est d'en RETIRER une
//     (`ziehGlockeZurueck`, id `durchfuehrung:<tag>:<schichtKey>`) : ma sixième
//     espèce s'ajoute à la décision, elle ne la remplace pas.
//
//  ③ ET LA CELLULE AUDIT EST LA GARDE Q20 QUI TIENT : « une Schicht DÉJÀ
//     *durchgeführt* ne décide rien ». Le journal du constat commande la paie
//     et s'écrit TOUJOURS — quand il y a une décision. Reposer le même état
//     n'en est pas une.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { durchfuehrungRepository } from "../../modules/durchfuehrung/repository.js";
import { DURCH_KEY } from "../../modules/durchfuehrung/logic.js";
import { setVerlaufAkteur, verlaufListe } from "../../lib/verlauf.js";
import { _resetDemo, notificationsRepository } from "../../modules/notifications/repository.js";

const TAG = "03.08-09.08.26";
const SCHICHT = "b0:t1:p0";
const MA = "MA-D1-19";
const NAME = "Clara Nowak";
const WURZEL = new URL("../../../", import.meta.url);
const lis = (p) => fs.readFileSync(new URL(p, WURZEL), "utf8");

const basis = { tag: TAG, name: NAME, maId: MA, schichtKey: SCHICHT,
  akteur: "Planer Muster", rolle: "einsatzleiter",
  baustelle: "Musterstrecke", schichtDatum: "2026-08-04" };

const spuren = async () =>
  (await verlaufListe("durchfuehrung")).filter((x) => x && x.aktion === "durchfuehrung_durchgefuehrt");
/** La boîte de l'homme : comptée par DELTA, elle porte la graine de démo. */
const avis = () => notificationsRepository.list({ art: "ma", id: MA });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "Planer Muster", rolle: "Einsatzleitung", drole: "einsatzleiter" });
});

describe("① la cloche du constat est celle du constat NÉGATIF", () => {
  it("« durchgeführt » AVEC le maId : le journal parle ET la cloche part", async () => {
    const avant = (await avis()).length;
    await durchfuehrungRepository.setzen({ ...basis, status: "durchgefuehrt" });

    // La paie bouge, donc le journal parle : la ligne EST là.
    expect(await spuren()).toHaveLength(1);
    // Et la bonne nouvelle n'est PAS muette : un avis, avec son id déterministe.
    expect((await avis()).length - avant).toBe(1);
    expect((await avis()).find((m) => m.id === `durchfuehrung-ok:${TAG}:${SCHICHT}`)).toBeTruthy();
  });

  it("MAIS SANS `maId`, personne ne reçoit rien — la cloche va à l'HOMME", async () => {
    const avant = (await avis()).length;
    // Exactement ce que la cellule NOTIFICATION du relevé a mesuré : « aucun
    // avis n'est parti ». La garde est à la ligne : `status === "durchgefuehrt"
    // && maId`. Ce n'est pas la porte qui se taît, c'est le geste qui ne dit
    // pas à QUI parler.
    await durchfuehrungRepository.setzen({ ...basis, maId: null, status: "durchgefuehrt" });

    expect(await spuren()).toHaveLength(1);       // le journal, lui, parle
    expect((await avis()).length - avant).toBe(0);
  });

  it("et le rejeu ne l'empile pas : l'id est déterministe par Schicht", async () => {
    await durchfuehrungRepository.setzen({ ...basis, status: "durchgefuehrt" });
    const n = (await avis()).filter((m) => m.id === `durchfuehrung-ok:${TAG}:${SCHICHT}`).length;
    await durchfuehrungRepository.setzen({ ...basis, status: "durchgefuehrt" });
    expect((await avis()).filter((m) => m.id === `durchfuehrung-ok:${TAG}:${SCHICHT}`)).toHaveLength(n);
  });

  it("TÉMOIN — « nicht durchgeführt » : LÀ, la cloche part, avec son identité", async () => {
    const avant = (await avis()).length;
    await durchfuehrungRepository.setzen({ ...basis, status: "nicht_durchgefuehrt",
      grundId: "krank", notiz: "telefonisch gemeldet" });

    const neufs = (await avis()).length - avant;
    expect(neufs).toBe(1);
    const glocke = (await avis()).find((m) => m.id === `durchfuehrung:${TAG}:${SCHICHT}`);
    expect(glocke, "la cloche porte l'id de la Schicht").toBeTruthy();
  });

  it("et la maison a écrit POURQUOI le geste de MASSE, lui, ne sonne pas", () => {
    const src = lis("src/modules/durchfuehrung/repository.js")
      .replace(/\s*\/\/\s*/g, " ").replace(/\s+/g, " ");
    expect(src).toContain("Die Glocke des negativen Befunds");
    // LA RAISON, à la ligne de la décision : c'est elle qui fait de la cellule
    // NOTIFICATION d'`alleDurchgefuehrt` une fausse accusation.
    expect(src).toContain("confirmer trente Schichten d'un clic enverrait trente cloches que personne n'a demandées");
    expect(src).toContain("La cloche suit le geste NOMMÉ, ligne à ligne");
  });
});

describe("② `alleDurchgefuehrt` : sa seule affaire de cloche est d'en RETIRER une", () => {
  it("le geste de masse ne pose AUCUNE cloche — et c'est écrit, pas subi", async () => {
    const avant = (await avis()).length;
    const r = await durchfuehrungRepository.alleDurchgefuehrt({ tag: TAG, akteur: "Planer Muster",
      eintraege: [{ name: NAME, maId: MA, schichtKey: SCHICHT,
        datum: "2026-08-04", baustelle: "Musterstrecke" }] });

    expect(r.anzahl).toBe(1);
    expect((await avis()).length - avant).toBe(0);
    expect(await spuren()).toHaveLength(1);
  });

  it("TÉMOIN — et sur un constat négatif, il RETIRE la cloche posée", async () => {
    await durchfuehrungRepository.setzen({ ...basis, status: "nicht_durchgefuehrt",
      grundId: "krank", notiz: "telefonisch gemeldet" });
    const avecGlocke = (await avis()).filter((m) => m.id === `durchfuehrung:${TAG}:${SCHICHT}`);
    expect(avecGlocke).toHaveLength(1);

    await durchfuehrungRepository.alleDurchgefuehrt({ tag: TAG, akteur: "Planer Muster",
      eintraege: [{ name: NAME, maId: MA, schichtKey: SCHICHT,
        datum: "2026-08-04", baustelle: "Musterstrecke" }] });

    // LE CŒUR DE LA SIXIÈME ESPÈCE : son acte est de RETIRER. Un contrôle qui
    // exige une ÉMISSION de cette porte ne peut jamais être satisfait.
    expect((await avis()).filter((m) => m.id === `durchfuehrung:${TAG}:${SCHICHT}`)).toHaveLength(0);
  });
});

describe("③ la cellule AUDIT est la garde Q20 qui tient", () => {
  it("reposer le MÊME état ne décide rien, donc n'écrit pas au journal", async () => {
    await durchfuehrungRepository.setzen({ ...basis, status: "durchgefuehrt" });
    expect(await spuren()).toHaveLength(1);

    await durchfuehrungRepository.setzen({ ...basis, status: "durchgefuehrt" });

    // Une seule ligne : le journal du constat commande la paie et s'écrit
    // TOUJOURS — quand il y a une décision. Reposer l'état n'en est pas une.
    expect(await spuren()).toHaveLength(1);
  });

  it("TÉMOIN — un état qui CHANGE écrit sa ligne, avec l'ancien et le nouveau", async () => {
    await durchfuehrungRepository.setzen({ ...basis, status: "durchgefuehrt" });
    await durchfuehrungRepository.setzen({ ...basis, status: "nicht_durchgefuehrt",
      grundId: "krank", notiz: "telefonisch gemeldet" });

    const zeilen = await verlaufListe("durchfuehrung");
    const negativ = zeilen.find((x) => x && x.nachher === "nicht_durchgefuehrt");
    expect(negativ, "la ligne du constat négatif").toBeTruthy();
    expect(negativ.vorher).toBe("durchgefuehrt");
    // Et le magasin porte le dernier état.
    const S = await sGet(DURCH_KEY, {});
    const k = Object.keys(S).find((x) => x.includes(TAG));
    expect(S[k].schichten[SCHICHT].st).toBe("nicht_durchgefuehrt");
  });
});
