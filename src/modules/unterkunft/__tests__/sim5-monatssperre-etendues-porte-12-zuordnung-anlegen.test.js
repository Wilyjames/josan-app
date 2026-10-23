// ============================================================
//  SIM5 — TRAIN 5 · PORTE ⑫ : `zuordnung.anlegen` — LA CLÉ DE RÉPARTITION
//  QUI NAÎT DANS UN MOIS CLOS.
//
//  `unterkunftZuordnungRepository.anlegen` (repository.js:1189) pose une
//  affectation maison↔chantier sur une période — la clé de répartition du
//  loyer entre les chantiers — et ne demandait AUCUN verrou. Le relevé
//  (fix/MONATSSPERRE-ETENDUES.md l.432) : août 2026 clos, une affectation
//  01.07 → 30.09 À TRAVERS août PASSAIT.
//
//  FAMILLE DE LA PORTE ⑨ (`zuordnung.aendern`) : même maison, même clé, même
//  verrou — et ses jumelles `beenden` (⑦) et `wiederOeffnen` (⑤) le demandent
//  déjà. On pouvait vider ou rouvrir un août clos sous condition, et y FAIRE
//  NAÎTRE une affectation librement.
//
//  Le calcul est celui de la porte ⑪ (`anlegenMonate`) : une période qui naît
//  remplit chacun de ses mois. Le conseil aussi (`ZEITRAUM_RAT`) : c'est le
//  même geste — poser un Zeitraum — et un seul libellé pour un seul fait.
//
//  LES CLAUSES
//    ① À TRAVERS un août clos : refus, qui nomme août et dit quoi faire.
//    ② ENTIÈREMENT dans août : refus aussi.
//    ③ une fin OUVERTE court jusqu'à maintenant : une affectation ouverte
//      depuis juillet traverse un août clos.
//    ④ et RIEN n'est écrit quand le verrou refuse.
//    ⑤ L'AUTRE BORD : une affectation dans des mois ouverts passe, même si un
//      autre mois est clos.
//    ⑥ L'AUTRE BORD : L'ORDRE DES REFUS — une fin avant le début dit
//      « Ende liegt vor dem Beginn », pas le mois.
//    ⑦ L'AUTRE BORD : L'ORDRE DES REFUS — Q24 (la somme des parts manuelles)
//      dit sa propre faute, pas le mois.
//
//  Fichier cité par ligne : AUCUNE LIGNE N'EST AJOUTÉE (2271 → 2271).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { unterkunftRepository as U, unterkunftZuordnungRepository as Z } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { _resetDemo } from "../../notifications/repository.js";

const AKTEUR = "SIM5-T5-Etendues-12";

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: AKTEUR, rolle: "Unterkunft" });
});

const haus = (name, kostenMonat = 900) =>
  U.anlegen({ name, adresse: name + "str. 1", plaetze: 6, kostenMonat }, AKTEUR);

const clore = async (monat) => {
  await abschlussRepository.schliessen({ monat, akteur: AKTEUR, rolle: "master" });
  expect(await abschlussRepository.istGeschlossen(monat), "le mois " + monat + " est bien clos")
    .toBe(true);
};

const ouverts = async (...mois) => {
  for (const m of mois)
    expect(await abschlussRepository.istGeschlossen(m), "le mois " + m + " reste ouvert").toBe(false);
};

const refus = async (fn) => {
  let fehler = null;
  try { await fn(); } catch (e) { fehler = e; }
  return fehler;
};

const poser = (uId, von, bis, p = {}) => Z.anlegen({ unterkunftId: uId, baustelle: "VT2609-B12",
  von, ...(bis ? { bis } : {}), geplant: 2, ...p }, AKTEUR);

describe("SIM5 T5 — porte ⑫ : une affectation qui naît dans un mois clos est refusée", () => {
  it("① À TRAVERS un août clos : refus, qui nomme août et dit quoi faire", async () => {
    const u = await haus("Lindenweg");
    await clore("2026-08");
    await ouverts("2026-07", "2026-09");
    const f = await refus(() => poser(u.id, "2026-07-01", "2026-09-30"));
    expect(f, "la clé d'août naissait : l'affectation doit être refusée").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-08");
    expect(String(f && f.message)).toContain("Zuordnung anlegen");
    expect(String(f && f.message), "le motif dit quoi faire").toContain("Zeitraum ab 2026-09-01 anlegen");
  });

  it("② ENTIÈREMENT dans août : refus aussi", async () => {
    const u = await haus("Lindenweg");
    await clore("2026-08");
    const f = await refus(() => poser(u.id, "2026-08-03", "2026-08-25"));
    expect(f, "une affectation entière dans un mois clos ne passe plus").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-08");
  });

  it("③ une fin OUVERTE court jusqu'à maintenant : elle traverse un août clos", async () => {
    const u = await haus("Lindenweg");
    await clore("2026-08");
    const f = await refus(() => poser(u.id, "2026-07-01", ""));
    expect(f, "ouverte depuis juillet, elle compte en août").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-08");
  });

  it("④ et RIEN n'est écrit quand le verrou refuse", async () => {
    const u = await haus("Lindenweg");
    await clore("2026-08");
    await refus(() => poser(u.id, "2026-07-01", "2026-09-30"));
    expect((await Z.liste()).length, "aucune affectation n'est posée").toBe(0);
  });

  it("⑤ L'AUTRE BORD : une affectation dans des mois OUVERTS passe, un autre mois clos ailleurs", async () => {
    const u = await haus("Lindenweg");
    await clore("2026-08");
    await ouverts("2026-10");
    const z = await poser(u.id, "2026-10-01", "2026-10-20");
    expect(z && z.von, "l'affectation est posée").toBe("2026-10-01");
    expect((await Z.liste()).length).toBe(1);
  });

  it("⑥ L'AUTRE BORD : L'ORDRE DES REFUS — une fin avant le début dit sa propre faute", async () => {
    const u = await haus("Lindenweg");
    await clore("2026-08");
    const f = await refus(() => poser(u.id, "2026-08-20", "2026-08-05"));
    expect(f).toBeTruthy();
    expect(String(f && f.message), "c'est SA faute qui est nommée").toContain("Ende liegt vor dem Beginn");
  });

  it("⑦ L'AUTRE BORD : L'ORDRE DES REFUS — Q24 dit sa propre faute", async () => {
    const u = await haus("Lindenweg");
    await clore("2026-08");
    const f = await refus(() => poser(u.id, "2026-08-03", "2026-08-25", { anteilProzent: 40 }));
    expect(f).toBeTruthy();
    expect(String(f && f.message), "la somme des parts parle d'abord")
      .toContain("Manuelle Anteile müssen zusammen 100 % ergeben");
  });
});
