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
//  CE BANC ÉTAIT ROUGE ; LA CORRECTION EST POSÉE. le propriétaire a tranché la FORME
//  (a) le 14.10.2026 : « un `clientRequestId` par envoi, le second ignoré ».
//  La porte prend la clef de l'envoi (`src/modules/koordination/repository.js:1164`) et rend
//  l'écriture déjà faite quand la clef a déjà été vue — sans erreur rendue à
//  l'appelant, sans second effet. Le premier envoi fait foi.
//
//  CETTE PORTE N'A RIEN EU À CHANGER, ET C'EST LE FAIT LE PLUS UTILE DE CE
//  BANC : elle PORTAIT DÉJÀ la forme (a) depuis le 23.09.2026 (Gate Sweep ⑦,
//  « UN DOUBLE ENVOI N'EST PAS DEUX RAPPORTS »). Le banc était rouge parce
//  que l'envoi mesuré ne portait pas de clef, pas parce que la porte en
//  manquait. C'est cette porte qui a donné l'idiome aux douze autres — on
//  n'ajoute jamais un second verrou là où un verrou vit déjà.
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

const PORTE = "koordinationRepository.berichtSpeichern";
const LIGNE = "src/modules/koordination/repository.js:1164";

/** Le rapport de semaine du Fuhrpark. Aucun `id` : une CRÉATION. */
const RAPPORT = { abteilung: "fuhrpark", titel: "Wochenbericht Fuhrpark",
  text: "Zwei Fahrzeuge in der Werkstatt.", periode: "woche", datum: "2026-11-26" };

/** LA CLEF DE L'ENVOI, frappée par l'émetteur. Elle ne se dérive JAMAIS d'une
 *  horloge ni d'un contenu qui peut se répéter (garde ④ de la coordination) :
 *  c'est une valeur opaque, propre à cet envoi-là. */
const RUF = "ruf-bericht-2026-11-26-fuhrpark-kw48";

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

  it("③ LA CORRECTION : le MÊME ENVOI livré deux fois n'est QU'UN rapport", async () => {
    await deuxFois(koordinationRepository.berichtSpeichern, { ...RAPPORT, clientRequestId: RUF });
    const l = await berichte();
    expect(l.length, `${PORTE} (${LIGNE}) : deux envois du même rapport ont posé ${l.length} rapport(s) dans la série du Fuhrpark`).toBe(1);
  });

  it("④ ET LA TRACE NE DOUBLE PAS : un seul « bericht_erstellt » pour un rapport", async () => {
    await deuxFois(koordinationRepository.berichtSpeichern, { ...RAPPORT, clientRequestId: RUF });
    const j = await journal("koordination", "bericht_erstellt");
    expect(j.length, `${PORTE} : ${j.length} lignes « bericht_erstellt » pour un seul rapport rendu`).toBe(1);
  });

  it("⑤ ET RIEN DE LÉGITIME N'EST REFUSÉ : deux envois DISTINCTS font bien deux écritures", async () => {
    // Ce que la forme (a) garantit et que la forme (c) n'aurait pas pu
    // garantir : deux rapports de la même Abteilung dans la semaine sont parfois deux vrais rapports.
    await koordinationRepository.berichtSpeichern({ ...RAPPORT, clientRequestId: `${RUF}-a` });
    await koordinationRepository.berichtSpeichern({ ...RAPPORT, clientRequestId: `${RUF}-b` });
    expect((await berichte()).length, `${PORTE} : deux envois distincts doivent rester deux écritures`).toBe(2);
  });

  it("⑥ L'AVANT SUBSISTE TANT QUE L'ÉMETTEUR NE FRAPPE PAS SA CLEF — mesuré, pas supposé", async () => {
    // La porte ne dédoublonne que ce qu'elle peut RECONNAÎTRE. Les écrans
    // émetteurs sont nommés dans `TABLEAU/D-IDEM.md` ; ceux qui sont sur la
    // liste des lots ANC attendent leur jeton.
    await deuxFois(koordinationRepository.berichtSpeichern, RAPPORT);
    expect((await berichte()).length, `${PORTE} : sans clef d'émetteur, deux envois écrivent encore deux fois`).toBe(2);
  });
});
