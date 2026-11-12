// ============================================================
//  LAUF 4 · D-IDEM ⑥ · PORTE `verwaltungRepository.dokumentSpeichern`
//  GARDE INERTE : `src/modules/verwaltung/repository.js:754`
//  CE QUE LE SECOND GESTE DOUBLE : **2 pièces au dossier d'un Mitarbeiter au
//  lieu d'une**, et 2 lignes `dokument_erfasst` au Verlauf.
//  LE GESTE QUI LES DOUBLE : la même pièce versée deux fois au dossier —
//  double clic sur « Dokument speichern » de la Verwaltung, F5 pendant
//  l'envoi, rejeu de la file hors-ligne. Aucun de ces envois ne porte d'`id`.
//
//  LA CAUSE, ÉCRITE À LA LIGNE 754 :
//      const alt = dok.id && S.maDokumente.find((d) => d.id === dok.id);
//  Le patron des douze portes : inerte sur une création, qui n'a pas d'id.
//
//  CE QUE LE DOUBLON COÛTE ICI : le dossier du personnel est ce qu'un
//  contrôle lit. Deux exemplaires de la même pièce, avec deux ids et la même
//  date d'échéance, se rappellent deux fois quand elle expire.
//
//  CE BANC ÉTAIT ROUGE ; LA CORRECTION EST POSÉE. le propriétaire a tranché la FORME
//  (a) le 14.10.2026 : « un `clientRequestId` par envoi, le second ignoré ».
//  La porte prend la clef de l'envoi (`src/modules/verwaltung/repository.js:782`) et rend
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
import { verwaltungRepository, VERWALTUNG_KEY } from "../../modules/verwaltung/repository.js";
import { monde, registreDitVert, journalTous, deuxFois } from "./_didem-banc.js";

const PORTE = "verwaltungRepository.dokumentSpeichern";
const LIGNE = "src/modules/verwaltung/repository.js:782";

/** Le certificat de M01, versé au dossier. Aucun `id` : une CRÉATION. */
const DOK = { mitarbeiterId: "m01", typId: "T1", name: "Gesundheitszeugnis.pdf",
  ausgestelltAm: "2026-11-02", ablaufAm: "2027-11-02" };

/** LA CLEF DE L'ENVOI, frappée par l'émetteur. Elle ne se dérive JAMAIS d'une
 *  horloge ni d'un contenu qui peut se répéter (garde ④ de la coordination) :
 *  c'est une valeur opaque, propre à cet envoi-là. */
const RUF = "ruf-dokument-2026-11-02-m01-gesundheit";

const dok = async () => ((await sGet(VERWALTUNG_KEY, {})).maDokumente) || [];

describe(`LAUF 4 · D-IDEM ⑥ · ${PORTE} — une pièce versée deux fois fait deux pièces`, () => {
  beforeEach(() => monde());

  it("① LE REGISTRE déclare cette porte VERTE sur DOUBLE CLICK et sur IDEMPOTENCE", () => {
    const r = registreDitVert(PORTE);
    expect(r.doubleClick, "DOUBLE CLICK au registre").toBe("gruen");
    expect(r.idempotence, "IDEMPOTENCE au registre").toBe("gruen");
  });

  it("② LA GARDE TIENT SUR UNE MODIFICATION — le témoin contraire", async () => {
    const un = await verwaltungRepository.dokumentSpeichern({ ...DOK });
    await verwaltungRepository.dokumentSpeichern({ ...DOK, id: un.id });
    expect(await dok(), `${LIGNE} : avec l'id, la même pièce ne double pas`).toHaveLength(1);
  });

  it("③ LA CORRECTION : le MÊME ENVOI livré deux fois n'est QU'UNE pièce", async () => {
    await deuxFois(verwaltungRepository.dokumentSpeichern, { ...DOK, clientRequestId: RUF });
    const l = await dok();
    expect(l.length, `${PORTE} (${LIGNE}) : deux versements de « Gesundheitszeugnis.pdf » ont posé ${l.length} pièce(s) au dossier de m01`).toBe(1);
  });

  it("④ ET LA TRACE NE DOUBLE PAS : un seul « dokument_erfasst » pour une pièce", async () => {
    await deuxFois(verwaltungRepository.dokumentSpeichern, { ...DOK, clientRequestId: RUF });
    const j = await journalTous("dokument_erfasst");
    expect(j.length, `${PORTE} : ${j.length} lignes « dokument_erfasst » pour une seule pièce versée`).toBe(1);
  });

  it("⑤ ET RIEN DE LÉGITIME N'EST REFUSÉ : deux envois DISTINCTS font bien deux écritures", async () => {
    // Ce que la forme (a) garantit et que la forme (c) n'aurait pas pu
    // garantir : deux exemplaires d'une même pièce au dossier sont parfois deux vrais versements.
    await verwaltungRepository.dokumentSpeichern({ ...DOK, clientRequestId: `${RUF}-a` });
    await verwaltungRepository.dokumentSpeichern({ ...DOK, clientRequestId: `${RUF}-b` });
    expect((await dok()).length, `${PORTE} : deux envois distincts doivent rester deux écritures`).toBe(2);
  });

  it("⑥ L'AVANT SUBSISTE TANT QUE L'ÉMETTEUR NE FRAPPE PAS SA CLEF — mesuré, pas supposé", async () => {
    // La porte ne dédoublonne que ce qu'elle peut RECONNAÎTRE. Les écrans
    // émetteurs sont nommés dans `TABLEAU/D-IDEM.md` ; ceux qui sont sur la
    // liste des lots ANC attendent leur jeton.
    await deuxFois(verwaltungRepository.dokumentSpeichern, DOK);
    expect((await dok()).length, `${PORTE} : sans clef d'émetteur, deux envois écrivent encore deux fois`).toBe(2);
  });
});
