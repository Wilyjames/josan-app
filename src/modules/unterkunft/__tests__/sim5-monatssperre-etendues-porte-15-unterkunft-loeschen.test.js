// ============================================================
//  SIM5 — TRAIN 5 · PORTE ⑮ : `unterkunft.loeschen` — UNE MAISON QUI PORTE
//  UN SÉJOUR TOUCHANT UN MOIS CLOS NE PART PAS EN SILENCE.
//
//  `unterkunftRepository.loeschen` (repository.js:174) sort la maison du parc,
//  et ses séjours avec elle, après le seul motif. Décision déléguée du GEL
//  (fix/MONATSSPERRE-ETENDUES.md, « LE GEL », (b)) : la suppression d'une
//  maison portant un séjour qui touche un mois clos est refusée avec motif.
//
//  Le calcul (`loeschenMonate`, monatsTore.js) : l'étendue entière de chaque
//  séjour, fin ouverte jusqu'au mois courant — `anlegenMonate` de la porte ⑪,
//  emprunté. Le refus reste dans `monatSperrePruefen`.
//
//  LES CLAUSES
//    ① un séjour À TRAVERS un août clos : refus, qui nomme août et le geste.
//    ② un séjour OUVERT depuis juillet traverse août : refus aussi.
//    ③ et RIEN ne part quand le verrou refuse (la maison, ses affectations).
//    ④ L'AUTRE BORD : un séjour dans des mois OUVERTS — la maison part.
//    ⑤ L'AUTRE BORD : un séjour clos AVANT le mois clos — la maison part.
//    ⑥ L'AUTRE BORD : une maison sans séjour — elle part.
//    ⑦ L'AUTRE BORD : L'ORDRE DES REFUS — sans motif, c'est le motif qui
//      manque qui est nommé, pas le mois.
//
//  Fichier cité par ligne : AUCUNE LIGNE N'EST AJOUTÉE (2271 → 2271).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { unterkunftRepository as U, unterkunftZuordnungRepository as Z } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { _resetDemo } from "../../notifications/repository.js";

const AKTEUR = "SIM5-T5-Etendues-15";
const GRUND = "Mietende, Haus zurückgegeben";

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

const da = async (id) => (await U.liste()).some((u) => u.id === id);

const sejour = (uId, von, bis = "") =>
  U.belegen(uId, { maId: "m1", name: "Max", von, bis }, AKTEUR);

describe("SIM5 T5 — porte ⑮ : une maison qui porte un séjour d'un mois clos ne part pas", () => {
  it("① un séjour À TRAVERS un août clos : refus, qui nomme août et le geste", async () => {
    const u = await haus("Lindenweg");
    await sejour(u.id, "2026-07-01", "2026-09-30");
    await clore("2026-08");
    const f = await refus(() => U.loeschen(u.id, AKTEUR, GRUND));
    expect(f, "les nuits d'août partaient avec la maison").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-08");
    expect(String(f && f.message)).toContain("Unterkunft löschen");
  });

  it("② un séjour OUVERT depuis juillet traverse août : refus aussi", async () => {
    const u = await haus("Lindenweg");
    await sejour(u.id, "2026-07-01");
    await clore("2026-08");
    const f = await refus(() => U.loeschen(u.id, AKTEUR, GRUND));
    expect(f, "ouvert depuis juillet, il compte en août").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-08");
  });

  it("③ et RIEN ne part quand le verrou refuse", async () => {
    const u = await haus("Lindenweg");
    await sejour(u.id, "2026-07-01", "2026-09-30");
    await Z.anlegen({ unterkunftId: u.id, baustelle: "B-1", von: "2026-10-01", bis: "2026-10-31",
      geplant: 2 }, AKTEUR);
    const zVorher = (await Z.liste()).length;
    expect(zVorher, "l'affectation est posée").toBe(1);
    await clore("2026-08");
    await refus(() => U.loeschen(u.id, AKTEUR, GRUND));
    expect(await da(u.id), "la maison reste").toBe(true);
    expect((await Z.liste()).length, "ses affectations restent").toBe(zVorher);
  });

  it("④ L'AUTRE BORD : un séjour dans des mois OUVERTS — la maison part", async () => {
    const u = await haus("Lindenweg");
    await sejour(u.id, "2026-10-01", "2026-10-31");
    await clore("2026-08");
    await U.loeschen(u.id, AKTEUR, GRUND);
    expect(await da(u.id)).toBe(false);
  });

  it("⑤ L'AUTRE BORD : un séjour clos AVANT le mois clos — la maison part", async () => {
    const u = await haus("Lindenweg");
    await sejour(u.id, "2026-05-01", "2026-06-30");
    await clore("2026-08");
    await U.loeschen(u.id, AKTEUR, GRUND);
    expect(await da(u.id)).toBe(false);
  });

  it("⑥ L'AUTRE BORD : une maison sans séjour — elle part", async () => {
    const u = await haus("Lindenweg");
    await clore("2026-08");
    await U.loeschen(u.id, AKTEUR, GRUND);
    expect(await da(u.id)).toBe(false);
  });

  it("⑦ L'AUTRE BORD : L'ORDRE DES REFUS — sans motif, c'est le motif qui est nommé", async () => {
    const u = await haus("Lindenweg");
    await sejour(u.id, "2026-07-01", "2026-09-30");
    await clore("2026-08");
    const f = await refus(() => U.loeschen(u.id, AKTEUR, ""));
    expect(f).toBeTruthy();
    expect(String(f && f.message), "c'est SA faute qui est nommée").toContain("Grund der Löschung ist Pflicht.");
  });
});
