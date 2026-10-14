// ============================================================
//  LAUF 4 · D-IDEM ① · PORTE `fuhrparkRepository.kfzKostenSpeichern`
//  GARDE INERTE : `src/modules/fuhrpark/repository.js:686`
//  CE QUE LE SECOND GESTE DOUBLE : 2 lignes de coût, **600 € au lieu de 300 €**.
//  LE GESTE QUI LES DOUBLE : le même enregistrement de coût envoyé deux fois
//  — le double clic sur « Kosten speichern », le F5 pendant l'envoi, le rejeu
//  de la file hors-ligne à la reconnexion. Du point de vue de la porte, ces
//  trois gestes sont le MÊME, et aucun ne porte d'`id`.
//
//  LA CAUSE, ÉCRITE À LA LIGNE 686 :
//      const alt = k.id && S.kfzKosten.find((x) => x.id === k.id);
//      if (alt && JSON.stringify({ ...alt, ...felder }) === JSON.stringify(alt)) return alt;
//  La maison a écrit la règle voulue DANS CETTE PORTE, mot pour mot, trois
//  lignes plus bas (l.687-689, Gate Sweep (7) du 17.09.2026) : « la même
//  ligne de coût, reposée telle quelle, n'est pas un second coût : ni
//  écriture, ni ligne de Verlauf ». Cette règle n'est honorée que sur le
//  chemin de la MODIFICATION — celui qui porte un `id`. Le chemin de la
//  CRÉATION, le SEUL qu'un double clic emprunte, est ouvert : `k.id` vaut
//  `undefined`, `alt` vaut `undefined`, la garde ne peut pas se déclencher.
//
//  ET LE REGISTRE PEINT CETTE PORTE EN VERT SUR LES DEUX CONTRÔLES en citant
//  cette garde même — c'est-à-dire une garde qui ne peut pas s'armer pour le
//  cas joué. Le banc lit le registre, il ne le récite pas.
//
//  CE BANC EST **ROUGE PAR DESSEIN**. Il énonce le comportement VOULU — un
//  envoi, une ligne, 300 € — et le mesure contre ce qui est. Il passe au VERT
//  le jour où la forme d'idempotence retenue par Wilfrid est posée
//  (`LANCEMENT-CLOUD-LAUF-4.md` §6 point 2 ; recommandation : (a), une clef
//  d'appelant `clientRequestId` par envoi, le second ignoré). D-IDEM ne pose
//  AUCUNE forme avant cette décision.
//
//  À blanc : MEM, mode démo, horloge réelle, aucun réseau, aucune base.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { sGet } from "../../lib/storage.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../../modules/fuhrpark/repository.js";
import { monde, registreDitVert, journal, somme, deuxFois } from "./_didem-banc.js";

const PORTE = "fuhrparkRepository.kfzKostenSpeichern";
const LIGNE = "src/modules/fuhrpark/repository.js:686";

/** Une réparation de freins à 300 €, posée le 26.11 sur le véhicule F1.
 *  Aucun `id` : c'est une CRÉATION, le seul chemin d'un double clic. */
const COUT = { art: "reparatur", fahrzeugId: "F1", bezeichnung: "Bremsen vorne",
  betrag: 300, datum: "2026-11-26" };

const lignes = async () => ((await sGet(FUHRPARK_KEY, {})).kfzKosten) || [];

describe(`LAUF 4 · D-IDEM ① · ${PORTE} — 300 € enregistrés deux fois font 600 €`, () => {
  beforeEach(() => monde());

  it("① LE REGISTRE déclare cette porte VERTE sur DOUBLE CLICK et sur IDEMPOTENCE", () => {
    const r = registreDitVert(PORTE);
    expect(r.doubleClick, "DOUBLE CLICK au registre").toBe("gruen");
    expect(r.idempotence, "IDEMPOTENCE au registre").toBe("gruen");
  });

  it("② LA GARDE EXISTE, ET ELLE EST ARMÉE PAR L'ID — donc inerte sur une création", async () => {
    // Le chemin de la MODIFICATION, lui, honore la règle de la maison : avec
    // l'`id` rendu par le premier appel, la même ligne reposée ne double pas.
    // C'est le témoin contraire : la règle est juste, c'est son armement qui
    // manque au chemin de la création.
    const un = await fuhrparkRepository.kfzKostenSpeichern({ ...COUT });
    await fuhrparkRepository.kfzKostenSpeichern({ ...COUT, id: un.id });
    const l = await lignes();
    expect(l, `${LIGNE} : la garde armée par l'id tient sur une modification`).toHaveLength(1);
    expect(somme(l, "betrag")).toBe(300);
  });

  it("③ LE COMPORTEMENT VOULU : le même coût envoyé deux fois n'est QU'UNE ligne de 300 €", async () => {
    await deuxFois(fuhrparkRepository.kfzKostenSpeichern, COUT);
    const l = await lignes();
    // CE QUI EST MESURÉ AUJOURD'HUI : 2 lignes, 600 €. Le ledger des Kfz-Kosten
    // remonte au Statistiker et à la Verwaltung (K035, l.666-668) : ces 300 €
    // de trop entrent dans les chiffres de la maison sans qu'un mot soit dit.
    expect(somme(l, "betrag"), `${PORTE} (${LIGNE}) : deux envois d'une réparation de 300 € font ${somme(l, "betrag")} € sur ${l.length} ligne(s)`).toBe(300);
    expect(l.length, `${PORTE} (${LIGNE}) : ${l.length} ligne(s) de coût pour un seul enregistrement`).toBe(1);
  });

  it("④ ET LE JOURNAL PORTE LE DOUBLON : deux arrivées de coût pour un seul coût", async () => {
    await deuxFois(fuhrparkRepository.kfzKostenSpeichern, COUT);
    const j = await journal("fuhrpark", "kfz_kosten_erfasst");
    // La règle de la l.687-689 promet « ni écriture, NI LIGNE DE VERLAUF ».
    expect(j.length, `${PORTE} : ${j.length} lignes « kfz_kosten_erfasst » pour un seul enregistrement`).toBe(1);
  });
});
