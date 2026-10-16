// ============================================================
//  BUGS-947 / L11 · LA CLEF DE L'AVIS DE SEMAINE — suite de S180-6.
//
//  LE FAIT. `wocheBestaetigen` (`bestaetigung/repository.js`, hors de ce lot)
//  appelle `zuweisungStatusNotif` SANS `schichtKey` — il n'en existe pas pour
//  un avis de semaine. `zuweisungStatusId` rendait donc `null`, l'avis partait
//  SANS ID, et chaque « Ganze Woche bestätigen » empilait une ligne neuve sur
//  la cloche de l'Einsatzplanung : confirmer deux fois la meme semaine sonnait
//  deux fois.
//
//  LA FORME DE LA CLEF A ETE TRANCHEE PAR LA MAISON le 16.10 :
//  `zuweisung-status-woche:<maId>:<tag>` — un avis par personne et par
//  semaine, remplace. Ce banc mesure la clef, son refus, et le fait qu'elle ne
//  touche a RIEN de ce qui etait deja pose.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import {
  zuweisungStatusId, zuweisungStatusWocheId, zuweisungStatusNotif,
  ZUWEISUNG_STATUS_PRAEFIX, ZUWEISUNG_STATUS_WOCHE_PRAEFIX,
} from "../../../modules/notifications/ereignisse.js";
import { notificationsRepository, _resetDemo } from "../../../modules/notifications/repository.js";

const TAG = "28.09-04.10.26";
/** Ce que `wocheBestaetigen` passe, mot pour mot, plus le `maId` et le
 *  drapeau que sa ligne doit encore poser (son lot, pas le mien). */
const woche = (maId) => zuweisungStatusNotif({
  name: "Hans Müller", maId, status: "bestaetigt", woche: true,
  baustelle: `Ganze Woche · ${TAG}`, tag: TAG, ziel: { weekTag: TAG },
});

describe("BUGS-947 L11 · la clef de semaine a la forme tranchee", () => {
  it("`zuweisung-status-woche:<maId>:<tag>`, et rien d'autre", () => {
    expect(zuweisungStatusWocheId({ maId: "ma-777", tag: TAG }))
      .toBe(`${ZUWEISUNG_STATUS_WOCHE_PRAEFIX}ma-777:${TAG}`);
    expect(ZUWEISUNG_STATUS_WOCHE_PRAEFIX).toBe("zuweisung-status-woche:");
  });

  it("un avis de semaine porte enfin un id (il n'en avait AUCUN)", () => {
    // La forme d'hier : sans `schichtKey`, la clef de Schicht rend `null` et
    // la cle `id` est ABSENTE de l'avis (le spread conditionnel est de la
    // base, elle n'est pas posee a `undefined`).
    const hier = zuweisungStatusNotif({ name: "Hans Müller", status: "bestaetigt",
      baustelle: `Ganze Woche · ${TAG}`, tag: TAG, ziel: { weekTag: TAG } });
    expect("id" in hier, "l'avis de semaine avait un id hier ?").toBe(false);
    expect(woche("ma-777").id).toBe(`${ZUWEISUNG_STATUS_WOCHE_PRAEFIX}ma-777:${TAG}`);
  });

  it("deux homonymes qui confirment la MEME semaine ont deux avis", () => {
    expect(woche("ma-111").id).not.toBe(woche("ma-777").id);
  });

  it("sans `maId`, la clef refuse : le comportement d'hier, trou compris", () => {
    // Pas de repli par le nom, a la difference de la clef de Schicht : la
    // forme tranchee dit `<maId>`, et deux homonymes de la meme semaine sont
    // justement ce que cette clef doit separer.
    expect(zuweisungStatusWocheId({ maId: null, tag: TAG })).toBe(null);
    expect(zuweisungStatusWocheId({ maId: "ma-777", tag: "" })).toBe(null);
    expect("id" in woche(null), "une clef a ete inventee sans maId").toBe(false);
  });

  it("le drapeau est EXPLICITE : un `schichtKey` oublie ne tombe pas sur la semaine", () => {
    // Le defaut qu'un repli sur l'absence aurait cree : deux reponses de
    // SCHICHTEN differentes, dont l'appelant a oublie la clef, s'ecrasant sur
    // la clef de semaine. Un empilement se voit, un ecrasement ne se voit pas.
    const sansClef = (status) => zuweisungStatusNotif({
      name: "Hans Müller", maId: "ma-777", status, baustelle: "Bf Bruchsal", tag: TAG });
    expect("id" in sansClef("bestaetigt"), "une reponse de Schicht sans clef a pris la clef de semaine").toBe(false);
    expect("id" in sansClef("abgelehnt")).toBe(false);
  });

  it("et la clef de SCHICHT n'a pas bouge d'un caractere", () => {
    expect(zuweisungStatusId({ name: "Hans Müller", tag: TAG, schichtKey: "b0:t3", status: "bestaetigt" }))
      .toBe(`${ZUWEISUNG_STATUS_PRAEFIX}Hans Müller:${TAG}:b0:t3:bestaetigt`);
    expect(zuweisungStatusId({ name: "Hans Müller", maId: "ma-777", tag: TAG, schichtKey: "b0:t3", status: "bestaetigt" }))
      .toBe(`${ZUWEISUNG_STATUS_PRAEFIX}ma-777:${TAG}:b0:t3:bestaetigt`);
  });

  it("les deux familles ne se confondent pas, meme par prefixe", () => {
    // `"zuweisung-status-woche:"` ne commence PAS par `"zuweisung-status:"` —
    // c'est le deux-points qui les separe, et c'est pour cela qu'une garde
    // `startsWith` reste juste.
    expect(ZUWEISUNG_STATUS_WOCHE_PRAEFIX.startsWith(ZUWEISUNG_STATUS_PRAEFIX)).toBe(false);
    expect(woche("ma-777").id.startsWith(ZUWEISUNG_STATUS_PRAEFIX)).toBe(false);
  });

  it("le reste de l'avis est inchange : meme typ, meme destinataire, meme ziel", () => {
    const a = woche("ma-777");
    expect(a.typ).toBe("zuweisung_status");
    expect(a.an).toBe("dispo:einsatzleiter");
    expect(a.prioritaet).toBe("info");
    expect(a.ziel).toEqual({ view: "plan", weekTag: TAG });
    expect(a.titel).toBe("Hans Müller: bestätigt");
    expect(Object.keys(a).sort()).toEqual(["an", "id", "prioritaet", "text", "titel", "typ", "ziel"]);
  });
});

