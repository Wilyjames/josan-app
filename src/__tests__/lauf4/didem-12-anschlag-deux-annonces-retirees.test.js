// ============================================================
//  LAUF 4 · D-IDEM ⑫ · PORTE `anschlaegeRepository.loeschen`
//  GARDE : `src/modules/anschlaege/repository.js:258`
//  CE QUE LE SECOND GESTE DOUBLE : **2 annonces retirées du Brett au lieu
//  d'une**, et 2 lignes `geloescht` au Verlauf.
//  LE GESTE QUI LES DOUBLE : le retrait rejoué — double clic sur « entfernen »,
//  F5 pendant l'envoi, rejeu de la file hors-ligne — quand le geste NOMME SA
//  CIBLE COMME L'ÉCRAN LA LUI DONNE : « le premier du Brett ».
//
//  CETTE PORTE A UNE FORME PARTICULIÈRE, ET CE BANC LA DIT SANS L'ARRONDIR.
//  Rejouée AVEC LE MÊME ID, elle est idempotente — c'est mesuré ici, en
//  témoin contraire : `const weg = alte.find((a) => a.id === id) || null;`
//  (l.258) puis `if (!weg) return { …, unbekannt: true };` (l.262). La règle
//  est écrite au-dessus, mot pour mot : « UNE ANNONCE DÉJÀ PARTIE NE REPART
//  PAS. […] Le second clic trouve le Brett déjà sans elle. »
//
//  CE QUE CETTE GARDE NE PEUT PAS VOIR : que les deux envois sont le MÊME
//  geste. Elle juge la CIBLE, pas l'ENVOI. Le second envoi résout donc un
//  AUTRE Aushang — le nouveau premier du Brett — et retire une annonce que
//  personne n'a demandé de retirer. C'est la mesure de K2 sur le geste
//  `anschlaegeRepository.loeschen#kontrolle` du 26.11 :
//  `state:anschlaege.items : [{…}] → []`, le Brett vidé par un rejeu.
//
//  C'EST LE CAS QUI TRANCHE ENTRE LES TROIS FORMES. Une clef d'appelant
//  (forme (a)) le ferme : le second envoi porte la même clef et est ignoré,
//  quelle que soit la cible qu'il a résolue. Une règle métier par porte
//  (forme (c)) ne le fermerait PAS : les deux retraits sont légitimes, chacun
//  pris seul.
//
//  CE BANC ÉTAIT ROUGE ; LA CORRECTION EST POSÉE. le propriétaire a tranché la FORME
//  (a) le 14.10.2026 : « un `clientRequestId` par envoi, le second ignoré ».
//  C'était LE CAS QUI TRANCHAIT entre les trois formes, et la correction le
//  montre : la clef porte sur l'ENVOI, donc le second envoi est ignoré quelle
//  que soit la cible qu'il a résolue. La garde par la cible est GARDÉE ENTIÈRE.
//
//  OÙ VIT LA CLEF, ICI, ET POURQUOI C'EST L'EXCEPTION DES TREIZE : les douze
//  autres portes rangent la clef SUR L'ENREGISTREMENT qu'elle a créé. Celle-ci
//  RETIRE un enregistrement — il n'y a rien sur quoi la poser. La clef vit donc
//  sur le Brett, dans un anneau borné à la même rétention que les annonces
//  elles-mêmes (`MAX`, l.26). Ce n'est PAS une fenêtre de temps (ce serait la
//  forme (b), que le propriétaire n'a pas retenue) : c'est une liste de clefs
//  explicites, et seule une clef DÉJÀ VUE est ignorée.
//
//  ET CE QUE LA FORME (a) N'ÉTEINT PAS TOUTE SEULE : elle est pilotée par
//  l'ÉMETTEUR, donc un envoi sans clef retire encore une seconde annonce. La
//  clause ⑤ le MESURE au lieu de le taire.
//
//  À blanc : MEM, mode démo, aucun réseau, aucune base.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { sGet } from "../../lib/storage.js";
import { anschlaegeRepository, ANSCHLAEGE_KEY } from "../../modules/anschlaege/repository.js";
import { monde, registreDitVert, journal } from "./_didem-banc.js";

const PORTE = "anschlaegeRepository.loeschen";
const LIGNE = "src/modules/anschlaege/repository.js:275";
const QUI = { von: "VT2609 Projektmanager · Ruben Alt", vonRolle: "master" };
const GRUND = "LAUF 4, essai : Aushang abgelaufen";

/** LA CLEF DE L'ENVOI, frappée par l'émetteur. Elle ne se dérive JAMAIS d'une
 *  horloge ni d'un contenu qui peut se répéter (garde ④ de la coordination) :
 *  c'est une valeur opaque, propre à cet envoi-là. */
const RUF = "ruf-anschlag-2026-11-26-retrait-01";

/** Deux annonces au Brett : celle qu'on retire, et celle qu'on ne retire pas. */
async function brettDeDeux() {
  for (const titel of ["Aushang A · EPI-Pflicht", "Aushang B · Winterdienst"]) {
    await anschlaegeRepository.erstellen({ titel, text: "Liebe Kolleginnen und Kollegen …",
      gueltigBis: "2026-12-04", ...QUI });
  }
  return items();
}
const items = async () => ((await sGet(ANSCHLAEGE_KEY, { items: [] })).items) || [];

