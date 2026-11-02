// ============================================================
//  LAUF 4 · D-IDEM ㉒ · PORTE `verwaltungRepository.schulungSpeichern`
//  GARDE INERTE SUR LA CRÉATION : `src/modules/verwaltung/repository.js`
//  CE QUE LE SECOND GESTE DOUBLE : 2 formations identiques sur le MÊME homme,
//  et **DEUX FOIS LES KOSTEN** — une formation payée deux fois. 💰
//
//  TROUVÉE PAR BALAYAGE, pas par accusation : elle n'est pas dans
//  `BEFUNDE-M4-PART-D-APP.jsonl`. Elle sort du balayage de la famille « un
//  chiffre doublé par un rejeu » sur les 513 portes écrivantes du Gate Sweep.
//
//  LA CAUSE, mot pour mot celle des douze premières portes de ce lot :
//    const alt = s.id && S.schulungen.find((x) => x.id === s.id);
//  la garde protège une MODIFICATION rejouée et reste INERTE sur une
//  CRÉATION. Clause ② est le témoin contraire : avec un `id`, rien ne double.
//
//  POURQUOI PAS UNE GARDE DE CONTENU : un homme REFAIT une formation — un
//  recyclage SiGe tous les ans, le même thème, le même formateur, le même
//  prix — et `ablaufAm` existe précisément pour ça. Refuser sur le contenu
//  perdrait un recyclage RÉEL, celui qui prouve qu'un homme est à jour.
//  Clause ⑤ est ce témoin.
//
//  À blanc : MEM, mode démo, horloge réelle, aucun réseau, aucune base.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { sGet } from "../../lib/storage.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../../modules/verwaltung/repository.js";
import { monde, deuxFois, somme } from "./_didem-banc.js";

const PORTE = "verwaltungRepository.schulungSpeichern";

/** Un recyclage SiGe à 350 €, posé sur l'homme ma-1. Aucun `id` : c'est une
 *  CRÉATION, le seul chemin qu'un double clic emprunte. */
const SCHULUNG = { mitarbeiterId: "ma-1", thema: "SiGe-Unterweisung 2026",
  von: "2026-11-26", bis: "2026-11-26", kosten: 350, bezahlt: "bezahlt",
  baustelle: "Baustelle Nord" };
const RUF = "ruf-schulung-2026-11-26-ma1-sige-01";

const schulungen = async () => ((await sGet(VERWALTUNG_KEY, {})).schulungen) || [];

describe(`LAUF 4 · D-IDEM ㉒ · ${PORTE} — 350 € de formation enregistrés deux fois font 700 €`, () => {
  beforeEach(async () => { await monde(); });

  it("① LA GARDE EST INERTE SUR LA CRÉATION — sans clef, le second envoi écrit, et les Kosten doublent", async () => {
    await deuxFois(verwaltungRepository.schulungSpeichern, { ...SCHULUNG });
    const s = await schulungen();
    expect(s.length, `${PORTE} : sans clef, ${s.length} formation(s) pour un geste`).toBe(2);
    expect(somme(s, "kosten"),
      `${PORTE} : la maison paie ${somme(s, "kosten")} € au lieu de 350 €`).toBe(700);
  });

  it("② LE TÉMOIN CONTRAIRE — le chemin GARDÉ tient : avec un id, rien ne double", async () => {
    await deuxFois(verwaltungRepository.schulungSpeichern, { ...SCHULUNG, id: "sch-1" });
    const s = await schulungen();
    expect(s.length, `${PORTE} : le chemin gardé ne doit jamais doubler`).toBe(1);
    expect(somme(s, "kosten")).toBe(350);
  });

  it("③ LA CORRECTION : le MÊME ENVOI livré deux fois n'est QU'UNE formation", async () => {
    const { un, deux } = await deuxFois(verwaltungRepository.schulungSpeichern,
      { ...SCHULUNG, clientRequestId: RUF });
    const s = await schulungen();
    expect(s.length, `${PORTE} : ${s.length} formation(s) pour un seul envoi`).toBe(1);
    expect(somme(s, "kosten"), "la formation est comptée une seule fois").toBe(350);
    expect(deux.id).toBe(un.id);
  });

  it("④ ET RIEN DE LÉGITIME N'EST REFUSÉ — un recyclage l'an suivant reste une formation de plus", async () => {
    // `ablaufAm` existe pour ça : une habilitation expire et se REFAIT.
    await verwaltungRepository.schulungSpeichern({ ...SCHULUNG, clientRequestId: `${RUF}-a` });
    await verwaltungRepository.schulungSpeichern({ ...SCHULUNG, von: "2027-11-25",
      bis: "2027-11-25", clientRequestId: `${RUF}-b` });
    const s = await schulungen();
    expect(s.length, `${PORTE} : un recyclage voulu doit rester une formation de plus`).toBe(2);
    expect(somme(s, "kosten")).toBe(700);
  });

  it("⑤ ET LES GARDES DE LA MAISON PARLENT TOUJOURS AVANT LA CLEF", async () => {
    await expect(verwaltungRepository.schulungSpeichern({ ...SCHULUNG, thema: "   ",
      clientRequestId: RUF })).rejects.toThrow("Thema ist Pflicht");
    await expect(verwaltungRepository.schulungSpeichern({ ...SCHULUNG, kosten: -5,
      clientRequestId: RUF })).rejects.toThrow("Kosten dürfen nicht negativ sein");
    expect(await schulungen()).toHaveLength(0);
  });
});
