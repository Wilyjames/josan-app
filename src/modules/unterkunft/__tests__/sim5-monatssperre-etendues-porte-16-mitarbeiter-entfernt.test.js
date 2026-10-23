// ============================================================
//  SIM5 — TRAIN 5 · PORTE ⑯ : `mitarbeiterEntfernt` — LA SORTIE EN CASCADE
//  DEMANDE SES MOIS COMME LA SORTIE À LA MAIN.
//
//  `unterkunftRepository.mitarbeiterEntfernt` (repository.js:828) ferme les
//  séjours ouverts d'un homme retiré, à la date — exactement le geste de
//  `freigeben` (l.661), qui demande le verrou depuis le train 4 (`auszugMonate`
//  + `monatSperrePruefen`). Décision déléguée du GEL (fix/MONATSSPERRE-
//  ETENDUES.md, « LE GEL », (c)) : la porte existe, c'est L'APPEL qui manque.
//  Même calcul, même mot (« Auszug ») : aucune seconde autorité.
//
//  LES CLAUSES
//    ① une sortie datée DANS un août clos : refus, qui nomme août.
//    ② une sortie datée en juillet, août clos : les nuits d'août partent
//      aussi (l'étendue jusqu'à maintenant) — refus.
//    ③ et RIEN n'est écrit quand le verrou refuse (le séjour reste ouvert).
//    ④ TOUT OU RIEN : deux maisons, l'une passe, l'autre refuse — aucune
//      des deux n'est fermée.
//    ⑤ L'AUTRE BORD : une sortie en octobre (ouvert) d'un séjour qui a
//      traversé août — août garde ses nuits, la sortie passe.
//    ⑥ L'AUTRE BORD : un homme sans séjour ouvert — rien n'est demandé.
//
//  Fichier cité par ligne : AUCUNE LIGNE N'EST AJOUTÉE (2271 → 2271).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { unterkunftRepository as U } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { _resetDemo } from "../../notifications/repository.js";

const AKTEUR = "SIM5-T5-Etendues-16";

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: AKTEUR, rolle: "Unterkunft" });
});

const haus = (name) =>
  U.anlegen({ name, adresse: name + "str. 1", plaetze: 6, kostenMonat: 900 }, AKTEUR);

const clore = async (monat) => {
  await abschlussRepository.schliessen({ monat, akteur: AKTEUR, rolle: "master" });
  expect(await abschlussRepository.istGeschlossen(monat), "le mois " + monat + " est bien clos")
    .toBe(true);
};

const refus = async (fn) => {
  let fehler = null;
  try { await fn(); } catch (e) { fehler = e; }
  return fehler;
};

const sejour = (uId, von, maId = "m1") =>
  U.belegen(uId, { maId, name: "Max " + maId, von }, AKTEUR);

const offene = async (maId = "m1") => (await U.liste())
  .flatMap((u) => u.belegungen || []).filter((b) => b.maId === maId && !b.bis).length;

describe("SIM5 T5 — porte ⑯ : la sortie en cascade demande ses mois", () => {
  it("① une sortie datée DANS un août clos : refus, qui nomme août", async () => {
    const u = await haus("Lindenweg");
    await sejour(u.id, "2026-07-01");
    await clore("2026-08");
    const f = await refus(() => U.mitarbeiterEntfernt("m1", AKTEUR, "2026-08-15"));
    expect(f, "le bis s'écrivait dans août clos").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-08");
    expect(String(f && f.message)).toContain("Auszug");
  });

  it("② une sortie en juillet, août clos : les nuits d'août partent aussi — refus", async () => {
    const u = await haus("Lindenweg");
    await sejour(u.id, "2026-07-01");
    await clore("2026-08");
    const f = await refus(() => U.mitarbeiterEntfernt("m1", AKTEUR, "2026-07-20"));
    expect(f, "ouvert, le séjour comptait en août").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-08");
  });

  it("③ et RIEN n'est écrit quand le verrou refuse", async () => {
    const u = await haus("Lindenweg");
    await sejour(u.id, "2026-07-01");
    await clore("2026-08");
    await refus(() => U.mitarbeiterEntfernt("m1", AKTEUR, "2026-08-15"));
    expect(await offene(), "le séjour reste ouvert").toBe(1);
  });

  it("④ TOUT OU RIEN : l'une passerait, l'autre refuse — aucune n'est fermée", async () => {
    const b = await haus("Birkenweg");
    const a = await haus("Lindenweg");
    await sejour(b.id, "2026-09-01");
    await sejour(a.id, "2026-07-01");
    await clore("2026-08");
    const f = await refus(() => U.mitarbeiterEntfernt("m1", AKTEUR, "2026-08-20"));
    expect(f, "Lindenweg fermait des nuits d'août").toBeTruthy();
    expect(await offene(), "les deux séjours restent ouverts").toBe(2);
  });

  it("⑤ L'AUTRE BORD : une sortie en octobre d'un séjour qui a traversé août passe", async () => {
    const u = await haus("Lindenweg");
    await sejour(u.id, "2026-07-01");
    await clore("2026-08");
    const r = await U.mitarbeiterEntfernt("m1", AKTEUR, "2026-10-05");
    expect(r.belegungen).toBe(1);
    expect(await offene(), "le séjour est fermé").toBe(0);
  });

  it("⑥ L'AUTRE BORD : un homme sans séjour ouvert — rien n'est demandé", async () => {
    const u = await haus("Lindenweg");
    await sejour(u.id, "2026-07-01", "m2");
    await clore("2026-08");
    const r = await U.mitarbeiterEntfernt("m1", AKTEUR, "2026-08-15");
    expect(r).toEqual({ belegungen: 0, haeuser: 0 });
    expect(await offene("m2"), "l'autre homme n'est pas touché").toBe(1);
  });
});