describe(`LAUF 4 · D-IDEM ⑫ · ${PORTE} — un retrait rejoué retire une seconde annonce`, () => {
  beforeEach(() => monde());

  it("① LE REGISTRE déclare cette porte VERTE sur DOUBLE CLICK et sur IDEMPOTENCE", () => {
    const r = registreDitVert(PORTE);
    expect(r.doubleClick, "DOUBLE CLICK au registre").toBe("gruen");
    expect(r.idempotence, "IDEMPOTENCE au registre").toBe("gruen");
  });

  it("② REJOUÉE AVEC LE MÊME ID, ELLE EST IDEMPOTENTE — le témoin contraire, mesuré", async () => {
    const [a] = await brettDeDeux();
    await anschlaegeRepository.loeschen({ id: a.id, grund: GRUND, ...QUI });
    await anschlaegeRepository.loeschen({ id: a.id, grund: GRUND, ...QUI });
    const restants = await items();
    expect(restants, `${LIGNE} : avec le même id, le second retrait ne retire rien`).toHaveLength(1);
    expect(restants[0].titel).toContain("Aushang B");
    const j = await journal("anschlaege", "geloescht");
    expect(j.length, `${LIGNE} : et il n'écrit pas une seconde ligne au Verlauf`).toBe(1);
  });

  it("③ LA CORRECTION : le MÊME ENVOI rejoué ne retire QU'UNE annonce", async () => {
    await brettDeDeux();
    // Le geste nomme sa cible comme l'écran la lui donne : « le premier du
    // Brett ». Les deux envois sont le MÊME geste — même clef — et seule la
    // cible résolue change, parce que le premier envoi a déjà bougé le Brett.
    // C'est exactement ce que la clef de l'envoi voit et que la garde par la
    // cible ne pouvait pas voir.
    const premier = async () => (await items())[0];
    const un = await premier();
    await anschlaegeRepository.loeschen({ id: un.id, grund: GRUND, clientRequestId: RUF, ...QUI });
    const deux = await premier();
    await anschlaegeRepository.loeschen({ id: deux && deux.id, grund: GRUND, clientRequestId: RUF, ...QUI });
    const restants = await items();
    expect(restants.length, `${PORTE} (${LIGNE}) : le retrait rejoué a vidé le Brett — ${2 - restants.length} annonces retirées pour un seul geste`).toBe(1);
    expect(restants[0] && restants[0].titel, `${PORTE} : « Aushang B » a été retiré sans que personne le demande`).toContain("Aushang B");
  });

  it("④ ET LA TRACE NE DOUBLE PAS : un seul « geloescht » pour un geste", async () => {
    await brettDeDeux();
    const premier = async () => (await items())[0];
    const un = await premier();
    await anschlaegeRepository.loeschen({ id: un.id, grund: GRUND, clientRequestId: RUF, ...QUI });
    const deux = await premier();
    await anschlaegeRepository.loeschen({ id: deux && deux.id, grund: GRUND, clientRequestId: RUF, ...QUI });
    const j = await journal("anschlaege", "geloescht");
    expect(j.length, `${PORTE} : ${j.length} lignes « geloescht » pour un seul retrait demandé`).toBe(1);
  });

  it("⑤ ET DEUX RETRAITS VOULUS RESTENT DEUX RETRAITS — rien de légitime n'est refusé", async () => {
    // Retirer deux annonces périmées à la suite est un geste courant : deux
    // envois, deux clefs, deux retraits.
    await brettDeDeux();
    const premier = async () => (await items())[0];
    const a = await premier();
    await anschlaegeRepository.loeschen({ id: a.id, grund: GRUND, clientRequestId: `${RUF}-a`, ...QUI });
    const b = await premier();
    await anschlaegeRepository.loeschen({ id: b && b.id, grund: GRUND, clientRequestId: `${RUF}-b`, ...QUI });
    expect((await items()).length, `${PORTE} : deux retraits voulus doivent vider le Brett`).toBe(0);
    expect((await journal("anschlaege", "geloescht")).length, `${PORTE} : et chacun laisse sa ligne`).toBe(2);
  });

  it("⑥ L'AVANT SUBSISTE TANT QUE L'ÉMETTEUR NE FRAPPE PAS SA CLEF — mesuré, pas supposé", async () => {
    // L'émetteur de cette porte est sur la liste des lots ANC (jeton attendu —
    // voir `TABLEAU/D-IDEM.md`).
    await brettDeDeux();
    const premier = async () => (await items())[0];
    const un = await premier();
    await anschlaegeRepository.loeschen({ id: un.id, grund: GRUND, ...QUI });
    const deux = await premier();
    await anschlaegeRepository.loeschen({ id: deux && deux.id, grund: GRUND, ...QUI });
    expect((await items()).length, `${PORTE} : sans clef d'émetteur, le retrait rejoué vide encore le Brett`).toBe(0);
  });
});
