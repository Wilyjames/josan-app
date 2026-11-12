// ============================================================
//  LAUF 4 · D-IDEM ⑪ · PORTE `notationRepository.bewertungHinzufuegen`
//  GARDE INERTE : `src/modules/notation/repository.js:239`
//  CE QUE LE SECOND GESTE DOUBLE : 2 écritures de points, **−6 au lieu de −3**,
//  et 2 lignes `bewertung_hinzugefuegt` au Verlauf.
//  LE GESTE QUI LES DOUBLE : le même point posé deux fois — double clic sur
//  l'étoile de l'écran, F5 pendant l'envoi, rejeu de la file hors-ligne.
//  Aucun de ces envois ne porte d'`id`.
//
//  LA CAUSE, ÉCRITE À LA LIGNE 239 :
//      const schon = e.id && S.bewertungEreignisse.find((x) => x && x.id === e.id);
//      if (schon) return schon;
//  La maison a écrit la règle voulue DANS CETTE PORTE (l.233-238, Gate Sweep
//  ⑦ du 17.09.2026) : « LE MEME POINT, POSE DEUX FOIS, COMPTE DOUBLE. C'est
//  LE geste qui fait bouger une note : un rejeu de file ou un double clic
//  retirait deux fois les mêmes points à un homme, et rien ne le disait. » La
//  garde n'est armée que « quand l'appelant nomme son écriture (`e.id`) » —
//  et l'écran ne la nomme pas.
//
//  CE QUE LE DOUBLON COÛTE ICI : ce que vaut un homme dans la maison. −3 pour
//  un LN rendu en retard devient −6, pour un seul retard. Et le journal
//  l'écrit deux fois, avec deux totaux différents.
//
//  CE BANC ÉTAIT ROUGE ; LA CORRECTION EST POSÉE. le propriétaire a tranché la FORME
//  (a) le 14.10.2026 : « un `clientRequestId` par envoi, le second ignoré ».
//  La porte prend la clef de l'envoi (`src/modules/notation/repository.js:250`) et rend
//  l'écriture déjà faite quand la clef a déjà été vue — sans erreur rendue à
//  l'appelant, sans second effet. Le premier envoi fait foi.
//
//  ET CE QUE LA FORME (a) N'ÉTEINT PAS TOUTE SEULE : elle est pilotée par
//  l'ÉMETTEUR, donc un envoi sans clef double encore. La clause ⑥ le MESURE
//  au lieu de le taire ; elle tombera quand l'écran frappera sa clef, et
//  devra alors être relue, pas supprimée.
//
//  À blanc : MEM, mode démo, aucun réseau, aucune base.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { sGet } from "../../lib/storage.js";
import { notationRepository, NOTATION_KEY } from "../../modules/notation/repository.js";
import { monde, registreDitVert, journalTous, somme, deuxFois } from "./_didem-banc.js";

const PORTE = "notationRepository.bewertungHinzufuegen";
const LIGNE = "src/modules/notation/repository.js:250";

/** −3 points à m05 pour un LN rendu en retard. Aucun `id` : une CRÉATION. */
const POINT = { mitarbeiterId: "m05", delta: -3, quelle: "manuell",
  notiz: "LN verspätet abgegeben", erstelltVon: "chefin" };

/** LA CLEF DE L'ENVOI, frappée par l'émetteur. Elle ne se dérive JAMAIS d'une
 *  horloge ni d'un contenu qui peut se répéter (garde ④ de la coordination) :
 *  c'est une valeur opaque, propre à cet envoi-là. */
const RUF = "ruf-bewertung-2026-11-26-m05-ln";

const ecritures = async () => ((await sGet(NOTATION_KEY, {})).bewertungEreignisse) || [];

describe(`LAUF 4 · D-IDEM ⑪ · ${PORTE} — −3 points posés deux fois font −6`, () => {
  beforeEach(() => monde());

  it("① LE REGISTRE déclare cette porte VERTE sur DOUBLE CLICK et sur IDEMPOTENCE", () => {
    const r = registreDitVert(PORTE);
    expect(r.doubleClick, "DOUBLE CLICK au registre").toBe("gruen");
    expect(r.idempotence, "IDEMPOTENCE au registre").toBe("gruen");
  });

  it("② LA GARDE TIENT QUAND L'APPELANT NOMME SON ÉCRITURE — le témoin contraire", async () => {
    const avec = { ...POINT, id: "bw-ln-verspaetet-m05-2026-11-26" };
    await notationRepository.bewertungHinzufuegen({ ...avec });
    await notationRepository.bewertungHinzufuegen({ ...avec });
    const l = await ecritures();
    expect(l, `${LIGNE} : avec son id, le même point ne compte qu'une fois`).toHaveLength(1);
    expect(somme(l, "delta")).toBe(-3);
  });

  it("③ LA CORRECTION : le MÊME ENVOI livré deux fois ne retire QUE 3 points", async () => {
    await deuxFois(notationRepository.bewertungHinzufuegen, { ...POINT, clientRequestId: RUF });
    const l = await ecritures();
    expect(somme(l, "delta"), `${PORTE} (${LIGNE}) : deux poses du même −3 retirent ${somme(l, "delta")} points à m05 pour un seul LN en retard, sur ${l.length} écriture(s)`).toBe(-3);
    expect(l.length, `${PORTE} (${LIGNE}) : ${l.length} écriture(s) pour un seul point posé`).toBe(1);
  });

  it("④ ET LA TRACE NE DOUBLE PAS : un seul « bewertung_hinzugefuegt » pour un point", async () => {
    await deuxFois(notationRepository.bewertungHinzufuegen, { ...POINT, clientRequestId: RUF });
    const j = await journalTous("bewertung_hinzugefuegt");
    expect(j.length, `${PORTE} : ${j.length} lignes « bewertung_hinzugefuegt » pour un seul point posé`).toBe(1);
  });

  it("⑤ ET RIEN DE LÉGITIME N'EST REFUSÉ : deux envois DISTINCTS font bien deux écritures", async () => {
    // Ce que la forme (a) garantit et que la forme (c) n'aurait pas pu
    // garantir : deux retards du même homme le même jour sont parfois deux vrais points.
    await notationRepository.bewertungHinzufuegen({ ...POINT, clientRequestId: `${RUF}-a` });
    await notationRepository.bewertungHinzufuegen({ ...POINT, clientRequestId: `${RUF}-b` });
    expect((await ecritures()).length, `${PORTE} : deux envois distincts doivent rester deux écritures`).toBe(2);
  });

  it("⑥ L'AVANT SUBSISTE TANT QUE L'ÉMETTEUR NE FRAPPE PAS SA CLEF — mesuré, pas supposé", async () => {
    // La porte ne dédoublonne que ce qu'elle peut RECONNAÎTRE. Les écrans
    // émetteurs sont nommés dans `TABLEAU/D-IDEM.md` ; ceux qui sont sur la
    // liste des lots ANC attendent leur jeton.
    await deuxFois(notationRepository.bewertungHinzufuegen, POINT);
    expect((await ecritures()).length, `${PORTE} : sans clef d'émetteur, deux envois écrivent encore deux fois`).toBe(2);
  });
});
