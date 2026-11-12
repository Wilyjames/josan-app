// ============================================================
//  LAUF 4 · D-IDEM ③ · PORTE `koordinationRepository.zielSpeichern`
//  GARDE INERTE : `src/modules/koordination/repository.js:795`
//  CE QUE LE SECOND GESTE DOUBLE : **2 objectifs au lieu d'un**, et 2 lignes
//  `ziel_angelegt` au Verlauf.
//  LE GESTE QUI LES DOUBLE : le même objectif de semaine posé deux fois —
//  double clic sur « Ziel speichern », F5 pendant l'envoi, rejeu hors-ligne.
//
//  LA CAUSE, ÉCRITE À LA LIGNE 795 :
//      const alt = z.id && S.ziele.find((x) => x.id === z.id);
//  Le patron des douze portes : inerte sur une création, qui n'a pas d'id.
//
//  CE QUE LE DOUBLON COÛTE ICI : le taux d'atteinte (`zielFortschritt`)
//  compte les objectifs de la période. Un objectif posé deux fois pèse deux
//  fois dans ce taux : atteint une fois, il montre 50 % au lieu de 100 %.
//
//  CE BANC ÉTAIT ROUGE ; LA CORRECTION EST POSÉE. le propriétaire a tranché la FORME
//  (a) le 14.10.2026 : « un `clientRequestId` par envoi, le second ignoré ».
//  La porte prend la clef de l'envoi (`src/modules/koordination/repository.js:835`) et rend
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
import { koordinationRepository, KOORD_KEY } from "../../modules/koordination/repository.js";
import { monde, registreDitVert, journal, deuxFois } from "./_didem-banc.js";

const PORTE = "koordinationRepository.zielSpeichern";
const LIGNE = "src/modules/koordination/repository.js:835";

/** L'objectif de la semaine du 26.11. Aucun `id` : une CRÉATION. */
const ZIEL = { titel: "Alle LN bis Freitag abgeben", beschreibung: "Woche 48",
  periode: "woche", datum: "2026-11-26" };

/** LA CLEF DE L'ENVOI, frappée par l'émetteur. Elle ne se dérive JAMAIS d'une
 *  horloge ni d'un contenu qui peut se répéter (garde ④ de la coordination) :
 *  c'est une valeur opaque, propre à cet envoi-là. */
const RUF = "ruf-ziel-2026-11-26-kw48-ln";

const ziele = async () => ((await sGet(KOORD_KEY, {})).ziele) || [];

describe(`LAUF 4 · D-IDEM ③ · ${PORTE} — un objectif posé deux fois fait deux objectifs`, () => {
  beforeEach(() => monde());

  it("① LE REGISTRE déclare cette porte VERTE sur DOUBLE CLICK et sur IDEMPOTENCE", () => {
    const r = registreDitVert(PORTE);
    expect(r.doubleClick, "DOUBLE CLICK au registre").toBe("gruen");
    expect(r.idempotence, "IDEMPOTENCE au registre").toBe("gruen");
  });

  it("② LA GARDE TIENT SUR UNE MODIFICATION — le témoin contraire", async () => {
    const un = await koordinationRepository.zielSpeichern({ ...ZIEL });
    await koordinationRepository.zielSpeichern({ ...ZIEL, id: un.id });
    expect(await ziele(), `${LIGNE} : avec l'id, le même objectif ne double pas`).toHaveLength(1);
  });

  it("③ LA CORRECTION : le MÊME ENVOI livré deux fois n'est QU'UN objectif", async () => {
    await deuxFois(koordinationRepository.zielSpeichern, { ...ZIEL, clientRequestId: RUF });
    const l = await ziele();
    expect(l.length, `${PORTE} (${LIGNE}) : deux envois du même objectif ont posé ${l.length} objectif(s) dans la semaine 48`).toBe(1);
  });

  it("④ ET LA TRACE NE DOUBLE PAS : un seul « ziel_angelegt » pour un objectif", async () => {
    await deuxFois(koordinationRepository.zielSpeichern, { ...ZIEL, clientRequestId: RUF });
    const j = await journal("koordination", "ziel_angelegt");
    expect(j.length, `${PORTE} : ${j.length} lignes « ziel_angelegt » pour un seul objectif posé`).toBe(1);
  });

  it("⑤ ET RIEN DE LÉGITIME N'EST REFUSÉ : deux envois DISTINCTS font bien deux écritures", async () => {
    // Ce que la forme (a) garantit et que la forme (c) n'aurait pas pu
    // garantir : deux objectifs de même libellé dans la semaine sont parfois deux vrais objectifs.
    await koordinationRepository.zielSpeichern({ ...ZIEL, clientRequestId: `${RUF}-a` });
    await koordinationRepository.zielSpeichern({ ...ZIEL, clientRequestId: `${RUF}-b` });
    expect((await ziele()).length, `${PORTE} : deux envois distincts doivent rester deux écritures`).toBe(2);
  });

  it("⑥ L'AVANT SUBSISTE TANT QUE L'ÉMETTEUR NE FRAPPE PAS SA CLEF — mesuré, pas supposé", async () => {
    // La porte ne dédoublonne que ce qu'elle peut RECONNAÎTRE. Les écrans
    // émetteurs sont nommés dans `TABLEAU/D-IDEM.md` ; ceux qui sont sur la
    // liste des lots ANC attendent leur jeton.
    await deuxFois(koordinationRepository.zielSpeichern, ZIEL);
    expect((await ziele()).length, `${PORTE} : sans clef d'émetteur, deux envois écrivent encore deux fois`).toBe(2);
  });
});
