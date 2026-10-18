// ============================================================
//  BUGS-947 · train 4, colonne PRÜFSTAND — UN ZEITRAUM A DEUX BORNES, ET LE
//  VERROU DU MOIS N'EN LISAIT QU'UNE.
//
//  D'OÙ VIENT CE BANC. La colonne « Code-Lesung » du Gate Sweep est à zéro
//  rouge depuis le 18.10 ; la colonne PRÜFSTAND, elle, en portait 362, et
//  personne n'était allé les lire. Celui-ci est le plus cher des vingt de la
//  famille CLOSED MONTH, parce qu'il parle d'argent :
//
//    BEWEIS-BANC-2026-12-03.jsonl:308 —
//    `2026-12-03|lnb|monat-zu|rechnungRepository.bestaetigen#kontrolle`
//    décembre 2026 CLOS, Zuordnung de 344,00 € sur le Leistungszeitraum
//    26.11.2026 → 09.12.2026 : l'oracle attend « refus », le banc obtient
//    « ok ».
//
//  LA CAUSE, LUE DANS LE CODE. `bestaetigen` posait la question du verrou sur
//  `zrVon` seul, `zeitraumZuordnen` sur `von` seul. Le mois de la borne de FIN
//  n'était jamais demandé. Un Leistungszeitraum à cheval sur la clôture
//  entrait donc son montant dans un mois déjà compté — ce que le verrou du
//  17.09 existe précisément pour empêcher, et la même famille que JOSAN-V2-F14
//  de L08 : des bornes filtrées sur leur seule date de début.
//
//  POURQUOI CE BANC NE REJOUE PAS DÉCEMBRE. Le LAUF 4 joue sous un jour
//  simulé (2026-12-03) ; une suite ordinaire tourne au jour réel, et
//  `abschlussRepository.schliessen` refuse un mois à venir — « Ein Monat in
//  der Zukunft wird nicht geschlossen ». Ce banc mesure donc la RÈGLE, sur des
//  mois révolus, et laisse au LAUF 4 le soin de rejouer le geste daté. La
//  règle est la même ; seuls les chiffres du calendrier changent.
//
//  CE QU'IL FAUT TENIR ENSEMBLE : le verrou doit mordre dès qu'UN des mois
//  touchés est clos, nommer CE mois-là, et ne pas mordre ailleurs — un verrou
//  qui refuse trop est aussi faux qu'un verrou qui laisse passer, et il coûte
//  plus cher à qui travaille.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { abschlussRepository } from "../../../modules/abschluss/repository.js";
import { rechnungRepository, RECHNUNG_ZUORDNUNG_KEY }
  from "../../../modules/ln/rechnungRepository.js";

const AKTEUR = "LN-Management";
const KEY = "27.07-02.08.26|0";

const schliesse = (monat) => abschlussRepository.schliessen({
  monat, akteur: "P-DP-CH Chefin", rolle: "chefin",
  notiz: "BUGS-947 train 4 · banc du Prüfstand" });

const zuordnung = async () => (await sGet(RECHNUNG_ZUORDNUNG_KEY, {})) || {};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("train 4 · Prüfstand — le verrou du mois lit les DEUX bornes du Zeitraum", () => {
  it("LE DÉFAUT MESURÉ : le mois de FIN est clos, et la Zuordnung est REFUSÉE", async () => {
    await schliesse("2026-08");
    await expect(rechnungRepository.bestaetigen({
      key: KEY, nr: "RE-VT2609-9001", betrag: 34400, akteur: "Carla Ihde",
      baustelle: "VT2609-B01 Frankfurt", manuell: false,
      zrVon: "2026-07-26", zrBis: "2026-08-09",
    })).rejects.toThrow(/2026-08 ist geschlossen/);
    expect(await zuordnung(), "et rien ne s'est écrit").toEqual({});
  });

  it("le message nomme le mois CLOS, pas le premier mois venu", async () => {
    await schliesse("2026-08");
    await expect(rechnungRepository.bestaetigen({
      key: KEY, nr: "RE-1", betrag: 1000, akteur: AKTEUR,
      zrVon: "2026-07-26", zrBis: "2026-08-09",
    })).rejects.toThrow(/Monat 2026-08 /);
  });

  it("zeitraumZuordnen tombait par la même porte, et tient de la même façon", async () => {
    await schliesse("2026-08");
    await expect(rechnungRepository.zeitraumZuordnen({
      nr: "RE-2", betrag: 9000, keys: [KEY],
      von: "2026-07-26", bis: "2026-08-09", akteur: AKTEUR, baustellen: ["BAU-A"],
    })).rejects.toThrow(/2026-08 ist geschlossen/);
    expect(await zuordnung()).toEqual({});
  });

  it("la borne de DÉBUT close refuse toujours — l'ancien cas n'est pas perdu", async () => {
    await schliesse("2026-07");
    await expect(rechnungRepository.bestaetigen({
      key: KEY, nr: "RE-3", betrag: 1000, akteur: AKTEUR,
      zrVon: "2026-07-26", zrBis: "2026-08-09",
    })).rejects.toThrow(/Monat 2026-07 /);
  });

  it("ET IL NE MORD PAS AILLEURS : août clos, un Zeitraum tout en juillet PASSE", async () => {
    await schliesse("2026-08");
    await rechnungRepository.bestaetigen({
      key: KEY, nr: "RE-4", betrag: 1000, akteur: AKTEUR,
      zrVon: "2026-07-20", zrBis: "2026-07-26",
    });
    expect((await zuordnung())[KEY].nr, "un mois ouvert reste ouvert").toBe("RE-4");
  });

  it("un mois du MILIEU, clos, mord aussi — la règle n'est pas « les deux bouts »", async () => {
    await schliesse("2026-08");
    await expect(rechnungRepository.bestaetigen({
      key: KEY, nr: "RE-5", betrag: 1000, akteur: AKTEUR,
      zrVon: "2026-07-20", zrBis: "2026-09-10",
    })).rejects.toThrow(/Monat 2026-08 /);
  });

  it("l'année se franchit sans dériver : 12 → 1 change d'année", async () => {
    await schliesse("2026-01");
    await expect(rechnungRepository.bestaetigen({
      key: KEY, nr: "RE-6", betrag: 1000, akteur: AKTEUR,
      zrVon: "2025-12-28", zrBis: "2026-01-03",
    })).rejects.toThrow(/Monat 2026-01 /);
  });

  it("sans Zeitraum, il n'y a pas de mois à juger : une absence n'est pas une faute", async () => {
    await schliesse("2026-08");
    await rechnungRepository.bestaetigen({
      key: KEY, nr: "RE-7", betrag: 1000, akteur: AKTEUR,
    });
    expect((await zuordnung())[KEY].nr).toBe("RE-7");
  });

  it("une borne de fin SEULE se juge quand même", async () => {
    await schliesse("2026-08");
    await expect(rechnungRepository.bestaetigen({
      key: KEY, nr: "RE-8", betrag: 1000, akteur: AKTEUR,
      zrVon: null, zrBis: "2026-08-09",
    })).rejects.toThrow(/Monat 2026-08 /);
  });
});
