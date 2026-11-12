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
//  CE BANC ÉTAIT ROUGE ; LA CORRECTION EST POSÉE. le propriétaire a tranché la FORME
//  (a) le 14.10.2026 : « un `clientRequestId` par envoi, le second ignoré ».
//  La porte prend la clef de l'envoi (`src/modules/fuhrpark/repository.js:627`) et rend
//  l'écriture déjà faite quand la clef a déjà été vue — sans erreur rendue à
//  l'appelant, sans second effet. Le premier envoi fait foi.
//
//  CE BANC MESURE L'AVANT ET L'APRÈS SUR LE MÊME MONTANT : l'APRÈS (un envoi
//  = 450 €), le témoin qui prouve qu'aucune saisie légitime n'est refusée
//  (deux envois distincts = 900 €, et c'est juste), et l'AVANT qui
//  SUBSISTE tant que l'émetteur ne frappe pas sa clef.
//
//  À blanc : MEM, mode démo, aucun réseau, aucune base.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { sGet } from "../../lib/storage.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../../modules/fuhrpark/repository.js";
import { monde, registreDitVert, journalTous, somme, deuxFois } from "./_didem-banc.js";

const PORTE = "fuhrparkRepository.ereignisSpeichern";
const LIGNE = "src/modules/fuhrpark/repository.js:627";

/** Une panne à 450 €, le 26.11, sur le véhicule F1. Aucun `id`. */
const EREIGNIS = { fahrzeugId: "F1", typ: "panne", datum: "2026-11-26",
  beschreibung: "Lichtmaschine ausgefallen, Abschleppen", kosten: 450 };
/** LA CLEF DE L'ENVOI, frappée par l'émetteur. Elle ne se dérive JAMAIS d'une
 *  horloge ni d'un contenu qui peut se répéter (garde ④ de la coordination) :
 *  c'est une valeur opaque, propre à cet envoi-là. */
const RUF = "ruf-fzereignis-2026-11-26-f1-panne-01";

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

  it("③ LA CORRECTION : le MÊME ENVOI livré deux fois n'est QU'UN événement de 450 €", async () => {
    // L'écran bâtit UN envoi et le frappe d'une clef ; le double clic, le F5
    // et le rejeu hors-ligne livrent CE MÊME envoi deux fois.
    await deuxFois(fuhrparkRepository.ereignisSpeichern, { ...EREIGNIS, clientRequestId: RUF });
    const l = await ereignisse();
    expect(somme(l, "kosten"), `${PORTE} (${LIGNE}) : deux déclarations d'une panne à 450 € font ${somme(l, "kosten")} € sur ${l.length} événement(s) au récap du véhicule F1`).toBe(450);
    expect(l.length, `${PORTE} (${LIGNE}) : ${l.length} événement(s) pour une seule panne`).toBe(1);
  });

  it("④ ET LA TRACE NE DOUBLE PAS : un seul « fahrzeug_ereignis_angelegt » pour une panne", async () => {
    await deuxFois(fuhrparkRepository.ereignisSpeichern, { ...EREIGNIS, clientRequestId: RUF });
    const j = await journalTous("fahrzeug_ereignis_angelegt");
    expect(j.length, `${PORTE} : ${j.length} lignes « fahrzeug_ereignis_angelegt » pour une seule panne déclarée`).toBe(1);
  });

  it("⑤ ET RIEN DE LÉGITIME N'EST REFUSÉ : deux saisies distinctes font bien 900 €", async () => {
    // Ce que la forme (a) garantit et que la forme (c) n'aurait pas pu
    // garantir : deux pannes identiques sont parfois DEUX vrais faits.
    await fuhrparkRepository.ereignisSpeichern({ ...EREIGNIS, clientRequestId: `${RUF}-a` });
    await fuhrparkRepository.ereignisSpeichern({ ...EREIGNIS, clientRequestId: `${RUF}-b` });
    const l = await ereignisse();
    expect(l.length, `${PORTE} : deux saisies distinctes doivent rester deux écritures`).toBe(2);
    expect(somme(l, "kosten"), `${PORTE} : ${somme(l, "kosten")} pour deux saisies`).toBe(450*2);
  });

  it("⑥ L'AVANT SUBSISTE TANT QUE L'ÉMETTEUR NE FRAPPE PAS SA CLEF — mesuré, pas supposé", async () => {
    // LA FORME (a) EST PAR CONSTRUCTION PILOTÉE PAR L'ÉMETTEUR : la porte ne
    // dédoublonne que ce qu'elle peut RECONNAÎTRE. Un envoi sans clef double
    // donc encore, et ce banc le mesure au lieu de le taire. Les écrans
    // émetteurs sont nommés dans `TABLEAU/D-IDEM.md` ; ceux qui sont sur la
    // liste des lots ANC attendent leur jeton. Cette clause TOMBERA quand ils
    // frapperont leur clef — elle devra alors être relue, pas supprimée.
    await deuxFois(fuhrparkRepository.ereignisSpeichern, EREIGNIS);
    const l = await ereignisse();
    expect(somme(l, "kosten"), `${PORTE} : sans clef d'émetteur, deux envois font encore ${somme(l, "kosten")}`).toBe(450*2);
  });
});
