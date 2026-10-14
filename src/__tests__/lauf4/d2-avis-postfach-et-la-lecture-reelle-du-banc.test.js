// ============================================================
//  LAUF 4 · D2 — `D-AVIS-QUI-NE-PART-PAS`, LES DEUX GESTES QUI RESTAIENT, ET
//  LA LECTURE DU BANC PRISE À LA SOURCE.
//
//  COMPLÉMENT de `d2-avis-remplace-nest-pas-un-avis-perdu.test.js`, qui
//  instruit quatre des six gestes de ma part (les deux du Monatsabschluss, la
//  reprise de phase, et `ablehnen` lue dans sa source). Ce banc n'en répète
//  rien. Il ajoute exactement trois choses :
//
//  ① LES DEUX GESTES DU POSTFACH, que l'autre banc ne couvre pas :
//     `lnPostfachRepository.kwOeffnen` et `.erwartungZuruecknehmen`. Chacune
//     partage l'id de son avis avec sa porte JUMELLE — `ln-kw-abschluss:<kw>:<drole>`
//     avec `kwSchliessen`, `ln-erwartung:<sid>:<drole>` avec
//     `erwartungBestaetigen`. C'est le MÊME motif que le Monatsabschluss, et
//     c'est donc la même cause : une cloche qui dit l'état courant, remplacée
//     par son issue, qu'une lecture par id ne voit pas passer.
//     Elles sont jugées SUR LEUR SOURCE, et c'est dit : leur monde
//     (`state:ln_postfach` et le plan de la semaine) ne se dresse pas sans le
//     semis du banc. L'id partagé, lui, se lit à la ligne — et c'est lui qui
//     porte le verdict.
//
//  ② LA LECTURE DU BANC, IMPORTÉE, PAS RECOPIÉE. L'autre banc recopie
//     `neueMeldungen` « mot pour mot » depuis `sandkasten.mjs:152`. Une copie
//     peut dériver de son original sans que rien ne rougisse ; un import, non.
//     Ici la fonction RÉELLE du banc est importée et mise en défaut.
//
//  ③ `lnManagementRepository.ablehnen` JOUÉE, pas lue : elle émet bien ses
//     TROIS avis, ceux-là même que le registre liste. Son silence au banc
//     vient donc de l'ÉTAT dans lequel le geste a été joué, pas de son code.
//
//  VERDICT, pour les six : (C) bruit d'instrument, chez K2. Le correctif est
//  dans `sandkasten.mjs` — compter aussi l'avis dont le CONTENU a changé sous
//  un id connu, et l'avis retiré. JE N'Y TOUCHE PAS : c'est le fichier du
//  banc, et deux lots n'écrivent jamais le même fichier.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { neueMeldungen } from "../../../scripts/v10/lauf4/banc/sandkasten.mjs";

const EMIS = [];
vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { EMIS.push({ id: n.id, typ: n.typ, an: n.an });
      return echt.notificationsRepository.sende(n); } } };
});

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { lnManagementRepository } = await import("../../modules/ln/managementRepository.js");

const SRC_POSTFACH = readFileSync(new URL("../../modules/ln/postfachRepository.js", import.meta.url), "utf8");

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  EMIS.length = 0;
});

// ------------------------------------------------------------
//  ① LES DEUX PAIRES DU POSTFACH PARTAGENT LEUR ID
// ------------------------------------------------------------
describe("① les deux gestes du Postfach : une cloche remplacée par son issue", () => {
  /** Les deux portes d'une paire, et le gabarit d'id qu'elles écrivent. */
  const paires = [
    ["ln-kw-abschluss", "kwSchliessen", "kwOeffnen", "ln_kw_geschlossen", "ln_kw_geoeffnet"],
    ["ln-erwartung", "erwartungBestaetigen", "erwartungZuruecknehmen",
      "ln_erwartung_bestaetigt", "ln_erwartung_zurueckgenommen"],
  ];

  it.each(paires)("`%s` : les deux portes écrivent le MÊME gabarit d'id", (prefixe) => {
    const ids = [...SRC_POSTFACH.matchAll(new RegExp("id: `(" + prefixe + ":[^`]*)`", "g"))]
      .map((m) => m[1]);
    expect(ids.length, "deux portes l'écrivent").toBe(2);
    expect(new Set(ids).size, "et c'est le même").toBe(1);
  });

  it.each(paires)("`%s` : et les deux types d'avis, eux, DIFFÈRENT", (prefixe, hin, zurueck, typHin, typZurueck) => {
    expect(SRC_POSTFACH, `${hin} dit « ${typHin} »`).toContain(`typ: "${typHin}"`);
    expect(SRC_POSTFACH, `${zurueck} dit « ${typZurueck} »`).toContain(`typ: "${typZurueck}"`);
    // Deux contenus différents sous un seul id : c'est exactement le cas que la
    // lecture du banc ne distingue pas de « rien ne s'est passé ».
    expect(typHin).not.toBe(typZurueck);
  });

  it("les deux portes du retour existent bien là où la file les cite", () => {
    for (const nom of ["kwOeffnen", "erwartungZuruecknehmen"]) {
      expect(SRC_POSTFACH, nom).toContain(`async ${nom}(`);
    }
  });
});

// ------------------------------------------------------------
//  ② LA LECTURE RÉELLE DU BANC, IMPORTÉE
// ------------------------------------------------------------
describe("② `neueMeldungen` du banc, importée et mise en défaut", () => {
  const ID = "ln-kw-abschluss:2026-KW48:lnb";
  const avant = { meldungen: [{ id: ID, typ: "ln_kw_geschlossen", titel: "Woche abgeschlossen" }] };

  it("la semaine ROUVERTE remplace la cloche : la lecture rend une liste vide", () => {
    const apres = { meldungen: [{ id: ID, typ: "ln_kw_geoeffnet", titel: "Woche wieder geöffnet" }] };
    expect(apres.meldungen[0].typ, "la ligne dit autre chose").not.toBe(avant.meldungen[0].typ);
    expect(neueMeldungen(avant, apres), "et l'instrument ne voit rien").toEqual([]);
  });

  it("une cloche RETIRÉE non plus n'est pas vue", () => {
    expect(neueMeldungen(avant, { meldungen: [] })).toEqual([]);
  });

  it("témoin contraire : un id NEUF, et la même lecture le voit", () => {
    const neuf = { id: "ln-erwartung:s-42:lnb", typ: "ln_erwartung_zurueckgenommen" };
    expect(neueMeldungen(avant, { meldungen: [...avant.meldungen, neuf] }).map((n) => n.id))
      .toEqual([neuf.id]);
  });

  it("et elle n'est pas aveugle par accident : elle ne lit QUE les id", () => {
    expect(String(neueMeldungen)).toContain("n.id");
    expect(String(neueMeldungen), "ni le type, ni le titre, ni le texte")
      .not.toMatch(/\bn\.(typ|titel|text)\b/);
  });
});

// ------------------------------------------------------------
//  ③ `ablehnen` JOUÉE : elle sonne, et trois fois
// ------------------------------------------------------------
describe("③ `lnManagementRepository.ablehnen`, jouée avec les entrées du registre", () => {
  it("émet ses TROIS avis, ceux que le registre liste", async () => {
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
    expect(EMIS[0].id, "et sa clef est déterministe").toBe(`ln-abgelehnt:${key}`);
  });
});
