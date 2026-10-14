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
//  CE BANC EST **ROUGE PAR DESSEIN** ; il passe au vert avec la forme
//  d'idempotence retenue par Wilfrid (§6 point 2 ; recommandation (a)).
//
//  À blanc : MEM, mode démo, aucun réseau, aucune base.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { sGet } from "../../lib/storage.js";
import { koordinationRepository, KOORD_KEY } from "../../modules/koordination/repository.js";
import { monde, registreDitVert, journal, deuxFois } from "./_didem-banc.js";

const PORTE = "koordinationRepository.zielSpeichern";
const LIGNE = "src/modules/koordination/repository.js:795";

/** L'objectif de la semaine du 26.11. Aucun `id` : une CRÉATION. */
const ZIEL = { titel: "Alle LN bis Freitag abgeben", beschreibung: "Woche 48",
  periode: "woche", datum: "2026-11-26" };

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

  it("③ LE COMPORTEMENT VOULU : le même objectif envoyé deux fois n'est QU'UN objectif", async () => {
    await deuxFois(koordinationRepository.zielSpeichern, ZIEL);
    const l = await ziele();
    expect(l.length, `${PORTE} (${LIGNE}) : deux envois du même objectif ont posé ${l.length} objectif(s) dans la semaine 48`).toBe(1);
  });

  it("④ ET LE JOURNAL PORTE LE DOUBLON : deux « ziel_angelegt » pour un objectif", async () => {
    await deuxFois(koordinationRepository.zielSpeichern, ZIEL);
    const j = await journal("koordination", "ziel_angelegt");
    expect(j.length, `${PORTE} : ${j.length} lignes « ziel_angelegt » pour un seul objectif posé`).toBe(1);
  });
});
