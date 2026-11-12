// ============================================================
//  LAUF 4 · D-IDEM ⑭ · PORTE `fuhrparkRepository.fahrzeugAnfrageStellen`
//  AUCUNE GARDE : `src/modules/fuhrpark/repository.js:1065`
//  CE QUE LE SECOND GESTE DOUBLE : 2 demandes de véhicule. La cloche du
//  `dispo:fuhrpark` part une fois PAR demande écrite (`fpMelden`, l.1092) —
//  ce banc ne la MESURE pas : `fpMelden` n'est pas attendu (l.52-53, « un
//  journal muet ne fait jamais échouer l'action ») et ne se pose pas dans le
//  monde à blanc. Ce qui est mesuré ici, c'est l'enregistrement et le Verlauf.
//  LE GESTE QUI LES DOUBLE : le même formulaire envoyé deux fois — double clic
//  sur « Fahrzeug anfragen », F5 pendant l'envoi, rejeu de la file hors-ligne.
//
//  L'ACCUSATION A ÉTÉ VÉRIFIÉE AVANT LE CORRECTIF, comme la coordination
//  l'exige : la porte a été appelée deux fois dans le monde à blanc, et la
//  mesure a rendu **2 demandes** pour un geste. Ce n'est pas une lecture,
//  c'est un chiffre. Et la porte n'a RIEN qui puisse s'y opposer : `id: uid()`
//  à chaque appel, aucune clef, aucune comparaison de contenu.
//
//  POURQUOI LA PORTE NE PEUT PAS SE DÉFENDRE SEULE : un Mitarbeiter qui
//  réclame une voiture n'a aucun droit d'écriture Fuhrpark, et la maison l'a
//  voulu ainsi (K035, l.1091-1094 : « un homme qui demande une voiture […] ne
//  doit pas en avoir besoin pour crier »). Une garde de contenu refuserait
//  deux demandes LÉGITIMES du même homme le même jour — c'est pourquoi la
//  forme (a) est la bonne ici : elle sépare le même envoi livré deux fois de
//  deux envois voulus.
//
//  LA CORRECTION, forme (a) tranchée par le propriétaire le 14.10.2026 : la porte prend
//  la clef de l'envoi (`src/modules/fuhrpark/repository.js:1070`) et rend la
//  demande déjà écrite quand la clef a déjà été vue — sans erreur rendue à
//  l'appelant, sans seconde cloche. Le premier envoi fait foi.
//
//  À blanc : MEM, mode démo, horloge réelle, aucun réseau, aucune base.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { sGet } from "../../lib/storage.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../../modules/fuhrpark/repository.js";
import { monde, journal, deuxFois } from "./_didem-banc.js";

const PORTE = "fuhrparkRepository.fahrzeugAnfrageStellen";
const LIGNE = "src/modules/fuhrpark/repository.js:1070";

/** Anna réclame une voiture pour un rendez-vous client. Aucun `id` : c'est une
 *  CRÉATION, le seul chemin qu'un double clic emprunte. */
const DEMANDE = { maId: "ma-1", maName: "Anna", grund: "Kundentermin Montag" };

/** LA CLEF DE L'ENVOI, frappée par l'émetteur. Opaque : jamais dérivée d'une
 *  horloge ni d'un contenu qui peut se répéter. */
const RUF = "ruf-fzanfrage-2026-11-26-anna-01";

const demandes = async () => ((await sGet(FUHRPARK_KEY, {})).fahrzeugAnfragen) || [];

describe(`LAUF 4 · D-IDEM ⑭ · ${PORTE} — une demande envoyée deux fois fait deux demandes`, () => {
  beforeEach(() => monde());

  it("① LA PORTE N'A AUCUNE GARDE SUR LE CHEMIN DE LA CRÉATION — sans clef, le second envoi écrit", async () => {
    // LE TÉMOIN DE L'ACCUSATION, gardé vivant : tant que l'émetteur ne frappe
    // pas sa clef, le double envoi double. C'est ce que la mesure a trouvé
    // avant le correctif, et c'est ce qui doit rester vrai de la porte nue.
    await deuxFois(fuhrparkRepository.fahrzeugAnfrageStellen, { ...DEMANDE });
    const d = await demandes();
    expect(d.length, `${PORTE} : sans clef, ${d.length} demande(s) pour un geste`).toBe(2);
  });

  it("② LA CORRECTION : le MÊME ENVOI livré deux fois n'est QU'UNE demande", async () => {
    await deuxFois(fuhrparkRepository.fahrzeugAnfrageStellen, { ...DEMANDE, clientRequestId: RUF });
    const d = await demandes();
    expect(d.length, `${PORTE} (${LIGNE}) : ${d.length} demande(s) pour un seul envoi`).toBe(1);
    expect(d[0].grund).toBe("Kundentermin Montag");
  });

  it("③ ET LA TRACE NE DOUBLE PAS : une seule ligne au Verlauf", async () => {
    await deuxFois(fuhrparkRepository.fahrzeugAnfrageStellen, { ...DEMANDE, clientRequestId: RUF });
    const j = await journal("fuhrpark", "fahrzeug_anfrage_gestellt");
    expect(j.length, `${PORTE} : ${j.length} ligne(s) pour une seule demande`).toBe(1);
  });

  it("④ ET RIEN DE LÉGITIME N'EST REFUSÉ : deux demandes voulues restent deux demandes", async () => {
    // K035 le dit : cet homme crie sans droit d'écriture. Deux rendez-vous le
    // même jour sont DEUX vraies demandes — deux envois, deux clefs, deux lignes.
    await fuhrparkRepository.fahrzeugAnfrageStellen({ ...DEMANDE, clientRequestId: `${RUF}-a` });
    await fuhrparkRepository.fahrzeugAnfrageStellen({ ...DEMANDE, clientRequestId: `${RUF}-b` });
    const d = await demandes();
    expect(d.length, `${PORTE} : deux demandes distinctes doivent rester deux demandes`).toBe(2);
  });

  it("⑤ ET LE REFUS GARDE SON MOTIF : la clef ne passe JAMAIS avant les gardes de la maison", async () => {
    // Le motif est obligatoire (`Grund ist Pflicht`). Une clef d'envoi ne doit
    // pas transformer un geste refusé en geste accepté, ni l'inverse.
    await expect(fuhrparkRepository.fahrzeugAnfrageStellen({ ...DEMANDE, grund: "  ", clientRequestId: RUF }))
      .rejects.toThrow("Grund ist Pflicht");
    expect(await demandes()).toHaveLength(0);
  });
});
