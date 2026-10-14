// ============================================================
//  LAUF 4 · D2 — `D-AVIS-QUI-NE-PART-PAS` : SIX GESTES DE MON DOMAINE, ET
//  AUCUN N'EST UN DÉFAUT D'APP. UN AVIS REMPLACÉ N'EST PAS UN AVIS ABSENT.
//
//  LA FILE. `FILE-DES-DEFAUTS.md` (M4, `l4c-m4`) me range six gestes-défauts
//  `D-AVIS-QUI-NE-PART-PAS` : `abschlussRepository.schliessen` et `.oeffnen`,
//  `lnPostfachRepository.kwOeffnen` et `.erwartungZuruecknehmen`,
//  `lnDossierRepository.phaseZuruecknehmen`, `lnManagementRepository.ablehnen`.
//  M4 l'écrit lui-même dans `RAPPORTS/M4-NOTIFICATION.md` ② : « CAUSE NON
//  ISOLÉE, à instruire … Il faut l'écarter porte par porte avant d'accuser
//  l'app. » C'est ce que fait ce banc, en JOUANT les portes.
//
//  LE TÉMOIN QUI A OUVERT LA PISTE, et il est dans les preuves du banc
//  lui-même : le 03.12, `abschlussRepository.schliessen` est **PASS** —
//  « avis pour dispo:chefin, dispo:lohn » (`BEWEIS-BANC-2026-12-03.jsonl`).
//  Le 06.12, la MÊME porte, le MÊME mois 2026-11 : « aucun avis n'est parti ».
//  Une porte qui sonne un jour et se tait l'autre ne change pas de code entre
//  les deux : c'est l'ÉTAT, ou la MESURE, qui a changé.
//
//  LA CAUSE, MESURÉE. Quatre paires de portes de la maison partagent
//  VOLONTAIREMENT l'id de leur avis, pour que le destinataire garde UNE ligne
//  qui dit l'état courant au lieu d'en empiler deux qui se contredisent. Le
//  commentaire de `abschluss/repository.js` le dit en propres termes (Gate
//  Sweep ⑩, 23.09.2026) : « MÊME id que l'avis de clôture : il n'est pas
//  doublé, il est REMPLACÉ par son issue, avec le motif. »
//  Or l'instrument compte les avis partis par la NOUVEAUTÉ DE L'ID :
//  `neueMeldungen` (`scripts/v10/lauf4/banc/sandkasten.mjs`) fait
//  `new Set(vor.meldungen.map(n => n.id))` puis garde ce qui n'y est pas. Un
//  avis remplacé en place — et un avis RETIRÉ — lui sont donc invisibles.
//
//  CE QUE CE BANC NE PRÉTEND PAS. L'ordre d'enchaînement des gestes du banc
//  (quel acte a posé l'id avant le geste mesuré) ne se lit pas de ma place :
//  il appartient au banc (K2) et au générateur des contrôles (K4). Je prouve
//  ce qui est à moi — que les portes de mon domaine SONNENT — et je nomme la
//  mesure qui ne le voit pas. Le correctif est dans `sandkasten.mjs`, fichier
//  de K2 : je n'y touche pas, et ce banc est l'essai qui le guidera.
//
//  LES QUATRE PORTES DU POSTFACH ET DU DOSSIER SONT JUGÉES SUR LEUR SOURCE,
//  et c'est dit : leur monde (`state:ln_postfach`, `state:ln`, le plan de la
//  semaine) ne se dresse pas sans le semis du banc. L'id partagé, lui, se lit
//  à la ligne — et c'est lui qui porte le verdict.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { neueMeldungen } from "../../../scripts/v10/lauf4/banc/sandkasten.mjs";

/** Les cloches sont INTERCEPTÉES ET RELAYÉES : on veut lire ce que la porte
 *  émet, et laisser le magasin se comporter comme en vrai. */
const EMIS = [];
vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { EMIS.push({ acte: "sende", id: n.id, typ: n.typ, an: n.an });
      return echt.notificationsRepository.sende(n); },
    zurueckziehen: async (id) => { EMIS.push({ acte: "retrait", id });
      return echt.notificationsRepository.zurueckziehen(id); } } };
});

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { abschlussRepository } = await import("../../modules/abschluss/repository.js");
const { lnManagementRepository } = await import("../../modules/ln/managementRepository.js");

const lire = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
const SRC_ABSCHLUSS = lire("../../modules/abschluss/repository.js");
const SRC_POSTFACH = lire("../../modules/ln/postfachRepository.js");
const SRC_DOSSIER = lire("../../modules/ln/dossierRepository.js");

/** Un mois PASSÉ : la porte refuse un mois à venir (« Ein Monat in der
 *  Zukunft wird nicht geschlossen »), et ce banc ne déplace pas l'horloge. */
const MONAT = "2026-09";
const SCHNAPP = { lohn: { mitarbeiter: 3 } };

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  EMIS.length = 0;
});

