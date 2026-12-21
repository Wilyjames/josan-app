// ============================================================
//  A22 · LA PREUVE DEMANDÉE PAR M5 (…eki0) ET M4 (…6nak) : faut-il une ligne
//  chez l'appelant pour que le maId atteigne la porte « Ganze Woche » ?
//
//  RÉPONSE : NON. Ce banc NE PEUT PAS être rouge sans la ligne, parce que la
//  greffe de la porte (@c1353b6902) couvre déjà le cas — et il montre, en
//  prime, que la ligne proposée NE SERAIT PAS INERTE : `args.maId` ne sert pas
//  qu'à la clé, il nourrit AUSSI la garde de droits (repository.js l.396).
//
//  Tout ici appelle le VRAI chemin : la vraie commande, la vraie porte, le vrai
//  magasin de démo. Rien n'est lu dans le source.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
const B = await import("../../../data/backendFlag.js");
const { A22_SCHALTER } = await import("../homonymSchluessel.js");
const { wKey } = await import("../logic.js");
const R = await import("../repository.js");
const { wocheBestaetigen: wocheBefehl } = await import("../befehle.js");

const TAG = "12.10-18.10.26";
const NOM = "Anna Schmidt";
const ID = "ma-0002";
const an = () => B._readFromFuerBank({ [A22_SCHALTER]: "an" });
const aus = () => B._readFromFuerBank({});
const week = { tag: TAG, monday: "2026-10-12", days: [] };
//  UN TAG PAR CAS : le magasin de démo VIT d'un cas à l'autre, et la greffe garde — exprès —
//  la clé d'une entrée déjà écrite. Deux cas sur le même tag se marcheraient dessus.
const faellige = () => ([
  { schichtKey: "0:0:0", snap: null, maId: ID },
  { schichtKey: "0:1:0", snap: null, maId: ID },
]);

beforeEach(() => { aus(); setDemo(true); setVerlaufAkteur(null); });
afterEach(() => { B._readFromFuerBank(null); setVerlaufAkteur(null); });

describe("A22 · ce que l'appelant passe VRAIMENT à la porte", () => {
  // ① LA MESURE QUE M5 A DEMANDÉE : les arguments reçus par la porte, AUS et AN.
  it("la commande « Ganze Woche » n'envoie AUCUN maId de tête — il voyage dans faellige", async () => {
    const vu = [];
    const alt = R.bestaetigungRepository.wocheBestaetigen;
    R.bestaetigungRepository.wocheBestaetigen = async (a) => { vu.push(a); return { n: 2 }; };
    try {
      aus(); await wocheBefehl({ week, name: NOM, faellige: faellige() });
      an();  await wocheBefehl({ week, name: NOM, faellige: faellige() });
    } finally { R.bestaetigungRepository.wocheBestaetigen = alt; }

    expect(vu.length).toBe(2);
    for (const a of vu) {
      expect(a.maId).toBeNull();                       // AUS comme AN : pas de maId de tête
      expect(a.faellige.map((f) => f.maId)).toEqual([ID, ID]);   // il est là, dans la liste
    }
  });

  // ② POURQUOI LE BANC NE PEUT PAS ÊTRE ROUGE : la porte s'en sort seule.
  it("AUS : la semaine s'écrit sous la clé par NOM — exactement comme hier", async () => {
    const t = "19.10-25.10.26";
    aus();
    await R.bestaetigungRepository.wocheBestaetigen({ tag: t, name: NOM, faellige: faellige(), alleSchichten: [] });
    const conf2 = await R.bestaetigungRepository.list(t).then((d) => d.conf2);
    expect(Object.keys(conf2)).toEqual([wKey(t, NOM)]);
  });

  it("AN : la semaine s'écrit sous la clé par maId, SANS que l'appelant ait rien passé", async () => {
    const t = "26.10-01.11.26";
    an();
    await R.bestaetigungRepository.wocheBestaetigen({ tag: t, name: NOM, faellige: faellige(), alleSchichten: [] });
    const conf2 = await R.bestaetigungRepository.list(t).then((d) => d.conf2);
    expect(Object.keys(conf2)).toEqual([`${t}_${ID}`]);          // la greffe a lu faellige, personne ne lui a rien dit
    expect(conf2[`${t}_${ID}`].name).toBe(NOM);                  // et elle a inscrit le nom dedans
  });
});

describe("A22 · ce que la ligne proposée changerait VRAIMENT", () => {
  // ③ ELLE N'EST PAS INERTE : args.maId nourrit la garde de droits (l.396).
  it("un Mitarbeiter sous un AUTRE nom est refusé aujourd'hui — et passerait si l'appelant posait le maId", async () => {
    const t = "02.11-08.11.26";
    an();
    setVerlaufAkteur({ drole: "mitarbeiter", name: "Anna Schmidt-Berger", maId: ID });
    const args = { tag: t, name: NOM, faellige: faellige(), alleSchichten: [] };

    // AUJOURD'HUI (sans la ligne) : pas d'args.maId → la garde ne voit que les noms, qui diffèrent.
    await expect(R.bestaetigungRepository.wocheBestaetigen({ ...args }))
      .rejects.toThrow(/Nur die eigene Schicht/);

    // AVEC la ligne (args.maId = maIdAusFaellige(faellige)) : la garde reçoit le maId et laisse passer.
    await R.bestaetigungRepository.wocheBestaetigen({ ...args, maId: ID });
    const conf2 = await R.bestaetigungRepository.list(t).then((d) => d.conf2);
    expect(Object.keys(conf2)).toEqual([`${t}_${ID}`]);
  });
});
