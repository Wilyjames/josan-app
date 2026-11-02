// ============================================================
//  MESUREUR · 03.09.2026 (soir) · K-1724 (R10, frontière R10 -> R18).
//
//  CONSTAT (18 h 30, KONSTATE.jsonl) : « la porte
//  sonstigeAntraegeRepository.schichtStorniert({tag, schichtKey|schichtRef,
//  akteur, grund}) existe (antraege/repository.js, prouvée), mais AUCUNE
//  cascade de storno/suppression d'une Schicht ne l'appelle ». Grep sur
//  tout src/modules (hors __tests__) : `schichtStorniert` n'a NULLE PART
//  d'appelant en dehors de sa propre définition/du shim `kv` — vérifié à
//  nouveau avant ce banc.
//
//  LA VRAIE PORTE DE PRODUCTION : `planungRepository.writeWeek(tag, week)`
//  est le SEUL écrivain du plan (src/data/repositories/planung.js), utilisé
//  aussi bien par l'écran (App.jsx#mut/updateWeek, en aval) que par le banc
//  frère `agenten-reparatur-r18-entfallen-et-idempotenz.test.js` pour
//  simuler « la Disposition annule le jour ». Ce banc rejoue EXACTEMENT ce
//  geste — la Schicht passe « geplant » -> « Storniert » par la porte
//  réelle — et prouve qu'aucun code ne réagit : la demande de Tausch
//  ouverte sur cette case reste vivante après l'écriture, alors que la
//  seule différence avec le banc frère est que là-bas c'est un HUMAIN qui
//  appelle `repo.schichtStorniert(...)` à la main (le test « LA PORTE DE
//  LA CASCADE schichtStorniert ferme le jour sans attendre un clic »).
//  Ici, personne n'appelle rien — parce qu'en production personne ne le
//  fait non plus.
//
//  Le défaut ne se répare pas ici (propriété du mesureur = ce fichier
//  seulement) ; le correcteur choisit où poser l'appel manquant — la
//  cascade de storno (App.jsx#meldeStorno) ou un diff avant/après dans
//  `planungRepository.writeWeek` — et ce banc retourne vert dès que
//  N'IMPORTE QUELLE porte réelle ferme la demande à l'écriture du storno.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";

const GESENDET = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { GESENDET.push(n); return n; } } };
});

const { MEM, setDemo } = await import("../../../lib/storage.js");
const { sonstigeAntraegeRepository: repo } = await import("../repository.js");
const { planungRepository } = await import("../../../data/repositories/planung.js");
const { antragOffen } = await import("../logic.js");

const TAG = "24.08-30.08.26";
const MI = 2;
const ANNA = "p-k1724-anna", BODO = "p-k1724-bodo";
const ref = { weekTag: TAG, block: 0, tag: MI, label: "Mi" };

function woche(status) {
  const b = emptyBlock();
  b.titles = Array(7).fill("");
  b.titles[MI] = "P-K1724-STORNO";
  b.days[MI].uhrzeit = "07:00-15:00";
  b.days[MI].kunde = "Kunde";
  b.days[MI].status = status;
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "SI", gemeldet: "", abgerechnet: "" })) }];
  b.pers[0].perDay[MI].gemeldet = "Anna Muster";
  return { tag: TAG, monday: "2026-08-24", blocks: [b] };
}

beforeEach(async () => {
  setDemo(true); GESENDET.length = 0;
  for (const k of Object.keys(MEM)) delete MEM[k];
  await planungRepository.writeWeek(TAG, woche(""));
});

describe("K-1724 · la cascade de storno n'appelle pas schichtStorniert", () => {
  it("le Tausch ouvert doit tomber quand la Schicht est écrite Storniert par la VRAIE porte du plan — il ne tombe pas", async () => {
    // Une demande de Tausch, ouverte, sur exactement cette case.
    const a = await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "tausch", zielMitarbeiterId: BODO, grund: "Arzttermin", schichtRef: ref });
    expect(antragOffen(a.status), "la demande part bien ouverte").toBe(true);

    // LE GESTE DE PRODUCTION, RIEN DE PLUS : la Disposition écrit le jour
    // « Storniert » par la SEULE porte qui persiste le plan. Aucun appel à
    // `repo.schichtStorniert(...)` n'est fait ici — exactement comme dans
    // App.jsx#meldeStorno, qui ne l'appelle jamais (grep, voir l'en-tête).
    await planungRepository.writeWeek(TAG, woche("Storniert"));

    // CE QUI DEVRAIT ÊTRE VRAI (Wortlaut 06.08 : « storniert = storniert
    // partout ») : la demande tombe, avec son motif et sa cloche — SANS
    // qu'un décideur ait besoin de cliquer « Tausch umsetzen » pour le
    // découvrir (c'est précisément ce que la porte `schichtStorniert`
    // existe pour offrir, cf. antraege/repository.js l.693-698).
    const nach = (await repo.uebersicht()).antraege.find((x) => x.id === a.id);
    expect(antragOffen(nach.status),
      "K-1724 vit : la Schicht est Storniert au plan et la demande reste ouverte — "
      + "aucune cascade n'a appelé schichtStorniert").toBe(false);
  });
});
