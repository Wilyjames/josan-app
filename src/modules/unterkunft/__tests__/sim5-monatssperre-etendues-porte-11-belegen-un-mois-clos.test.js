// ============================================================
//  SIM5 — TRAIN 5 · PORTE ⑪ : `belegen` — LOGER UN HOMME SUR UN MOIS CLOS.
//
//  `unterkunftRepository.belegen` (repository.js:281) pose une période — des
//  NUITS, donc un loyer réparti — et ne demandait AUCUN verrou. Le relevé
//  `evidence/VERROU-ABSENT/releve.txt` (fix/MONATSSPERRE-ETENDUES.md l.430-431)
//  le mesurait : août 2026 clos, un séjour 01.07 → 30.09 À TRAVERS août
//  PASSAIT, et un séjour ENTIÈREMENT dans août PASSAIT aussi.
//
//  LA DÉCISION DÉLÉGUÉE EST RENDUE (fin du doc, « LE GEL ») : un mois clos
//  l'est pour TOUTES les portes. Une période qui touche un mois clos est
//  REFUSÉE, avec un motif qui NOMME le mois et DIT QUOI FAIRE
//  (« Zeitraum ab <1. offener Tag> anlegen »), en cinq langues. Rien n'est
//  coupé en silence : la porte ne raccourcit pas la période à la place de
//  l'homme qui la saisit.
//
//  LE 1er JOUR OUVERT, ET POURQUOI LE PLUS RÉCENT MOIS CLOS PARLE. Les mois
//  sont demandés du plus récent au plus ancien : le refus nomme donc le
//  DERNIER mois clos de la période, et le conseil part du mois qui le suit —
//  en sautant les mois clos contigus. Le conseil est juste DU PREMIER COUP :
//  une période saisie depuis ce jour-là ne touche plus aucun mois clos.
//
//  LES CLAUSES
//    ① la fonction pure : TOUS les mois de la période, du plus récent au plus
//      ancien ; une fin ouverte court jusqu'au mois courant.
//    ② À TRAVERS un août clos (juillet, septembre ouverts) : refus, qui nomme
//      août et conseille « Zeitraum ab 2026-09-01 anlegen ».
//    ③ ENTIÈREMENT DANS août : refus — c'est le renversement décidé.
//    ④ et RIEN n'est écrit quand le verrou refuse.
//    ⑤ le conseil SAUTE les mois clos contigus : août ET septembre clos, un
//      séjour du 10.08 au 20.08 → « ab 2026-10-01 ».
//    ⑥ le refus nomme le DERNIER mois clos : juillet → octobre, août et
//      septembre clos → septembre nommé, conseil au 01.10.
//    ⑦ L'AUTRE BORD : un séjour dans des mois ouverts passe, même si un autre
//      mois est clos.
//    ⑧ L'AUTRE BORD : le REJEU d'un séjour déjà posé (même clientRequestId)
//      rend le séjour écrit, sans erreur, même après la clôture — un non-geste
//      ne se demande pas au verrou.
//    ⑨ L'AUTRE BORD : L'ORDRE DES REFUS — une fin avant le début dit
//      « Ende vor Beginn. », pas le mois.
//    ⑩ LES CINQ LANGUES : le conseil est un libellé neuf, il existe en
//      fr, en, tr, pl, ro.
//
//  Fichier cité par ligne : AUCUNE LIGNE N'EST AJOUTÉE (2271 → 2271).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { unterkunftRepository as U } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { ttFor } from "../../../i18n.js";
import * as Tore from "../monatsTore.js";

const AKTEUR = "SIM5-T5-Etendues-11";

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

const belegungen = async (uId) => ((await U.liste()).find((x) => x.id === uId) || {}).belegungen || [];

