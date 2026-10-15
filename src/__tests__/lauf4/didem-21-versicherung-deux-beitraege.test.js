// ============================================================
//  LAUF 4 · D-IDEM ㉑ · PORTE `fuhrparkRepository.versicherungSpeichern`
//  GARDE INERTE SUR LA CRÉATION : `src/modules/fuhrpark/repository.js`
//  CE QUE LE SECOND GESTE DOUBLE : 2 contrats d'assurance sur le MÊME
//  véhicule, et **DEUX FOIS LE BEITRAG** — une prime payée deux fois. 💰
//
//  COMMENT CETTE PORTE A ÉTÉ TROUVÉE, et c'est ce qui compte pour la suite :
//  elle n'est PAS dans `BEFUNDE-M4-PART-D-APP.jsonl`. Personne ne l'avait
//  accusée. Elle sort d'un BALAYAGE de la famille « un chiffre doublé par un
//  rejeu » sur les portes ÉCRIVANTES du Gate Sweep — 672 portes au registre,
//  513 écrivantes, 27 qui écrivent un chiffre qui s'additionne, 15 déjà
//  gardées, 12 candidats, et celle-ci est l'un des trois que la mesure
//  retient. La famille n'était donc PAS fermée.
//
//  LA CAUSE EST CELLE DES DOUZE PREMIÈRES PORTES DE CE LOT, mot pour mot :
//    const alt = v.id && (S.versicherungen || []).find((x) => x.id === v.id);
//  **la garde protège une MODIFICATION rejouée et reste inerte sur une
//  CRÉATION, qui n'a pas encore d'id.** Clause ② est le témoin contraire :
//  avec un `id`, rien ne double — la règle de la maison est juste, c'est son
//  ARMEMENT qui manque au chemin de la création.
//
//  POURQUOI PAS UNE GARDE DE CONTENU : un véhicule change d'assureur, et
//  deux contrats peuvent se suivre sur la même voiture — c'est même le cas
//  normal (`von`/`bis`). Et `beitragBisJanuar`/`statusBisJanuar` disent que
//  cette porte porte DEUX périodes à la fois : refuser sur le contenu
//  perdrait un contrat RÉEL. Clause ④ est ce témoin.
//
//  À blanc : MEM, mode démo, horloge réelle, aucun réseau, aucune base.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { sGet, sSet } from "../../lib/storage.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../../modules/fuhrpark/repository.js";
import { monde, journal, deuxFois, somme } from "./_didem-banc.js";

const PORTE = "fuhrparkRepository.versicherungSpeichern";

/** Une assurance à 480 € l'an sur le véhicule F1. Aucun `id` : c'est une
 *  CRÉATION, le seul chemin qu'un double clic emprunte. */
const POLICE = { fahrzeugId: "F1", kennzeichen: "B-JO 1234",
  versicherungsnummer: "VS-2026-00041", von: "2026-01-01", bis: "2026-12-31",
  beitrag: 480, status: "aktiv" };
const RUF = "ruf-vers-2026-f1-vs41-01";

const polices = async () => ((await sGet(FUHRPARK_KEY, {})).versicherungen) || [];

/** La porte refuse un `fahrzeugId` inconnu, et c'est juste : on sème le
 *  véhicule, et rien d'autre. */
const semerLeVehicule = async () => {
  const S = await sGet(FUHRPARK_KEY, {});
  await sSet(FUHRPARK_KEY, { ...S, fahrzeuge: [{ id: "F1", kennzeichen: "B-JO 1234" }],
    versicherungen: [], ereignisse: [], kfzKosten: [] });
};

describe(`LAUF 4 · D-IDEM ㉑ · ${PORTE} — 480 € de prime enregistrés deux fois font 960 €`, () => {
  beforeEach(async () => { await monde(); await semerLeVehicule(); });

  it("① LA GARDE EST INERTE SUR LA CRÉATION — sans clef, le second envoi écrit, et la prime double", async () => {
    await deuxFois(fuhrparkRepository.versicherungSpeichern, { ...POLICE });
    const p = await polices();
    expect(p.length, `${PORTE} : sans clef, ${p.length} contrat(s) pour un geste`).toBe(2);
    expect(somme(p, "beitrag"),
      `${PORTE} : le parc paie ${somme(p, "beitrag")} € de prime au lieu de 480 €`).toBe(960);
  });

  it("② LE TÉMOIN CONTRAIRE — le chemin GARDÉ tient : avec un id, rien ne double", async () => {
    // La règle de la maison est juste ; c'est son armement qui manque au
    // chemin de la création. Avec un `id`, le second envoi MODIFIE.
    await deuxFois(fuhrparkRepository.versicherungSpeichern, { ...POLICE, id: "vs-1" });
    const p = await polices();
    expect(p.length, `${PORTE} : le chemin gardé ne doit jamais doubler`).toBe(1);
    expect(somme(p, "beitrag")).toBe(480);
  });

  it("③ LA CORRECTION : le MÊME ENVOI livré deux fois n'est QU'UN contrat", async () => {
    const { un, deux } = await deuxFois(fuhrparkRepository.versicherungSpeichern,
      { ...POLICE, clientRequestId: RUF });
    const p = await polices();
    expect(p.length, `${PORTE} : ${p.length} contrat(s) pour un seul envoi`).toBe(1);
    expect(somme(p, "beitrag"), "la prime est comptée une seule fois").toBe(480);
    expect(deux.id).toBe(un.id);
  });

  it("④ ET LA TRACE NE DOUBLE PAS : une seule ligne « versicherung_angelegt »", async () => {
    await deuxFois(fuhrparkRepository.versicherungSpeichern, { ...POLICE, clientRequestId: RUF });
    const j = await journal("fuhrpark", "versicherung_angelegt");
    expect(j.length, `${PORTE} : ${j.length} ligne(s) pour un seul contrat`).toBe(1);
  });

  it("⑤ ET RIEN DE LÉGITIME N'EST REFUSÉ — deux contrats successifs restent deux", async () => {
    // Un véhicule change d'assureur : c'est le cas NORMAL, pas un doublon.
    await fuhrparkRepository.versicherungSpeichern({ ...POLICE, clientRequestId: `${RUF}-a` });
    await fuhrparkRepository.versicherungSpeichern({ ...POLICE, versicherungsnummer: "VS-2027-00099",
      von: "2027-01-01", bis: "2027-12-31", beitrag: 510, clientRequestId: `${RUF}-b` });
    const p = await polices();
    expect(p.length, `${PORTE} : deux contrats successifs doivent rester deux`).toBe(2);
    expect(somme(p, "beitrag")).toBe(990);
  });

  it("⑥ ET LES GARDES DE LA MAISON PARLENT TOUJOURS AVANT LA CLEF", async () => {
    await expect(fuhrparkRepository.versicherungSpeichern({ ...POLICE, fahrzeugId: "F-inconnu",
      clientRequestId: RUF })).rejects.toThrow("Fahrzeug wählen");
    await expect(fuhrparkRepository.versicherungSpeichern({ ...POLICE, versicherungsnummer: "  ",
      clientRequestId: RUF })).rejects.toThrow("Versicherungsnummer ist Pflicht");
    expect(await polices()).toHaveLength(0);
  });
});