// ------------------------------------------------------------
//  ① LES PORTES SONNENT — JOUÉES, PAS LUES
// ------------------------------------------------------------
describe("① le mois clos, rouvert, refermé : trois actes, trois fois des avis", () => {
  it("chaque acte émet ses deux avis, et toujours sous les deux MÊMES id", async () => {
    const actes = [];
    const releve = () => { actes.push(EMIS.map((e) => `${e.acte}|${e.id}|${e.typ}`)); EMIS.length = 0; };

    await abschlussRepository.schliessen({ monat: MONAT, schnappschuss: SCHNAPP,
      akteur: "Wilfrid", notiz: "", rolle: "lohn" });
    releve();
    await abschlussRepository.oeffnen({ monat: MONAT, grund: "Nachtrag", akteur: "Wilfrid", rolle: "lohn" });
    releve();
    await abschlussRepository.schliessen({ monat: MONAT, schnappschuss: SCHNAPP,
      akteur: "Wilfrid", notiz: "", rolle: "lohn" });
    releve();

    const ID = (an) => `lohn-monat-geschlossen:${MONAT}:${an}`;
    expect(actes[0]).toEqual([
      `sende|${ID("dispo:chefin")}|lohn_monat_geschlossen`,
      `sende|${ID("dispo:lohn")}|lohn_monat_geschlossen`]);
    expect(actes[1], "la réouverture sonne aussi, sous le MÊME id").toEqual([
      `sende|${ID("dispo:chefin")}|lohn_monat_wieder_geoeffnet`,
      `sende|${ID("dispo:lohn")}|lohn_monat_wieder_geoeffnet`]);
    expect(actes[2], "et la seconde clôture sonne encore").toEqual([
      `sende|${ID("dispo:chefin")}|lohn_monat_geschlossen`,
      `sende|${ID("dispo:lohn")}|lohn_monat_geschlossen`]);
  });

  it("`lnManagementRepository.ablehnen` émet ses TROIS avis, ceux que le registre liste", async () => {
    const key = "23.11-29.11.26|3|3";
    await lnManagementRepository.ablehnen({ key,
      rec: { st: "hochgeladen", quelle: "sakra", fileId: "ln-b04", fname: "LN.pdf", wer: "Piotr" },
      grundId: "unleserlich", note: "Seite 2 nicht lesbar",
      akteur: "Carla Ihde", baustelle: "VT2609-B04", wer: "Piotr", maId: "m13",
      sprache: "pl", datum: null });
    expect(EMIS.map((e) => `${e.an}|${e.typ}`)).toEqual([
      "ma:m13|ln_abgelehnt",
      "dispo:einsatzleiter|ln_abgelehnt_eskalation",
      "dispo:projektmanager|ln_abgelehnt_eskalation"]);
    expect(EMIS[0].id).toBe(`ln-abgelehnt:${key}`);
  });
});

// ------------------------------------------------------------
//  ② QUATRE PAIRES PARTAGENT LEUR ID, ET C'EST ÉCRIT
// ------------------------------------------------------------
describe("② l'id partagé est un choix de la maison, pas un oubli", () => {
  it("clôture et réouverture du mois : le même `lohn-monat-geschlossen:`", () => {
    const ids = [...SRC_ABSCHLUSS.matchAll(/id: `(lohn-monat-geschlossen:[^`]*)`/g)].map((m) => m[1]);
    expect(ids.length, "deux portes, deux fois le même gabarit d'id").toBe(2);
    expect(new Set(ids).size).toBe(1);
    expect(SRC_ABSCHLUSS, "et la maison dit pourquoi")
      .toContain("il n'est pas\n    // doublé, il est REMPLACÉ par son issue");
  });

  it("semaine close et semaine rouverte : le même `ln-kw-abschluss:`", () => {
    const ids = [...SRC_POSTFACH.matchAll(/id: `(ln-kw-abschluss:[^`]*)`/g)].map((m) => m[1]);
    expect(ids.length).toBe(2);
    expect(new Set(ids).size).toBe(1);
  });

  it("attente confirmée et attente retirée : le même `ln-erwartung:`", () => {
    const ids = [...SRC_POSTFACH.matchAll(/id: `(ln-erwartung:[^`]*)`/g)].map((m) => m[1]);
    expect(ids.length).toBe(2);
    expect(new Set(ids).size).toBe(1);
  });

  it("la reprise de phase ne SONNE pas : elle RETIRE la cloche posée", () => {
    const i = SRC_DOSSIER.indexOf("async phaseZuruecknehmen");
    expect(i).toBeGreaterThan(0);
    const corps = SRC_DOSSIER.slice(i, SRC_DOSSIER.indexOf("\n  async ", i + 10));
    expect(corps, "elle appelle zurueckziehen").toContain("notificationsRepository.zurueckziehen(glockenId(k))");
    expect(corps, "et elle n'émet aucun avis").not.toContain("notificationsRepository.sende");
  });
});

// ------------------------------------------------------------
//  ③ L'INSTRUMENT, LUI, NE VOIT NI UN REMPLACEMENT NI UN RETRAIT
// ------------------------------------------------------------
describe("③ `neueMeldungen` compte la nouveauté de l'ID, pas l'avis", () => {
  const ID = `lohn-monat-geschlossen:${MONAT}:dispo:lohn`;
  const avant = { meldungen: [{ id: ID, typ: "lohn_monat_geschlossen", titel: "Lohnmonat geschlossen" }] };

  it("un avis REMPLACÉ par son issue : zéro avis vu, alors que la ligne a changé", () => {
    const apres = { meldungen: [{ id: ID, typ: "lohn_monat_wieder_geoeffnet", titel: "Lohnmonat wieder geöffnet" }] };
    expect(apres.meldungen[0].typ, "la ligne dit autre chose").not.toBe(avant.meldungen[0].typ);
    expect(neueMeldungen(avant, apres), "et l'instrument ne voit rien").toEqual([]);
  });

  it("un avis RETIRÉ : zéro avis vu, alors que la ligne a disparu", () => {
    expect(neueMeldungen(avant, { meldungen: [] })).toEqual([]);
  });

  it("témoin contraire : un id NEUF, et l'instrument le voit", () => {
    const neuf = { id: "ln-abgelehnt:23.11-29.11.26|3|3", typ: "ln_abgelehnt" };
    expect(neueMeldungen(avant, { meldungen: [...avant.meldungen, neuf] }).map((n) => n.id))
      .toEqual([neuf.id]);
  });
});