describe("SIM5 T5 — porte ⑪ : belegen, une période qui touche un mois clos est refusée", () => {
  it("① la fonction pure : tous les mois de la période, du plus récent au plus ancien", () => {
    expect(Tore.anlegenMonate({ von: "2026-07-01", bis: "2026-09-30" }), "l'étendue, à rebours")
      .toEqual(["2026-09", "2026-08", "2026-07"]);
    expect(Tore.anlegenMonate({ von: "2026-07-15", bis: "", jetzt: "2026-10" }),
      "une fin ouverte court jusqu'au mois courant").toEqual(["2026-10", "2026-09", "2026-08", "2026-07"]);
    expect(Tore.anlegenMonate({ von: "2026-12-01", bis: "", jetzt: "2026-10" }),
      "un début à venir ne rend que son mois").toEqual(["2026-12"]);
    expect(Tore.anlegenMonate({ von: "", bis: "2026-09-30" }), "sans début, rien").toEqual([]);
  });

  it("② À TRAVERS un août clos : refus, qui nomme août et dit quoi faire", async () => {
    const u = await haus("Lindenweg");
    await clore("2026-08");
    await ouverts("2026-07", "2026-09");
    const f = await refus(() => U.belegen(u.id, { maId: "m1", name: "Max", von: "2026-07-01", bis: "2026-09-30" }, AKTEUR));
    expect(f, "août se remplissait : le séjour doit être refusé").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-08");
    expect(String(f && f.message)).toContain("Belegung anlegen");
    expect(String(f && f.message), "le motif dit quoi faire").toContain("Zeitraum ab 2026-09-01 anlegen");
  });

  it("③ ENTIÈREMENT DANS août : refus — le renversement décidé", async () => {
    const u = await haus("Lindenweg");
    await clore("2026-08");
    const f = await refus(() => U.belegen(u.id, { maId: "m1", name: "Max", von: "2026-08-05", bis: "2026-08-20" }, AKTEUR));
    expect(f, "un séjour entier dans un mois clos ne passe plus").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-08");
    expect(String(f && f.message)).toContain("Zeitraum ab 2026-09-01 anlegen");
  });

  it("④ et RIEN n'est écrit quand le verrou refuse", async () => {
    const u = await haus("Lindenweg");
    await clore("2026-08");
    await refus(() => U.belegen(u.id, { maId: "m1", name: "Max", von: "2026-07-01", bis: "2026-09-30" }, AKTEUR));
    expect((await belegungen(u.id)).length, "aucun séjour n'est posé").toBe(0);
  });

  it("⑤ le conseil SAUTE les mois clos contigus", async () => {
    const u = await haus("Lindenweg");
    await clore("2026-08");
    await clore("2026-09");
    await ouverts("2026-10");
    const f = await refus(() => U.belegen(u.id, { maId: "m1", name: "Max", von: "2026-08-10", bis: "2026-08-20" }, AKTEUR));
    expect(f).toBeTruthy();
    expect(String(f && f.message), "septembre est clos aussi : le premier jour ouvert est le 01.10")
      .toContain("Zeitraum ab 2026-10-01 anlegen");
  });

  it("⑥ le refus nomme le DERNIER mois clos, et le conseil est juste du premier coup", async () => {
    const u = await haus("Lindenweg");
    await clore("2026-08");
    await clore("2026-09");
    const f = await refus(() => U.belegen(u.id, { maId: "m1", name: "Max", von: "2026-07-01", bis: "2026-10-20" }, AKTEUR));
    expect(f).toBeTruthy();
    expect(f && f.monatGeschlossen, "le plus récent mois clos de la période parle").toBe("2026-09");
    expect(String(f && f.message)).toContain("Zeitraum ab 2026-10-01 anlegen");
    const r = await U.belegen(u.id, { maId: "m1", name: "Max", von: "2026-10-01", bis: "2026-10-20" }, AKTEUR);
    expect(r && r.von, "le conseil suivi, le séjour passe").toBe("2026-10-01");
  });

  it("⑦ L'AUTRE BORD : un séjour dans des mois OUVERTS passe, même si un autre mois est clos", async () => {
    const u = await haus("Lindenweg");
    await clore("2026-08");
    await ouverts("2026-10");
    const r = await U.belegen(u.id, { maId: "m1", name: "Max", von: "2026-10-01", bis: "2026-10-10" }, AKTEUR);
    expect(r && r.von, "le séjour est posé").toBe("2026-10-01");
    expect((await belegungen(u.id)).length).toBe(1);
  });

  it("⑧ L'AUTRE BORD : le REJEU d'un séjour déjà posé rend ce qui est écrit, même après la clôture", async () => {
    const u = await haus("Lindenweg");
    const daten = { maId: "m1", name: "Max", von: "2026-08-05", bis: "2026-08-20", clientRequestId: "rq-11-8" };
    const erst = await U.belegen(u.id, daten, AKTEUR);
    await clore("2026-08");
    const wieder = await U.belegen(u.id, daten, AKTEUR);
    expect(wieder && wieder.id, "le même séjour revient").toBe(erst.id);
    expect(wieder.doppelt, "et il se sait rejoué").toBe(true);
    expect((await belegungen(u.id)).length, "rien n'est empilé").toBe(1);
  });

  it("⑨ L'AUTRE BORD : L'ORDRE DES REFUS — une fin avant le début dit sa propre faute", async () => {
    const u = await haus("Lindenweg");
    await clore("2026-08");
    const f = await refus(() => U.belegen(u.id, { maId: "m1", name: "Max", von: "2026-08-20", bis: "2026-08-05" }, AKTEUR));
    expect(f).toBeTruthy();
    expect(String(f && f.message), "c'est SA faute qui est nommée, pas le mois").toContain("Ende vor Beginn.");
  });

  it("⑩ LES CINQ LANGUES : le conseil est un libellé neuf, et il est traduit", () => {
    const satz = Tore.ZEITRAUM_RAT;
    expect(satz, "le gabarit garde son marqueur").toContain("{tag}");
    for (const lang of ["fr", "en", "tr", "pl", "ro"]) {
      const t = ttFor(lang, satz);
      expect(t, lang + " : traduit").not.toBe(satz);
      expect(t, lang + " : le marqueur survit à la traduction").toContain("{tag}");
    }
  });
});
