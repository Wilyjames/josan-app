// ============================================================
//  n°442 — LE COURRIER QUI N'ARRIVAIT JAMAIS, ET QUE PERSONNE NE CHERCHAIT.
//
//  ORDRE DE LE PROPRIÉTAIRE (12.09.2026) : « il faut corriger ça », après le constat
//  qu'une conversation posée dans le magasin se voit du côté de l'homme et
//  reste invisible du côté de la Disposition.
//
//  LE DÉFAUT. `state:chatindex` est né le 23.07 pour la SAUVEGARDE : le
//  magasin n'offre aucune porte de listage, et rien ne menait aux blobs
//  `chat:konv:*`. Il a donc été écrit comme un appui de confort, au mieux,
//  sous un `catch` muet. Puis l'écran de réception de la Disposition est
//  arrivé, et il n'a lu que lui. L'index est devenu le chemin de VISIBILITÉ du
//  bureau sans jamais cesser d'être traité comme un accessoire.
//
//  CE QUE CELA COÛTAIT, et pourquoi personne ne l'aurait vu : une seule
//  écriture d'index manquée, et le message de l'homme est posé, durable,
//  parfaitement lisible de SON côté — son écran recalcule les dix
//  identifiants sans index — et invisible du bureau POUR TOUJOURS. L'homme
//  voit son message parti. Le bureau voit une boîte vide. Les deux ont raison,
//  et aucun des deux n'a de motif de chercher. La même entrée manquante
//  emportait le fil hors de la sauvegarde, donc hors de toute restauration.
//
//  CE QUE CE BANC GARDE :
//   ① un fil posé SANS passer par l'envoi — ce que fait un semis, ce que fait
//     une restauration partielle, ce que laisse une écriture d'index manquée —
//     arrive quand même dans la boîte du bureau ;
//   ② le bureau le RÉPARE au passage, pour que la sauvegarde le retrouve ;
//   ③ un homme qui n'est plus au registre ne perd pas son courrier : l'index
//     reste la mémoire de ce que le calcul ne peut plus deviner ;
//   ④ les droits ne bougent pas d'un pouce : le calcul n'ouvre aucune boîte
//     que la règle du n°440 fermait.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { abteilungKonvId } from "../logic.js";
import { chatRepository, CHAT_KONV_KEY, chatIndexEintragen } from "../repository.js";

const STAMM = {
  mitarbeiter: [
    { id: "m01", name: "M01 Jonas Weber" },
    { id: "m02", name: "M02 Emre Kaya" },
  ],
};

/** Poser un fil comme le ferait un semis ou une restauration : le blob seul. */
async function fadenOhneIndex(abteilungId, nom, text) {
  const konvId = abteilungKonvId(abteilungId, nom);
  await sSet(CHAT_KONV_KEY(konvId), {
    messages: [{ id: "c-" + konvId, text, vonName: nom, vonId: null, vonRolle: null,
      ts: "2026-09-25T07:12:00.000Z", gelesenVon: [], gepinnt: false,
      dateiName: null, dateiId: null, sendeSchluessel: null }],
  });
  return konvId;
}

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  await sSet("app:stammdaten", STAMM);
});

