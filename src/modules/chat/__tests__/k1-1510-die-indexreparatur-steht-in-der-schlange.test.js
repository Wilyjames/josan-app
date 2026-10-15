// ============================================================
//  15.10.2026 (LAUF 4 · K1) — LA RÉPARATION D'INDEX ENTRE DANS LA FILE.
//
//  LE DÉFAUT MESURÉ. `abteilungPosteingang` est déclarée `nurLesen`
//  (`repository.js:1141`), donc HORS de la file `chat:schreiben` — décision du
//  23.09, juste, et gardée par le banc
//  `be-2309-die-lesungen-stehen-nicht-in-der-schlange`. Mais sa branche de
//  réparation du n°442 appelle `chatIndexEintragen` (`:123-137`), qui fait
//  `sGet` puis `sSet` sur `state:chatindex` SANS sérialisation propre — et son
//  autre appelant, `senden` (`:235`), est DANS la file. Deux chemins, une seule
//  clef, lecture-modification-écriture entrelaçable : une entrée d'index
//  pouvait se PERDRE, c'est-à-dire exactement le dommage que le n°442 nomme
//  (« l'index est le seul chemin du backup vers les blobs »).
//
//  LA CAUSE DE FOND, ET ELLE DÉPASSE CE FICHIER : `nurLesen` ne veut pas dire
//  « n'écrit pas ». Pour `seriellesRepository` il exempte de la FILE
//  (`storage.js:1537`) ; pour `mitWache` il exempte de la GARDE DE DROIT
//  (`torwache.js:93`). Le commentaire de la déclaration promettait pourtant
//  que « les quatre methodes nommees ne font que lire (`sGet`) », et le MÊME
//  fichier disait l'inverse cent lignes plus bas (`:1008-1013`, « ET LA
//  RÉPARATION SE DIT. Elle écrit l'index de la sauvegarde »).
//
//  CE QUE CE BANC GARDE, et qu'aucun autre ne tenait :
//   ① la réparation attend la file : une lecture qui doit réparer passe
//      derrière une écriture en cours, au lieu d'écraser son travail ;
//   ② elle répare quand même, au retour de la lecture — le n°442 l'exige ;
//   ③ et le chemin ORDINAIRE reste hors file : un Posteingang qui n'a rien à
//      réparer revient pendant que la file est bloquée, comme le 23.09 l'a
//      décidé. Les deux contraintes sont vraies ensemble, et c'est le seul
//      point de ce banc : la première sans la troisième serait une régression.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, sSet, sSeriell } from "../../../lib/storage.js";
import { abteilungKonvId } from "../logic.js";
import { chatRepository, CHAT_KONV_KEY } from "../repository.js";

const STAMM = { mitarbeiter: [{ id: "m02", name: "M02 Emre Kaya" }] };
const KURZ = (p, ms) => Promise.race([p.then(() => "revenu"), new Promise((r) => setTimeout(() => r("attend"), ms))]);

/** Un fil posé sans passer par l'envoi : le blob seul, pas d'index. */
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
afterEach(() => setDemo(false));

describe("K1 15.10 — la réparation d'index de `abteilungPosteingang` est sérialisée", () => {
  it("① une lecture qui doit RÉPARER attend la file, et ② répare quand elle l'obtient", async () => {
    const konvId = await fadenOhneIndex("kraftstoff", "M02 Emre Kaya", "Die Tankkarte fehlt.");
    expect(await sGet("state:chatindex", []), "l'index ne connaît pas encore le fil").not.toContain(konvId);

    let frei;
    const sperre = sSeriell("chat:schreiben", () => new Promise((r) => { frei = r; }));
    try {
      const lecture = chatRepository.abteilungPosteingang({ drole: "kraftstoff" });
      // ① LA MORSURE : avant le correctif, cette lecture écrivait l'index
      // immédiatement, par-dessus ce que la file était en train de faire.
      expect(await KURZ(lecture, 400),
        "la réparation doit attendre la file : sans cela elle écrase l'écriture en cours").toBe("attend");
      expect(await sGet("state:chatindex", []),
        "et rien n'est écrit tant que la file n'est pas libre").not.toContain(konvId);
      frei();
      await sperre;
      // ② ET ELLE RÉPARE : le n°442 exige que la boîte répare au passage.
      expect(await KURZ(lecture, 4000), "la lecture revient une fois la file libérée").toBe("revenu");
      const boite = await lecture;
      expect(boite.map((f) => f.konvId), "le fil est bien dans la boîte").toContain(konvId);
      expect(await sGet("state:chatindex", []),
        "et l'index le porte, sinon le backup le perd (n°442)").toContain(konvId);
    } finally {
      if (frei) frei();
    }
  });

  it("③ un Posteingang qui n'a RIEN à réparer reste hors file (décision du 23.09)", async () => {
    // Le fil est posé par l'envoi, donc déjà à l'index : aucune réparation.
    const konvId = abteilungKonvId("kraftstoff", "M02 Emre Kaya");
    await chatRepository.senden(konvId, { text: "Alles gut", vonName: "M02 Emre Kaya", vonId: "m02" });
    expect(await sGet("state:chatindex", [])).toContain(konvId);

    let frei;
    const sperre = sSeriell("chat:schreiben", () => new Promise((r) => { frei = r; }));
    try {
      expect(await KURZ(chatRepository.abteilungPosteingang({ drole: "kraftstoff" }), 400),
        "la lecture ordinaire ne fait toujours pas la queue").toBe("revenu");
    } finally {
      if (frei) frei();
      await sperre;
    }
  });
});
