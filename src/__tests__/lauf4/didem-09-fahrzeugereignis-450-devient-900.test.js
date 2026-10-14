// ============================================================
//  LAUF 4 · D-IDEM ⑨ · PORTE `fuhrparkRepository.ereignisSpeichern`
//  GARDE INERTE : `src/modules/fuhrpark/repository.js:592`
//  CE QUE LE SECOND GESTE DOUBLE : 2 événements de véhicule, **900 € au lieu
//  de 450 €**, et 2 lignes `fahrzeug_ereignis_angelegt` au Verlauf.
//  LE GESTE QUI LES DOUBLE : la même panne déclarée deux fois — double clic
//  sur « Ereignis speichern », F5 pendant l'envoi, rejeu de la file
//  hors-ligne. Aucun de ces envois ne porte d'`id`.
//
//  LA CAUSE, ÉCRITE À LA LIGNE 592 :
//      const alt = ereignis.id && S.ereignisse.find((e) => e.id === ereignis.id);
//  Le patron des douze portes : inerte sur une création, qui n'a pas d'id.
//
//  CE QUE LE DOUBLON COÛTE ICI : un événement de véhicule porte un montant
//  (`kosten`, validé par `ereignisFehler`, logic.js:542) et il entre dans le
//  récapitulatif du véhicule aux côtés des Kfz-Kosten. C'est la QUATRIÈME des
//  portes de ce lot qui porte de l'argent — et la seconde du Fuhrpark, après
//  `kfzKostenSpeichern`.
//
//  CE BANC EST **ROUGE PAR DESSEIN** ; il passe au vert avec la forme
//  d'idempotence retenue par Wilfrid (§6 point 2 ; recommandation (a)).
//
//  À blanc : MEM, mode démo, aucun réseau, aucune base.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { sGet } from "../../lib/storage.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../../modules/fuhrpark/repository.js";
import { monde, registreDitVert, journalTous, somme, deuxFois } from "./_didem-banc.js";

const PORTE = "fuhrparkRepository.ereignisSpeichern";
const LIGNE = "src/modules/fuhrpark/repository.js:592";

/** Une panne à 450 €, le 26.11, sur le véhicule F1. Aucun `id`. */
const EREIGNIS = { fahrzeugId: "F1", typ: "panne", datum: "2026-11-26",
  beschreibung: "Lichtmaschine ausgefallen, Abschleppen", kosten: 450 };

const ereignisse = async () => ((await sGet(FUHRPARK_KEY, {})).ereignisse) || [];

describe(`LAUF 4 · D-IDEM ⑨ · ${PORTE} — une panne à 450 € déclarée deux fois coûte 900 €`, () => {
  beforeEach(() => monde());

  it("① LE REGISTRE déclare cette porte VERTE sur DOUBLE CLICK et sur IDEMPOTENCE", () => {
    const r = registreDitVert(PORTE);
    expect(r.doubleClick, "DOUBLE CLICK au registre").toBe("gruen");
    expect(r.idempotence, "IDEMPOTENCE au registre").toBe("gruen");
  });

  it("② LA GARDE TIENT SUR UNE MODIFICATION — le témoin contraire", async () => {
    const un = await fuhrparkRepository.ereignisSpeichern({ ...EREIGNIS });
    await fuhrparkRepository.ereignisSpeichern({ ...EREIGNIS, id: un.id });
    const l = await ereignisse();
    expect(l, `${LIGNE} : avec l'id, le même événement ne double pas`).toHaveLength(1);
    expect(somme(l, "kosten")).toBe(450);
  });

  it("③ LE COMPORTEMENT VOULU : la même panne déclarée deux fois n'est QU'UN événement de 450 €", async () => {
    await deuxFois(fuhrparkRepository.ereignisSpeichern, EREIGNIS);
    const l = await ereignisse();
    expect(somme(l, "kosten"), `${PORTE} (${LIGNE}) : deux déclarations d'une panne à 450 € font ${somme(l, "kosten")} € sur ${l.length} événement(s) au récap du véhicule F1`).toBe(450);
    expect(l.length, `${PORTE} (${LIGNE}) : ${l.length} événement(s) pour une seule panne`).toBe(1);
  });

  it("④ ET LE JOURNAL PORTE LE DOUBLON : deux « fahrzeug_ereignis_angelegt » pour une panne", async () => {
    await deuxFois(fuhrparkRepository.ereignisSpeichern, EREIGNIS);
    const j = await journalTous("fahrzeug_ereignis_angelegt");
    expect(j.length, `${PORTE} : ${j.length} lignes « fahrzeug_ereignis_angelegt » pour une seule panne déclarée`).toBe(1);
  });
});
