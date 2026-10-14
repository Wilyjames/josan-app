// ============================================================
//  LAUF 4 · D-IDEM ② · PORTE `koordinationRepository.berichtSpeichern`
//  GARDE INERTE : `src/modules/koordination/repository.js:1090`
//  CE QUE LE SECOND GESTE DOUBLE : **2 rapports au lieu d'un**, et 2 lignes
//  `bericht_erstellt` au Verlauf.
//  LE GESTE QUI LES DOUBLE : le même rapport d'Abteilung rendu deux fois —
//  le double clic sur « Bericht speichern », le F5 pendant l'envoi, le rejeu
//  de la file hors-ligne. Aucun de ces trois envois ne porte d'`id`.
//
//  LA CAUSE, ÉCRITE À LA LIGNE 1090 :
//      const alt = b.id && S.berichte.find((x) => x.id === b.id);
//  Le patron des douze portes : la garde protège une MODIFICATION rejouée et
//  reste inerte sur une CRÉATION, qui n'a pas encore d'id.
//
//  CE QUE LE DOUBLON COÛTE ICI : la série statistique d'une Abteilung EST
//  faite de ses rapports — c'est le mot de la maison au-dessus de
//  `berichtLoeschen` (« la série statistique d'une Abteilung est faite de ses
//  rapports, et `berichtLoeschen` ouvre un trou que rien n'explique »). Un
//  rapport compté deux fois fausse cette série dans l'autre sens, et les
//  tuiles « dernier rapport par Abteilung » en montrent deux identiques.
//
//  CE BANC EST **ROUGE PAR DESSEIN** : il énonce le comportement voulu — un
//  envoi, un rapport — et passera au vert quand la forme d'idempotence
//  retenue par Wilfrid sera posée (§6 point 2 ; recommandation (a)).
//
//  À blanc : MEM, mode démo, aucun réseau, aucune base.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { sGet } from "../../lib/storage.js";
import { koordinationRepository, KOORD_KEY } from "../../modules/koordination/repository.js";
import { monde, registreDitVert, journal, deuxFois } from "./_didem-banc.js";

const PORTE = "koordinationRepository.berichtSpeichern";
const LIGNE = "src/modules/koordination/repository.js:1090";

/** Le rapport de semaine du Fuhrpark. Aucun `id` : une CRÉATION. */
const RAPPORT = { abteilung: "fuhrpark", titel: "Wochenbericht Fuhrpark",
  text: "Zwei Fahrzeuge in der Werkstatt.", periode: "woche", datum: "2026-11-26" };

const berichte = async () => ((await sGet(KOORD_KEY, {})).berichte) || [];

describe(`LAUF 4 · D-IDEM ② · ${PORTE} — un rapport rendu deux fois fait deux rapports`, () => {
  beforeEach(() => monde());

  it("① LE REGISTRE déclare cette porte VERTE sur DOUBLE CLICK et sur IDEMPOTENCE", () => {
    const r = registreDitVert(PORTE);
    expect(r.doubleClick, "DOUBLE CLICK au registre").toBe("gruen");
    expect(r.idempotence, "IDEMPOTENCE au registre").toBe("gruen");
  });

  it("② LA GARDE TIENT SUR UNE MODIFICATION — le témoin contraire", async () => {
    const un = await koordinationRepository.berichtSpeichern({ ...RAPPORT });
    await koordinationRepository.berichtSpeichern({ ...RAPPORT, id: un.id });
    expect(await berichte(), `${LIGNE} : avec l'id, le même rapport ne double pas`).toHaveLength(1);
  });

  it("③ LE COMPORTEMENT VOULU : le même rapport envoyé deux fois n'est QU'UN rapport", async () => {
    await deuxFois(koordinationRepository.berichtSpeichern, RAPPORT);
    const l = await berichte();
    expect(l.length, `${PORTE} (${LIGNE}) : deux envois du même rapport ont posé ${l.length} rapport(s) dans la série du Fuhrpark`).toBe(1);
  });

  it("④ ET LE JOURNAL PORTE LE DOUBLON : deux « bericht_erstellt » pour un rapport", async () => {
    await deuxFois(koordinationRepository.berichtSpeichern, RAPPORT);
    const j = await journal("koordination", "bericht_erstellt");
    expect(j.length, `${PORTE} : ${j.length} lignes « bericht_erstellt » pour un seul rapport rendu`).toBe(1);
  });
});
