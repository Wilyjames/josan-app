// ============================================================
//  SIM5 — TRAIN 5 · PORTE ⑬ : `vertrag.anlegen` — UN BAIL NEUF RECOUVRANT
//  UN MOIS CLOS DEMANDE SES MOIS.
//
//  `unterkunftVertragRepository.anlegen` (repository.js:1351) pose un bail sur
//  une période et ne demandait AUCUN verrou. Le relevé
//  (fix/MONATSSPERRE-ETENDUES.md l.433) : août 2026 clos, un bail 01.07 →
//  30.09 À TRAVERS août PASSAIT.
//
//  FAMILLE DE LA PORTE ⑩ (`vertrag.aendern`), et pour la même raison mesurée
//  à la source : `monatsKostenAm` (logic.js) rend `betrag + nebenkosten` DU
//  CONTRAT ACTIF, et le repli `kostenMonat` seulement quand AUCUN contrat ne
//  couvre. Un bail qui naît change donc le coût de CHAQUE mois qu'il recouvre
//  — même à 0 € : il REMPLACE le repli (900 € → 0 €). C'est « tout loyer ou
//  tout montant » de la décision du 23.10, sans qu'aucune date existante ne
//  bouge.
//
//  Le calcul est celui de la porte ⑪ (`anlegenMonate`), le conseil aussi
//  (`ZEITRAUM_RAT`) : poser un Zeitraum, un seul libellé.
//
//  LES CLAUSES
//    ① À TRAVERS un août clos : refus, qui nomme août et dit quoi faire.
//    ② une fin OUVERTE court jusqu'à maintenant : un bail ouvert depuis
//      juillet traverse août.
//    ③ MÊME À 0 € : le bail neuf remplace le repli `kostenMonat` — le coût
//      d'août change, le refus tient.
//    ④ et RIEN n'est écrit quand le verrou refuse.
//    ⑤ L'AUTRE BORD : un bail dans des mois ouverts passe, un autre mois clos
//      ailleurs.
//    ⑥ L'AUTRE BORD : L'ORDRE DES REFUS — une fin avant le début dit
//      « Vertragsende liegt vor dem Beginn », pas le mois.
//    ⑦ L'AUTRE BORD : L'ORDRE DES REFUS — une maison inconnue dit
//      « Unterkunft nicht gefunden. », pas le mois.
//
//  Fichier cité par ligne : AUCUNE LIGNE N'EST AJOUTÉE (2271 → 2271).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { unterkunftRepository as U, unterkunftVertragRepository as V } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { sollKostenMonat } from "../logic.js";

const AKTEUR = "SIM5-T5-Etendues-13";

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

const bail = (uId, von, bis, p = {}) => V.anlegen({ unterkunftId: uId, partner: "Hausverwaltung Lindenweg",
  von, ...(bis ? { bis } : {}), betrag: 900, nebenkosten: 50, ...p }, AKTEUR);

describe("SIM5 T5 — porte ⑬ : un bail neuf recouvrant un mois clos demande ses mois", () => {
  it("① À TRAVERS un août clos : refus, qui nomme août et dit quoi faire", async () => {
    const u = await haus("Lindenweg");
    await clore("2026-08");
    await ouverts("2026-07", "2026-09");
    const f = await refus(() => bail(u.id, "2026-07-01", "2026-09-30"));
    expect(f, "le loyer d'août changeait : le bail doit être refusé").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-08");
    expect(String(f && f.message)).toContain("Vertrag anlegen");
    expect(String(f && f.message), "le motif dit quoi faire").toContain("Zeitraum ab 2026-09-01 anlegen");
  });

  it("② une fin OUVERTE court jusqu'à maintenant : le bail traverse août", async () => {
    const u = await haus("Lindenweg");
    await clore("2026-08");
    const f = await refus(() => bail(u.id, "2026-07-01", ""));
    expect(f, "ouvert depuis juillet, il fait le loyer d'août").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-08");
  });

  it("③ MÊME À 0 € : le bail neuf remplace le repli kostenMonat, et le refus tient", async () => {
    const u = await haus("Lindenweg", 900);
    expect(sollKostenMonat(u, [], "2026-08"), "sans bail, août lit le repli de la maison").toBe(900);
    expect(sollKostenMonat(u, [{ unterkunftId: u.id, von: "2026-07-01", bis: "2026-09-30",
      betrag: 0, nebenkosten: 0, status: "Aktiv" }], "2026-08"), "un bail à 0 € le remplace").toBe(0);
    await clore("2026-08");
    const f = await refus(() => bail(u.id, "2026-07-01", "2026-09-30", { betrag: 0, nebenkosten: 0 }));
    expect(f, "le coût d'août passait de 900 à 0").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-08");
  });

  it("④ et RIEN n'est écrit quand le verrou refuse", async () => {
    const u = await haus("Lindenweg");
    await clore("2026-08");
    await refus(() => bail(u.id, "2026-07-01", "2026-09-30"));
    expect((await V.liste()).length, "aucun bail n'est posé").toBe(0);
  });

  it("⑤ L'AUTRE BORD : un bail dans des mois OUVERTS passe, un autre mois clos ailleurs", async () => {
    const u = await haus("Lindenweg");
    await clore("2026-08");
    await ouverts("2026-10");
    const v = await bail(u.id, "2026-10-01", "2026-10-31");
    expect(v && v.von, "le bail est posé").toBe("2026-10-01");
    expect((await V.liste()).length).toBe(1);
  });

  it("⑥ L'AUTRE BORD : L'ORDRE DES REFUS — une fin avant le début dit sa propre faute", async () => {
    const u = await haus("Lindenweg");
    await clore("2026-08");
    const f = await refus(() => bail(u.id, "2026-08-20", "2026-08-05"));
    expect(f).toBeTruthy();
    expect(String(f && f.message), "c'est SA faute qui est nommée").toContain("Vertragsende liegt vor dem Beginn");
  });

  it("⑦ L'AUTRE BORD : L'ORDRE DES REFUS — une maison inconnue dit sa propre faute", async () => {
    await clore("2026-08");
    const f = await refus(() => bail("nirgendwo", "2026-08-03", "2026-08-25"));
    expect(f).toBeTruthy();
    expect(String(f && f.message), "la maison d'abord").toContain("Unterkunft nicht gefunden.");
  });
});
