// ============================================================
//  SIM5 — TRAIN 5 · PORTE ⑭ : `unterkunft.aendern` — UN PATCH DE LA FICHE
//  QU'UN MOIS CLOS RELIRAIT DEMANDE CE MOIS.
//
//  `unterkunftRepository.aendern` (repository.js:129) réécrit la fiche d'une
//  maison et ne demandait AUCUN verrou. Décision déléguée du GEL (fix/
//  MONATSSPERRE-ETENDUES.md, « LE GEL », (a)) : un patch de `kostenMonat`
//  qu'un mois clos relirait est refusé avec motif.
//
//  LA MESURE, À LA SOURCE (logic.js `monatsKostenAm` l.550-570) : le contrat
//  ACTIF fait le coût du mois ; `kostenMonat` n'est qu'un REPLI, lu seulement
//  quand AUCUN contrat ne couvre, et seulement dans la vie de la maison
//  (`aktivAb` … fin de contrat) — hors de sa vie, 0. `sollKostenMonat` sonde
//  le 15, puis le 1er et le dernier jour. Le calcul (`kostenPatchMonate`,
//  monatsTore.js) demande donc à cette seule autorité le Soll de chaque mois
//  connu du Monatsabschluss, avant et après : un mois qu'un contrat couvre
//  ne bouge pas, et n'est pas demandé.
//
//  LES CLAUSES
//    ① sans contrat, août clos : 900 → 1200 refuse, nomme août et le geste.
//    ② la mesure : août relit bien le repli (900 avant, 1200 après).
//    ③ et RIEN n'est écrit quand le verrou refuse.
//    ④ un contrat qui ne couvre août qu'à partir du 20 : le 15 lit le repli,
//      le refus tient.
//    ⑤ L'AUTRE BORD (anti-sur-appel) : un contrat actif couvre août — le
//      patch passe, et le Soll d'août ne bouge pas.
//    ⑥ L'AUTRE BORD : un patch qui ne touche aucun coût (le nom) passe.
//    ⑦ L'AUTRE BORD : une maison dont la vie commence après août (Soll 0
//      avant comme après) — le patch passe.
//    ⑧ L'AUTRE BORD : L'ORDRE DES REFUS — un coût négatif dit sa propre
//      faute, pas le mois.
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

const AKTEUR = "SIM5-T5-Etendues-14";

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: AKTEUR, rolle: "Unterkunft" });
});

const haus = (name, kostenMonat = 900, p = {}) =>
  U.anlegen({ name, adresse: name + "str. 1", plaetze: 6, kostenMonat, ...p }, AKTEUR);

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

const fiche = async (id) => (await U.liste()).find((u) => u.id === id);

const bail = (uId, von, bis) => V.anlegen({ unterkunftId: uId, partner: "Hausverwaltung Lindenweg",
  von, bis, betrag: 700, nebenkosten: 50 }, AKTEUR);

describe("SIM5 T5 — porte ⑭ : un patch de la fiche qu'un mois clos relirait demande ce mois", () => {
  it("① sans contrat, août clos : 900 → 1200 refuse, nomme août et le geste", async () => {
    const u = await haus("Lindenweg");
    await clore("2026-08");
    const f = await refus(() => U.aendern(u.id, { kostenMonat: 1200 }, AKTEUR));
    expect(f, "le Soll d'août changeait : le patch doit être refusé").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-08");
    expect(String(f && f.message)).toContain("Unterkunft ändern");
  });

  it("② la mesure : sans contrat, août relit le repli kostenMonat", async () => {
    const u = await haus("Lindenweg");
    expect(sollKostenMonat(u, [], "2026-08"), "avant").toBe(900);
    expect(sollKostenMonat({ ...u, kostenMonat: 1200 }, [], "2026-08"), "après").toBe(1200);
  });

  it("③ et RIEN n'est écrit quand le verrou refuse", async () => {
    const u = await haus("Lindenweg");
    await clore("2026-08");
    await refus(() => U.aendern(u.id, { kostenMonat: 1200 }, AKTEUR));
    expect((await fiche(u.id)).kostenMonat, "la fiche garde son coût").toBe(900);
  });

  it("④ un contrat qui ne couvre août qu'à partir du 20 : le 15 lit le repli, le refus tient", async () => {
    const u = await haus("Lindenweg");
    await bail(u.id, "2026-08-20", "2026-12-31");
    const vv = await V.liste();
    expect(sollKostenMonat(u, vv, "2026-08"), "le 15 août ne trouve aucun contrat").toBe(900);
    await clore("2026-08");
    const f = await refus(() => U.aendern(u.id, { kostenMonat: 1200 }, AKTEUR));
    expect(f, "août relit le repli").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-08");
  });

  it("⑤ L'AUTRE BORD : un contrat actif couvre août — le patch passe, le Soll d'août ne bouge pas", async () => {
    const u = await haus("Lindenweg");
    await bail(u.id, "2026-07-01", "2026-09-30");
    await clore("2026-08");
    const vv = await V.liste();
    expect(sollKostenMonat(u, vv, "2026-08"), "le contrat fait août").toBe(750);
    const neu = await U.aendern(u.id, { kostenMonat: 1200 }, AKTEUR);
    expect(neu.kostenMonat, "le patch est écrit").toBe(1200);
    expect(sollKostenMonat(await fiche(u.id), vv, "2026-08"), "août n'a pas bougé").toBe(750);
  });

  it("⑥ L'AUTRE BORD : un patch qui ne touche aucun coût passe", async () => {
    const u = await haus("Lindenweg");
    await clore("2026-08");
    const neu = await U.aendern(u.id, { name: "Lindenweg Nord" }, AKTEUR);
    expect(neu.name).toBe("Lindenweg Nord");
  });

  it("⑦ L'AUTRE BORD : une maison dont la vie commence après août — le patch passe", async () => {
    const u = await haus("Lindenweg", 900, { vertragsBeginn: "2026-10-01" });
    expect(sollKostenMonat(u, [], "2026-08"), "hors de sa vie, août vaut 0").toBe(0);
    await clore("2026-08");
    const neu = await U.aendern(u.id, { kostenMonat: 1200 }, AKTEUR);
    expect(neu.kostenMonat).toBe(1200);
  });

  it("⑧ L'AUTRE BORD : L'ORDRE DES REFUS — un coût négatif dit sa propre faute", async () => {
    const u = await haus("Lindenweg");
    await clore("2026-08");
    const f = await refus(() => U.aendern(u.id, { kostenMonat: -5 }, AKTEUR));
    expect(f).toBeTruthy();
    expect(String(f && f.message), "c'est SA faute qui est nommée").toContain("Kosten dürfen nicht negativ sein");
  });
});