describe("BUGS-947 L11 · la cloche ne sonne plus deux fois pour une semaine", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    // `setDemo(false)` : en demonstration la facade route vers le backend
    // `demo`, qui a son propre magasin.
    setDemo(false);
    if (_resetDemo) _resetDemo();
    setVerlaufAkteur({ name: "Hans Müller", rolle: "mitarbeiter" });
  });
  afterEach(() => { setVerlaufAkteur(null); });

  it("confirmer deux fois la meme semaine ne laisse qu'UNE ligne", async () => {
    await notificationsRepository.sende(woche("ma-777"));
    const un = await notificationsRepository.meldungenVomTyp(["zuweisung_status"]);
    expect(un).toHaveLength(1);
    await notificationsRepository.sende(woche("ma-777"));
    const deux = await notificationsRepository.meldungenVomTyp(["zuweisung_status"]);
    expect(deux, "LA SEMAINE A SONNE DEUX FOIS").toHaveLength(1);
    expect(deux[0].created_at, "le rejeu a rajeuni l'avis").toBe(un[0].created_at);
  });

  it("et deux homonymes gardent CHACUN sa ligne", async () => {
    await notificationsRepository.sende(woche("ma-111"));
    await notificationsRepository.sende(woche("ma-777"));
    const liste = await notificationsRepository.meldungenVomTyp(["zuweisung_status"]);
    expect(liste, "un homonyme a efface l'autre").toHaveLength(2);
  });

  it("sans `maId`, l'empilement d'hier revient — c'est bien le trou qui reste", async () => {
    // Mesure de ce que la ligne manquante de L09 coute encore : sans id, le
    // backend KV empile. La clef est posee, le trou est a l'appelant.
    await notificationsRepository.sende(woche(null));
    await notificationsRepository.sende(woche(null));
    const liste = await notificationsRepository.meldungenVomTyp(["zuweisung_status"]);
    expect(liste.length, "sans maId, l'avis devrait encore empiler").toBe(2);
  });
});