describe("n°442 ① — la boîte du bureau ne dépend plus d'un index tenu au mieux", () => {
  it("un fil posé sans passer par l'envoi arrive quand même dans la boîte", async () => {
    const konvId = await fadenOhneIndex("lohn", "M01 Jonas Weber", "Der Nachtzuschlag fehlt.");
    // L'index est VIDE : c'est exactement l'état que laissait une écriture manquée.
    expect(await sGet("state:chatindex", null)).toBeNull();

    const boite = await chatRepository.abteilungPosteingang({ drole: "lohn" });
    expect(boite.map((f) => f.konvId)).toContain(konvId);
    const fil = boite.find((f) => f.konvId === konvId);
    expect(fil.wer).toBe("M01 Jonas Weber");
    expect(fil.abteilungId).toBe("lohn");
    expect(fil.anzahl).toBe(1);
  });

  it("② le bureau répare l'index au passage, pour que la sauvegarde le retrouve", async () => {
    const konvId = await fadenOhneIndex("kraftstoff", "M02 Emre Kaya", "Die Tankkarte wurde gesperrt.");
    await chatRepository.abteilungPosteingang({ drole: "kraftstoff" });
    const idx = await sGet("state:chatindex", []);
    expect(idx, "le fil doit être entré à l'index, sinon le backup le perd").toContain(konvId);
  });

  it("②bis TRAIN 2 : la réparation est une écriture, et elle demande le droit du fil", async () => {
    // LE CHEMIN QUI FAIT ROUGIR LA GARDE (17.10.2026, le propriétaire : « une porte
    // qui écrit demande un droit ») : l'appel par `abteilungIds` explicites
    // ouvre la LECTURE d'une Abteilung sans que `drole` y soit admis — c'est
    // le seul chemin de production où le lecteur n'est pas un ayant droit du
    // fil. Il LIT la boîte, et il ne répare PAS l'index : l'écriture attend
    // un ayant droit (« vice versa », 12.09 — qui reçoit le courrier peut
    // écrire, et personne d'autre).
    const konvId = await fadenOhneIndex("kraftstoff", "M02 Emre Kaya", "Die Tankkarte wurde gesperrt.");
    const boite = await chatRepository.abteilungPosteingang({ drole: null, abteilungIds: ["kraftstoff"] });
    expect(boite.map((f) => f.konvId), "la lecture reste ouverte").toContain(konvId);
    expect(await sGet("state:chatindex", null),
      "mais l'index n'a pas été écrit par un lecteur sans droit").toBeNull();

    // L'ayant droit du fil passe ensuite : la réparation s'écrit (cas ②).
    await chatRepository.abteilungPosteingang({ drole: "kraftstoff" });
    expect(await sGet("state:chatindex", [])).toContain(konvId);
  });

  it("un fil SANS message n'entre ni dans la boîte ni à l'index", async () => {
    const konvId = abteilungKonvId("lohn", "M01 Jonas Weber");
    await sSet(CHAT_KONV_KEY(konvId), { messages: [] });
    const boite = await chatRepository.abteilungPosteingang({ drole: "lohn" });
    expect(boite.map((f) => f.konvId)).not.toContain(konvId);
    expect(await sGet("state:chatindex", [])).not.toContain(konvId);
  });
});

describe("n°442 ③ — l'index reste la mémoire de ce que le calcul ne sait plus", () => {
  it("le courrier d'un homme qui a quitté la maison ne disparaît pas de la boîte", async () => {
    // Il a écrit, puis son nom est sorti du registre. Le calcul ne peut plus
    // l'atteindre ; l'index, lui, s'en souvient.
    const konvId = await fadenOhneIndex("verwaltung", "M99 Alte Kollegin", "Bitte um meine Papiere.");
    await chatIndexEintragen(konvId);
    const boite = await chatRepository.abteilungPosteingang({ drole: "verwaltung" });
    expect(boite.map((f) => f.konvId)).toContain(konvId);
    expect(boite.find((f) => f.konvId === konvId).wer).toBe("M99 Alte Kollegin");
  });
});

describe("n°442 ④ — le calcul n'ouvre aucune porte que la règle fermait", () => {
  it("un profil sans lien direct avec les hommes n'a toujours aucune boîte", async () => {
    await fadenOhneIndex("lohn", "M01 Jonas Weber", "Der Nachtzuschlag fehlt.");
    for (const r of ["statistiker", "teamleiter", "projektmanager"]) {
      expect(await chatRepository.abteilungPosteingang({ drole: r }), r).toEqual([]);
    }
  });

  it("le Kraftstoff ne lit pas le courrier adressé à la Lohnbuchhaltung", async () => {
    const lohnId = await fadenOhneIndex("lohn", "M01 Jonas Weber", "Der Nachtzuschlag fehlt.");
    const boite = await chatRepository.abteilungPosteingang({ drole: "kraftstoff" });
    expect(boite.map((f) => f.konvId)).not.toContain(lohnId);
  });
});

describe("n°442 — l'écriture de l'index ne se tait plus", () => {
  it("elle dit ce qu'elle a fait : posée, déjà là, ou refusée", async () => {
    expect(await chatIndexEintragen("")).toEqual({ ok: false, grund: "kein konvId" });
    expect(await chatIndexEintragen("a_lohn_m01-jonas-weber")).toEqual({ ok: true, neu: true });
    expect(await chatIndexEintragen("a_lohn_m01-jonas-weber")).toEqual({ ok: true, schon: true });
  });
});
