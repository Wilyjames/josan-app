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
//  CE BANC EST **ROUGE PAR DESSEIN** ; il passe au vert avec la forme
//  d'idempotence retenue par Wilfrid (§6 point 2 ; recommandation (a)).
//
//  À blanc : MEM, mode démo, aucun réseau, aucune base.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { sGet } from "../../lib/storage.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../../modules/verwaltung/repository.js";
import { monde, registreDitVert, journalTous, deuxFois } from "./_didem-banc.js";

const PORTE = "verwaltungRepository.dokumentSpeichern";
const LIGNE = "src/modules/verwaltung/repository.js:754";

/** Le certificat de M01, versé au dossier. Aucun `id` : une CRÉATION. */
const DOK = { mitarbeiterId: "m01", typId: "T1", name: "Gesundheitszeugnis.pdf",
  ausgestelltAm: "2026-11-02", ablaufAm: "2027-11-02" };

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

  it("③ LE COMPORTEMENT VOULU : la même pièce versée deux fois n'est QU'UNE pièce", async () => {
    await deuxFois(verwaltungRepository.dokumentSpeichern, DOK);
    const l = await dok();
    expect(l.length, `${PORTE} (${LIGNE}) : deux versements de « Gesundheitszeugnis.pdf » ont posé ${l.length} pièce(s) au dossier de m01`).toBe(1);
  });

  it("④ ET LE JOURNAL PORTE LE DOUBLON : deux « dokument_erfasst » pour une pièce", async () => {
    await deuxFois(verwaltungRepository.dokumentSpeichern, DOK);
    const j = await journalTous("dokument_erfasst");
    expect(j.length, `${PORTE} : ${j.length} lignes « dokument_erfasst » pour une seule pièce versée`).toBe(1);
  });
});
