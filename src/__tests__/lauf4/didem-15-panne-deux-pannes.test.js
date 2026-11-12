// ============================================================
//  LAUF 4 · D-IDEM ⑮ · PORTE `fuhrparkRepository.panneMelden`
//  AUCUNE GARDE : `src/modules/fuhrpark/repository.js:1294`
//  CE QUE LE SECOND GESTE DOUBLE : 2 événements « panne » sur le même
//  véhicule — donc DEUX cycles, et la porte le dit elle-même (l.1299-1301,
//  Gate Sweep ④ du 17.09.2026) : « une panne ouvre un cycle qui finit par une
//  FACTURE ». Deux pannes pour une voiture cassée, c'est deux factures.
//  LE GESTE QUI LES DOUBLE : le même signalement envoyé deux fois — double
//  clic sur « Panne melden », F5 pendant l'envoi, rejeu de la file hors-ligne.
//
//  L'ACCUSATION A ÉTÉ VÉRIFIÉE AVANT LE CORRECTIF : `id: uid()` à chaque
//  appel, aucune clef, aucune comparaison. Le second appel écrit.
//
//  POURQUOI PAS UNE GARDE DE CONTENU : la même voiture peut tomber en panne
//  deux fois le même jour, et pour la même raison (« Kupplung » le matin,
//  « Kupplung » le soir après un remorquage raté). Refuser sur le contenu
//  perdrait une panne RÉELLE. La forme (a) sépare le même envoi livré deux
//  fois de deux signalements voulus.
//
//  LA CORRECTION, forme (a) tranchée par le propriétaire le 14.10.2026 :
//  `src/modules/fuhrpark/repository.js:1300`.
//
//  À blanc : MEM, mode démo, horloge réelle, aucun réseau, aucune base.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { sGet, sSet } from "../../lib/storage.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../../modules/fuhrpark/repository.js";
import { monde, journal, deuxFois } from "./_didem-banc.js";

const PORTE = "fuhrparkRepository.panneMelden";
const LIGNE = "src/modules/fuhrpark/repository.js:1300";

const PANNE = { fahrzeugId: "F1", maId: "ma-1", maName: "Anna",
  beschreibung: "Kupplung rutscht", fotoId: null };
const RUF = "ruf-panne-2026-11-26-f1-kupplung-01";

const pannes = async () => (((await sGet(FUHRPARK_KEY, {})).ereignisse) || [])
  .filter((e) => e && e.typ === "panne");

/** Une voiture au parc : la porte refuse un `fahrzeugId` inconnu, et c'est
 *  juste — on sème donc le véhicule, et rien d'autre. */
const semerLeVehicule = async () => {
  const S = await sGet(FUHRPARK_KEY, {});
  await sSet(FUHRPARK_KEY, { ...S, fahrzeuge: [{ id: "F1", kennzeichen: "B-JO 1234" }],
    ereignisse: [], kfzKosten: [] });
};

describe(`LAUF 4 · D-IDEM ⑮ · ${PORTE} — une panne signalée deux fois fait deux pannes`, () => {
  beforeEach(async () => { await monde(); await semerLeVehicule(); });

  it("① LA PORTE N'A AUCUNE GARDE — sans clef, le second signalement écrit", async () => {
    await deuxFois(fuhrparkRepository.panneMelden, { ...PANNE });
    const p = await pannes();
    expect(p.length, `${PORTE} : sans clef, ${p.length} panne(s) pour un geste`).toBe(2);
  });

  it("② LA CORRECTION : le MÊME ENVOI livré deux fois n'est QU'UNE panne", async () => {
    await deuxFois(fuhrparkRepository.panneMelden, { ...PANNE, clientRequestId: RUF });
    const p = await pannes();
    expect(p.length, `${PORTE} (${LIGNE}) : ${p.length} panne(s) pour un seul envoi`).toBe(1);
    expect(p[0].panneStatus).toBe("gemeldet");
  });

  it("③ ET LA TRACE NE DOUBLE PAS : une seule ligne « panne_gemeldet » au Verlauf", async () => {
    await deuxFois(fuhrparkRepository.panneMelden, { ...PANNE, clientRequestId: RUF });
    const j = await journal("fuhrpark", "panne_gemeldet");
    expect(j.length, `${PORTE} : ${j.length} ligne(s) pour une seule panne`).toBe(1);
  });

  it("④ ET RIEN DE LÉGITIME N'EST REFUSÉ : deux pannes du jour restent deux pannes", async () => {
    await fuhrparkRepository.panneMelden({ ...PANNE, clientRequestId: `${RUF}-a` });
    await fuhrparkRepository.panneMelden({ ...PANNE, clientRequestId: `${RUF}-b` });
    const p = await pannes();
    expect(p.length, `${PORTE} : deux signalements distincts doivent rester deux pannes`).toBe(2);
  });

  it("⑤ ET LES GARDES DE LA MAISON PARLENT TOUJOURS AVANT LA CLEF", async () => {
    // Véhicule inconnu, et description vide : deux refus que la clef d'envoi
    // ne doit ni provoquer ni effacer.
    await expect(fuhrparkRepository.panneMelden({ ...PANNE, fahrzeugId: "F-inconnu", clientRequestId: RUF }))
      .rejects.toThrow("Fahrzeug wählen");
    await expect(fuhrparkRepository.panneMelden({ ...PANNE, beschreibung: "  ", clientRequestId: RUF }))
      .rejects.toThrow("Beschreibung der Panne ist Pflicht");
    expect(await pannes()).toHaveLength(0);
  });
});
